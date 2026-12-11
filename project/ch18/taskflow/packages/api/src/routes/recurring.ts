import { Router } from "express";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

export const recurringRouter = Router();
recurringRouter.use(authenticateToken);

// GET /api/tasks/recurring — list active recurring tasks
recurringRouter.get("/", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();

  const recurring = db.prepare(
    `SELECT * FROM tasks
     WHERE userId = ?
     AND recurrencePattern IS NOT NULL
     AND (recurrenceEndDate IS NULL OR recurrenceEndDate >= date('now'))
     ORDER BY createdAt DESC`
  ).all(userId);

  res.json(recurring);
});

// PATCH /api/tasks/recurring/:id/complete — complete task and create next occurrence if recurring
recurringRouter.patch("/:id/complete", (req, res) => {
  const userId = req.user!.userId;
  const db = getDatabase();
  const { id } = req.params;

  const task = db.prepare(
    "SELECT * FROM tasks WHERE id = ? AND userId = ?"
  ).get(id, userId) as {
    id: string;
    title: string;
    description: string | null;
    priority: string;
    tags: string;
    recurrencePattern: string | null;
    recurrenceEndDate: string | null;
    userId: string;
  } | undefined;

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  // Mark as completed
  db.prepare(
    "UPDATE tasks SET status = 'done', updatedAt = datetime('now') WHERE id = ?"
  ).run(id);

  let nextTask = null;

  // If recurring, create next occurrence
  if (task.recurrencePattern) {
    const shouldCreate = !task.recurrenceEndDate ||
      new Date(task.recurrenceEndDate) >= new Date();

    if (shouldCreate) {
      const nextDate = calculateNextDate(task.recurrencePattern);
      const nextId = randomUUID();

      db.prepare(
        `INSERT INTO tasks (id, title, description, priority, status, tags, userId,
         recurrencePattern, recurrenceEndDate, parentTaskId, dueDate)
         VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`
      ).run(
        nextId,
        task.title,
        task.description,
        task.priority,
        task.tags,
        task.userId,
        task.recurrencePattern,
        task.recurrenceEndDate,
        task.id,
        nextDate
      );

      nextTask = {
        id: nextId,
        title: task.title,
        dueDate: nextDate,
        recurrencePattern: task.recurrencePattern,
      };
    }
  }

  res.json({
    message: "Task completed",
    taskId: id,
    nextTask,
  });
});

function calculateNextDate(pattern: string): string {
  const now = new Date();

  switch (pattern) {
    case "daily":
      now.setDate(now.getDate() + 1);
      break;
    case "weekly":
      now.setDate(now.getDate() + 7);
      break;
    case "monthly":
      now.setMonth(now.getMonth() + 1);
      break;
    default:
      now.setDate(now.getDate() + 1);
  }

  return now.toISOString().split("T")[0];
}
