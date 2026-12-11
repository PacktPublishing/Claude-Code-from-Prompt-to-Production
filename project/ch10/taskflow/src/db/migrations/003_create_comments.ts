import { getDatabase } from "../database.js";
import type { Migration } from "../migrationRunner.js";

const migration: Migration = {
  id: "003",
  name: "create_comments",
  up: () => {
    const db = getDatabase();
    db.exec(`
      CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);
  },
};

export default migration;
