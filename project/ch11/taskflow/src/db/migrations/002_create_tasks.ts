import { getDatabase } from "../database.js";
import type { Migration } from "../migrationRunner.js";

const migration: Migration = {
  id: "002",
  name: "create_tasks",
  up: () => {
    const db = getDatabase();
    db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        priority TEXT NOT NULL DEFAULT 'medium',
        due_date TEXT,
        user_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);
  },
};

export default migration;
