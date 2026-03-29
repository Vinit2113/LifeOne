const poolCon = require("../../db/dbconn");

/**
 * @desc    Update an existing Todo task
 * @route   PUT /api/tasks/:id
 * @access  Private (requires authenticated user)
 */
const updateTask = async (req, res) => {
  try {
    const { id } = req.params; // todo_id
    let { task, is_completed, priority } = req.body;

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

    const existingTask = rows[0];

    // 2. Validate and normalize task (if provided)
    if (task !== undefined) {
      if (typeof task !== "string" || task.trim() === "") {
        return res.status(400).json({
          message: "Task description must be a non-empty string",
        });
      }
      task = task.trim();
    } else {
      task = existingTask.task; // Keep current value if not provided
    }

    // 3. Validate and normalize priority (if provided)
    const allowedPriorities = ["Low", "Medium", "High"];
    if (priority !== undefined) {
      priority = String(priority).trim();
      priority =
        priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();

      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          message: "Priority must be one of: Low, Medium, High",
        });
      }
    } else {
      priority = existingTask.priority; // Keep current value
    }

    // 4. Normalize is_completed (if provided)
    if (is_completed !== undefined) {
      is_completed = typeof is_completed === "boolean" ? is_completed : false;
    } else {
      is_completed = existingTask.is_completed;
    }

    // 5. Update task in MySQL
    await poolCon.execute(
      `UPDATE todo 
       SET task = ?, priority = ?, is_completed = ?, updated_at = NOW()
       WHERE todo_id = ? AND user_id = ?`,
      [task, priority, is_completed, id, user_id],
    );

    // 6. Return updated task
    const [updatedRows] = await poolCon.execute(
      `SELECT * FROM todo WHERE todo_id = ? AND user_id = ?`,
      [id, user_id],
    );

    console.log(updatedRows[0]);

    return res.status(200).json({
      message: "Task Updated Successfully",
      data: updatedRows[0],
    });
  } catch (error) {
    console.error("Error updating task:", error);

    return res.status(500).json({
      message: "INTERNAL SERVER ERROR",
    });
  }
};

module.exports = { updateTask };
