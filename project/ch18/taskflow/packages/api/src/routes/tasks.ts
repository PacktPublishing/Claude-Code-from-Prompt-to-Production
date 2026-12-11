import { Router } from "express";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";
import type { CreateTaskRequest, UpdateTaskRequest } from "@taskflow/shared";

export const tasksRouter = Router();

// All task routes require authentication
tasksRouter.use(authenticateToken);

// List tasks (with optional filters)
tasksRouter.get("/", (req, res) => {
  const { status, priority } = req.query;
  const userId = req.user!.userId;
  const db = getDatabase();

  let query = "SELECT * FROM tasks WHERE userId = ?";
  const params: string[] = [userId];

  if (status && status !== "all") {
    query += " AND status = ?";
    params.push(status as string);
  }

  if (priority && priority !== "all") {
    query += " AND priority = ?";
    params.push(priority as string);
  }

  query += " ORDER BY createdAt DESC";

  const tasks = db.prepare(query).all(...params);
  res.json(tasks);
});

// Get single task
tasksRouter.get("/:id", (req, res) => {
  const db = getDatabase();
  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ? AND userId = ?")
    .get(req.params.id, req.user!.userId);

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

// Create task
tasksRouter.post("/", (req, res) => {
  const {
    title,
    description,
    priority,
    dueDate,
    tags,
    recurrencePattern,
    recurrenceEndDate,
  } = req.body as CreateTaskRequest;

  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }

  // Chapter 18: optional recurrence (see routes/recurring.ts)
  if (
    recurrencePattern !== undefined &&
    !["daily", "weekly", "monthly"].includes(recurrencePattern)
  ) {
    res.status(400).json({ error: "recurrencePattern must be daily, weekly, or monthly" });
    return;
  }

  const db = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO tasks (id, title, description, status, priority, dueDate, userId, createdAt, updatedAt,
       tags, recurrencePattern, recurrenceEndDate)
     VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    title,
    description || null,
    priority || "medium",
    dueDate || null,
    req.user!.userId,
    now,
    now,
    tags ?? "",
    recurrencePattern ?? null,
    recurrenceEndDate ?? null
  );

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.status(201).json(task);
});

// Update task
tasksRouter.patch("/:id", (req, res) => {
  const { title, description, status, priority, dueDate } =
    req.body as UpdateTaskRequest;
  const db = getDatabase();

  const existing = db
    .prepare("SELECT * FROM tasks WHERE id = ? AND userId = ?")
    .get(req.params.id, req.user!.userId);

  if (!existing) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const updates: string[] = [];
  const params: (string | null)[] = [];

  if (title !== undefined) {
    updates.push("title = ?");
    params.push(title);
  }
  if (description !== undefined) {
    updates.push("description = ?");
    params.push(description);
  }
  if (status !== undefined) {
    updates.push("status = ?");
    params.push(status);
  }
  if (priority !== undefined) {
    updates.push("priority = ?");
    params.push(priority);
  }
  if (dueDate !== undefined) {
    updates.push("dueDate = ?");
    params.push(dueDate);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }

  updates.push("updatedAt = ?");
  params.push(new Date().toISOString());
  params.push(req.params.id);

  db.prepare(`UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`).run(
    ...params
  );

  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);
  res.json(task);
});

// Delete task
tasksRouter.delete("/:id", (req, res) => {
  const db = getDatabase();
  const result = db
    .prepare("DELETE FROM tasks WHERE id = ? AND userId = ?")
    .run(req.params.id, req.user!.userId);

  if (result.changes === 0) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.status(204).send();
});
