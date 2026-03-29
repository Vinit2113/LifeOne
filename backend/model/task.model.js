const taskTableQuery = `
CREATE TABLE IF NOT EXISTS todo (
    todo_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,

    task VARCHAR(255) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
`;

module.exports = taskTableQuery;
