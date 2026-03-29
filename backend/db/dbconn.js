const mysql = require("mysql2/promise");

const path = require("path");
const userTableQuery = require("../model/user.model");
const taskTableQuery = require("../model/task.model");
require("dotenv").config();

// Create a connection pool
const poolCon = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

(async () => {
  try {
    const connection = await poolCon.getConnection();
    console.log("✅ Connected to the MySQL database successfully.");

    const tables = [userTableQuery, taskTableQuery];

    // Loop over all tables and create them
    for (const tableQuery of tables) {
      await connection.query(tableQuery);
    }
    console.log("✅ All tables created or already exist.");

    connection.release();
  } catch (error) {
    console.error("❌ Unable to connect to the MySQL database:", error);
  }
})();

module.exports = poolCon;
