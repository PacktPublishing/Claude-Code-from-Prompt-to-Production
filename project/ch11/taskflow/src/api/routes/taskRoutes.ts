import { Router } from "express";
import type { Response } from "express";
import { createTaskSchema, updateTaskSchema } from "../../models/task.js";
import {
  createTask,
  findTasksByUserId,
  findTaskById,
  updateTask,
  deleteTask,
} from "../../repositories/taskRepository.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";

const router = Router();

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks — list the user's tasks
router.get("/", (req: AuthRequest, res: Response) => {
  try {
    const tasks = findTasksByUserId(req.userId!);
    res.status(200).json(tasks);
  } catch {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// GET /api/tasks/:id — get a task by ID
router.get("/:id", (req: AuthRequest, res: Response) => {
  try {
    const task = findTaskById(req.params.id);
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    if (task.userId !== req.userId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }
    res.status(200).json(task);
  } catch {
    res.status(500).json({ error: "Failed to fetch task" });
  }
});

// POST /api/tasks — create a new task
router.post("/", (req: AuthRequest, res: Response) => {
  try {
    const data = createTaskSchema.parse(req.body);
    const task = createTask(data, req.userId!);
    res.status(201).json(task);
  } catch (error) {
    if (error instanceof Error && "issues" in error) {
      res.status(400).json({ error: "Invalid data", details: error });
      return;
    }
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PUT /api/tasks/:id — update a task
router.put("/:id", (req: AuthRequest, res: Response) => {
  try {
    const existing = findTaskById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    if (existing.userId !== req.userId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const data = updateTaskSchema.parse(req.body);
    const task = updateTask(req.params.id, data);
    res.status(200).json(task);
  } catch (error) {
    if (error instanceof Error && "issues" in error) {
      res.status(400).json({ error: "Invalid data", details: error });
      return;
    }
    res.status(500).json({ error: "Failed to update task" });
  }
});

// DELETE /api/tasks/:id — delete a task
router.delete("/:id", (req: AuthRequest, res: Response) => {
  try {
    const existing = findTaskById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    if (existing.userId !== req.userId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    deleteTask(req.params.id);
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;
