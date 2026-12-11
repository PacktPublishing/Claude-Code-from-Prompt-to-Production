import { getDatabase } from "./database.js";

export interface Migration {
  id: string;
  name: string;
  up: () => void;
}

export function runMigrations(migrations: Migration[]): void {
  const db = getDatabase();

  // Create control table
  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      executedAt TEXT NOT NULL
    )
  `);

  // Check which have already been executed
  const executed = (db.prepare("SELECT id FROM migrations").all() as { id: string }[])
    .map((row) => row.id);

  // Execute pending ones
  for (const migration of migrations) {
    if (!executed.includes(migration.id)) {
      console.log(`Running migration: ${migration.name}`);
      migration.up();
      db.prepare("INSERT INTO migrations (id, name, executedAt) VALUES (?, ?, ?)")
        .run(migration.id, migration.name, new Date().toISOString());
    }
  }
}
