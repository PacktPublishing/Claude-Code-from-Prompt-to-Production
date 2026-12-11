import { randomUUID } from "node:crypto";
import { getDatabase } from "../db/database.js";
import type { Task, CreateTaskInput, UpdateTaskInput } from "../models/task.js";

export function initTaskTable(): void {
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
}

// Columns are snake_case in SQLite (Chapters 7 and 8); the Task type is camelCase.
interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  status: Task["status"];
  priority: Task["priority"];
  due_date: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
}

function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createTask(data: CreateTaskInput, userId: string): Task {
  const db = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO tasks (id, title, description, priority, due_date, status, user_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)
  `);

  stmt.run(
    id,
    data.title,
    data.description ?? null,
    data.priority,
    data.dueDate ?? null,
    userId,
    now,
    now,
  );

  return findTaskById(id)!;
}

export function findTaskById(id: string): Task | null {
  const db = getDatabase();
  const stmt = db.prepare("SELECT * FROM tasks WHERE id = ?");
  const row = stmt.get(id) as TaskRow | undefined;
  return row ? rowToTask(row) : null;
}

export function findTasksByUserId(userId: string): Task[] {
  const db = getDatabase();
  const stmt = db.prepare("SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC");
  return (stmt.all(userId) as TaskRow[]).map(rowToTask);
}

export function updateTask(id: string, data: UpdateTaskInput): Task | null {
  const db = getDatabase();
  const existing = findTaskById(id);
  if (!existing) return null;

  const fields: string[] = [];
  const values: (string | null)[] = [];

  if (data.title !== undefined) {
    fields.push("title = ?");
    values.push(data.title);
  }
  if (data.description !== undefined) {
    fields.push("description = ?");
    values.push(data.description);
  }
  if (data.status !== undefined) {
    fields.push("status = ?");
    values.push(data.status);
  }
  if (data.priority !== undefined) {
    fields.push("priority = ?");
    values.push(data.priority);
  }
  if (data.dueDate !== undefined) {
    fields.push("due_date = ?");
    values.push(data.dueDate);
  }

  if (fields.length === 0) return existing;

  fields.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);

  const stmt = db.prepare(`UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`);
  stmt.run(...values);

  return findTaskById(id);
}

export function deleteTask(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare("DELETE FROM tasks WHERE id = ?");
  const result = stmt.run(id);
  return result.changes > 0;
}
