import { randomUUID } from "node:crypto";
import { getDatabase } from "../db/database.js";
import type { Task, TaskStatus, TaskPriority } from "../models/task.js";

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  created_at: string;
}

function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    status: row.status as TaskStatus,
    priority: row.priority as TaskPriority,
    dueDate: row.due_date ? new Date(row.due_date) : undefined,
    createdAt: new Date(row.created_at),
  };
}

export interface CreateTaskData {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export function findAll(): Task[] {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM tasks ORDER BY created_at DESC").all() as TaskRow[];
  return rows.map(rowToTask);
}

export function findById(id: string): Task | undefined {
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id) as TaskRow | undefined;
  return row ? rowToTask(row) : undefined;
}

export function findByStatus(status: TaskStatus): Task[] {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM tasks WHERE status = ? ORDER BY created_at DESC").all(status) as TaskRow[];
  return rows.map(rowToTask);
}

export function create(data: CreateTaskData): Task {
  const db = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, due_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    data.title,
    data.description ?? null,
    "pending",
    data.priority ?? "medium",
    data.dueDate ?? null,
    now
  );

  return findById(id)!;
}

export function update(id: string, data: UpdateTaskData): Task | undefined {
  const db = getDatabase();
  const existing = findById(id);
  if (!existing) return undefined;

  const fields: string[] = [];
  const values: unknown[] = [];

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

  values.push(id);
  const stmt = db.prepare(`UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`);
  stmt.run(...values);

  return findById(id);
}

export function remove(id: string): boolean {
  const db = getDatabase();
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return result.changes > 0;
}

export function countByStatus(): Record<TaskStatus, number> {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT status, COUNT(*) as count FROM tasks GROUP BY status
  `).all() as Array<{ status: string; count: number }>;

  const counts: Record<TaskStatus, number> = {
    pending: 0,
    "in-progress": 0,
    done: 0,
  };

  for (const row of rows) {
    counts[row.status as TaskStatus] = row.count;
  }

  return counts;
}

export function search(query: string): Task[] {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT * FROM tasks
    WHERE title LIKE ? OR description LIKE ?
    ORDER BY created_at DESC
  `).all(`%${query}%`, `%${query}%`) as TaskRow[];
  return rows.map(rowToTask);
}
