import { getDatabase } from "../database.js";
import type { Migration } from "../migrationRunner.js";

const migration: Migration = {
  id: "001",
  name: "create_users",
  up: () => {
    const db = getDatabase();
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
    `);
  },
};

export default migration;
