import type Database from "better-sqlite3";

export function migrateV2(db: Database.Database): void {
  // Templates table (same camelCase columns and UUID ids as the other tables)
  db.exec(`
    CREATE TABLE IF NOT EXISTS task_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      titleTemplate TEXT NOT NULL,
      descriptionTemplate TEXT DEFAULT '',
      defaultPriority TEXT DEFAULT 'medium',
      tags TEXT DEFAULT '',
      userId TEXT NOT NULL REFERENCES users(id),
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Recurrence and template fields on tasks.
  // ALTER TABLE ADD COLUMN fails if the column already exists, so check first
  // (this keeps the migration safe to run on every startup).
  // dueDate is already part of the tasks table, so it is not added here.
  const columns = db.prepare("PRAGMA table_info(tasks)").all() as { name: string }[];
  const addColumn = (name: string, definition: string): void => {
    if (!columns.some((c) => c.name === name)) {
      db.exec(`ALTER TABLE tasks ADD COLUMN ${name} ${definition}`);
    }
  };

  addColumn("tags", "TEXT DEFAULT ''");
  addColumn("recurrencePattern", "TEXT DEFAULT NULL");
  addColumn("recurrenceEndDate", "TEXT DEFAULT NULL");
  addColumn("parentTaskId", "TEXT DEFAULT NULL REFERENCES tasks(id)");

  // --- Performance Indexes ---
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(userId, status)
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_user_created ON tasks(userId, createdAt)
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_user_priority ON tasks(userId, priority)
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_recurrence ON tasks(recurrencePattern)
      WHERE recurrencePattern IS NOT NULL
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_parent ON tasks(parentTaskId)
      WHERE parentTaskId IS NOT NULL
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(userId)
  `);
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_templates_user ON task_templates(userId)
  `);

  console.log("[MIGRATION] v2 (templates, recurrence, indexes) completed");
}
