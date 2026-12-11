import { Router } from "express";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

export const commentsRouter = Router();

commentsRouter.use(authenticateToken);

// List comments for a task
commentsRouter.get("/:taskId/comments", (req, res) => {
  const db = getDatabase();
  const comments = db
    .prepare("SELECT * FROM comments WHERE taskId = ? ORDER BY createdAt ASC")
    .all(req.params.taskId);

  res.json(comments);
});

// Add comment to a task
commentsRouter.post("/:taskId/comments", (req, res) => {
  const { content } = req.body;

  if (!content) {
    res.status(400).json({ error: "Comment content is required" });
    return;
  }

  const db = getDatabase();

  // Verify task exists
  const task = db
    .prepare("SELECT id FROM tasks WHERE id = ?")
    .get(req.params.taskId);

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const id = randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    "INSERT INTO comments (id, taskId, userId, content, createdAt) VALUES (?, ?, ?, ?, ?)"
  ).run(id, req.params.taskId, req.user!.userId, content, createdAt);

  const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(id);
  res.status(201).json(comment);
});
