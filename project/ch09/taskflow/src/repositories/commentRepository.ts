import { randomUUID } from "node:crypto";
import { getDatabase } from "../db/database.js";
import type { Comment, CreateCommentInput, UpdateCommentInput } from "../models/comment.js";

export function initCommentTable(): void {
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
}

interface CommentRow {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

function rowToComment(row: CommentRow): Comment {
  return {
    id: row.id,
    taskId: row.task_id,
    userId: row.user_id,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createComment(data: CreateCommentInput, taskId: string, userId: string): Comment {
  const db = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO comments (id, task_id, user_id, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(id, taskId, userId, data.content, now, now);

  return findCommentById(id)!;
}

export function findCommentById(id: string): Comment | null {
  const db = getDatabase();
  const stmt = db.prepare("SELECT * FROM comments WHERE id = ?");
  const row = stmt.get(id) as CommentRow | undefined;
  return row ? rowToComment(row) : null;
}

export function findCommentsByTaskId(taskId: string): Comment[] {
  const db = getDatabase();
  const stmt = db.prepare("SELECT * FROM comments WHERE task_id = ? ORDER BY created_at ASC");
  return (stmt.all(taskId) as CommentRow[]).map(rowToComment);
}

export function updateComment(id: string, data: UpdateCommentInput): Comment | null {
  const db = getDatabase();
  const existing = findCommentById(id);
  if (!existing) return null;

  if (data.content !== undefined) {
    const now = new Date().toISOString();
    const stmt = db.prepare("UPDATE comments SET content = ?, updated_at = ? WHERE id = ?");
    stmt.run(data.content, now, id);
  }

  return findCommentById(id);
}

export function deleteComment(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare("DELETE FROM comments WHERE id = ?");
  const result = stmt.run(id);
  return result.changes > 0;
}
