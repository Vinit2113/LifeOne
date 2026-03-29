const poolCon = require("../../db/dbconn");

/**
 * @desc    Delete a Todo task
 * @route   DELETE /api/tasks/:id
 * @access  Private (requires authenticated user)
 */
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params; // task id
    const user_id = req.user.id; // authenticated user

    // 1. Check if task exists and belongs to the logged-in user
    const [rows] = await poolCon.execute(
      `SELECT * FROM todo WHERE todo_id = ? AND user_id = ?`,
      [id, user_id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Task not found or unauthorized",
      });
    }

    // 2. Delete the task
    await poolCon.execute(
      `DELETE FROM todo WHERE todo_id = ? AND user_id = ?`,
      [id, user_id],
    );

    return res.status(200).json({
      message: "Task Deleted Successfully",
    });
  } catch (error) {
    console.error("Error deleting task:", error);

    // Handle invalid task id (e.g., non-numeric)
    if (
      error.code === "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD" ||
      error.errno === 1366
    ) {
      return res.status(400).json({
        message: "Invalid Task ID",
      });
    }

    return res.status(500).json({
      message: "INTERNAL SERVER ERROR",
    });
  }
};

module.exports = { deleteTask };
