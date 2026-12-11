import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// data/taskflow.db at the project root (Chapter 7). The MCP server in
// mcp-server/ opens this same file.
const DB_DIR = join(__dirname, "..", "..", "data");
const DB_PATH = join(DB_DIR, "taskflow.db");

let db: Database.Database;

export function getDatabase(): Database.Database {
  if (!db) {
    mkdirSync(DB_DIR, { recursive: true });
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
  }
}
