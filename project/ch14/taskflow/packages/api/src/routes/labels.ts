import { Router } from "express";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";
import type { CreateLabelRequest } from "@taskflow/shared";

export const labelsRouter = Router();
labelsRouter.use(authenticateToken);

// Create label
labelsRouter.post("/", (req, res) => {
  const { name, color } = req.body as CreateLabelRequest;

  if (!name || !color) {
    res.status(400).json({ error: "Name and color are required" });
    return;
  }

  const db = getDatabase();
  const id = randomUUID();

  db.prepare("INSERT INTO labels (id, name, color) VALUES (?, ?, ?)").run(
    id,
    name,
    color
  );

  const label = db.prepare("SELECT * FROM labels WHERE id = ?").get(id);
  res.status(201).json(label);
});

// List all labels
labelsRouter.get("/", (_req, res) => {
  const db = getDatabase();
  const labels = db.prepare("SELECT * FROM labels ORDER BY name").all();
  res.json(labels);
});

// Add label to task
labelsRouter.post("/:taskId/labels", (req, res) => {
  const { labelId } = req.body;
  const { taskId } = req.params;
  const db = getDatabase();

  const task = db.prepare("SELECT id FROM tasks WHERE id = ?").get(taskId);
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const label = db.prepare("SELECT id FROM labels WHERE id = ?").get(labelId);
  if (!label) {
    res.status(404).json({ error: "Label not found" });
    return;
  }

  db.prepare(
    "INSERT OR IGNORE INTO task_labels (taskId, labelId) VALUES (?, ?)"
  ).run(taskId, labelId);

  const labels = db
    .prepare(
      "SELECT l.* FROM labels l JOIN task_labels tl ON l.id = tl.labelId WHERE tl.taskId = ?"
    )
    .all(taskId);

  res.json(labels);
});

// Remove label from task
labelsRouter.delete("/:taskId/labels/:labelId", (req, res) => {
  const { taskId, labelId } = req.params;
  const db = getDatabase();

  const result = db
    .prepare("DELETE FROM task_labels WHERE taskId = ? AND labelId = ?")
    .run(taskId, labelId);

  if (result.changes === 0) {
    res.status(404).json({ error: "Association not found" });
    return;
  }

  res.status(204).send();
});

// Get labels for a task
labelsRouter.get("/:taskId/labels", (req, res) => {
  const db = getDatabase();
  const labels = db
    .prepare(
      "SELECT l.* FROM labels l JOIN task_labels tl ON l.id = tl.labelId WHERE tl.taskId = ?"
    )
    .all(req.params.taskId);

  res.json(labels);
});
