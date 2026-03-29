const poolCon = require("../../db/dbconn");
const Todo = require("../../model/task.model");

const getTasks = async (req, res) => {
  try {
    const user_id = req.user.id; // Get the user ID from the authentication token (assuming JWT)

    const [rows] = await poolCon.execute(
      `SELECT todo_id, task, is_completed, priority, created_at FROM lifeonedb.todo WHERE user_id = ? ORDER BY created_at DESC`,
      [user_id],
    );

    if (rows.length === 0) {
      return res.status(200).json({
        message: "No tasks found",
        data: [],
      });
    }

    return res.status(200).json({
      message: "Tasks fetched successfully",
      data: rows,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "INTERNAL SERVER ERROR",
    });
  }
};

module.exports = { getTasks };
