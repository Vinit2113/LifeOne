const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const poolCon = require("../../db/dbconn");
require("dotenv").config();

const register = async (req, res) => {
  try {
    const { fullname, username, email, password, role } = req.body;

    if (!fullname || !username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if user exists (including deleted ones)
    const [rows] = await poolCon.execute(
      `SELECT * FROM users WHERE username = ? OR email = ?`,
      [username, email],
    );

    let existingUser = rows[0];

    if (existingUser && existingUser.isDeleted === 0) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let userId;

    if (existingUser && existingUser.isDeleted === 1) {
      // Reactivate deleted user
      await poolCon.execute(
        `UPDATE users 
         SET fullname=?, username=?, email=?, password=?, role=?, isDeleted=0, deletedAt=NULL 
         WHERE id=?`,
        [
          fullname,
          username,
          email,
          hashedPassword,
          role || "user",
          existingUser.id,
        ],
      );

      userId = existingUser.id;
    } else {
      // Create new user
      const [result] = await poolCon.execute(
        `INSERT INTO users (fullname, username, email, password, role) 
         VALUES (?, ?, ?, ?, ?)`,
        [fullname, username, email, hashedPassword, role || "user"],
      );

      userId = result.insertId;
    }

    // Fetch user data
    const [userRows] = await poolCon.execute(
      `SELECT id, fullname, username, email, role FROM users WHERE id=?`,
      [userId],
    );

    const user = userRows[0];

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Set cookie
    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      message: existingUser?.isDeleted
        ? "User reactivated successfully"
        : "User registered successfully",
      user,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = register;
