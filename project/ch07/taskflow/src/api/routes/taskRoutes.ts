import { Router } from "express";
import type { Request, Response } from "express";
import * as taskRepo from "../../repositories/taskRepository.js";
import { createTaskSchema, updateTaskSchema, validateBody } from "../middleware/validation.js";
import { NotFoundError } from "../middleware/errorHandler.js";
import type { TaskStatus } from "../../models/task.js";

const router = Router();

// GET /tasks
router.get("/", (req: Request, res: Response) => {
  const { status, q } = req.query;

  if (q && typeof q === "string") {
    const tasks = taskRepo.search(q);
    res.json({ tasks, count: tasks.length });
    return;
  }

  if (status && typeof status === "string") {
    const validStatuses: TaskStatus[] = ["pending", "in-progress", "done"];
    if (!validStatuses.includes(status as TaskStatus)) {
      res.status(400).json({ error: `Invalid status. Use: ${validStatuses.join(", ")}` });
      return;
    }
    const tasks = taskRepo.findByStatus(status as TaskStatus);
    res.json({ tasks, count: tasks.length });
    return;
  }

  const tasks = taskRepo.findAll();
  res.json({ tasks, count: tasks.length });
});

// GET /tasks/:id
router.get("/:id", (req: Request, res: Response, next: import("express").NextFunction) => {
  const task = taskRepo.findById(req.params.id);
  if (!task) {
    return next(new NotFoundError("Task"));
  }
  res.json({ task });
});

// POST /tasks
router.post("/", validateBody(createTaskSchema), (req: Request, res: Response) => {
  const task = taskRepo.create(req.body);
  res.status(201).json({ task });
});

// PUT /tasks/:id
router.put("/:id", validateBody(updateTaskSchema), (req: Request, res: Response, next: import("express").NextFunction) => {
  const task = taskRepo.update(req.params.id, req.body);
  if (!task) {
    return next(new NotFoundError("Task"));
  }
  res.json({ task });
});

// DELETE /tasks/:id
router.delete("/:id", (req: Request, res: Response, next: import("express").NextFunction) => {
  const deleted = taskRepo.remove(req.params.id);
  if (!deleted) {
    return next(new NotFoundError("Task"));
  }
  res.status(204).send();
});

export default router;
