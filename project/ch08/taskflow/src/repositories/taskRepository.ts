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
  user_id: string;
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
    userId: row.user_id,
  };
}

export interface CreateTaskData {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
  userId: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export function findAllByUser(userId: string): Task[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      "SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId) as TaskRow[];
  return rows.map(rowToTask);
}

export function findById(id: string): Task | undefined {
  const db = getDatabase();
  const row = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(id) as TaskRow | undefined;
  return row ? rowToTask(row) : undefined;
}

export function findByStatusAndUser(
  status: TaskStatus,
  userId: string
): Task[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      "SELECT * FROM tasks WHERE status = ? AND user_id = ? ORDER BY created_at DESC"
    )
    .all(status, userId) as TaskRow[];
  return rows.map(rowToTask);
}

export function create(data: CreateTaskData): Task {
  const db = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, due_date, created_at, user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    data.title,
    data.description ?? null,
    "pending",
    data.priority ?? "medium",
    data.dueDate ?? null,
    now,
    data.userId
  );

  return findById(id)!;
}

export function update(
  id: string,
  userId: string,
  data: UpdateTaskData
): Task | undefined {
  const db = getDatabase();
  const existing = findById(id);
  if (!existing || existing.userId !== userId) return undefined;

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
  values.push(userId);
  const stmt = db.prepare(
    `UPDATE tasks SET ${fields.join(", ")} WHERE id = ? AND user_id = ?`
  );
  stmt.run(...values);

  return findById(id);
}

export function remove(id: string, userId: string): boolean {
  const db = getDatabase();
  const result = db
    .prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return result.changes > 0;
}

export function countByStatusForUser(
  userId: string
): Record<TaskStatus, number> {
  const db = getDatabase();
  const rows = db
    .prepare(
      "SELECT status, COUNT(*) as count FROM tasks WHERE user_id = ? GROUP BY status"
    )
    .all(userId) as Array<{ status: string; count: number }>;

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

export function searchByUser(query: string, userId: string): Task[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      `SELECT * FROM tasks
       WHERE (title LIKE ? OR description LIKE ?) AND user_id = ?
       ORDER BY created_at DESC`
    )
    .all(`%${query}%`, `%${query}%`, userId) as TaskRow[];
  return rows.map(rowToTask);
}
