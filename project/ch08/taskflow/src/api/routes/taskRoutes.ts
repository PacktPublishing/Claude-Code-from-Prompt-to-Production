import { Router } from "express";
import type { Request, Response } from "express";
import * as taskRepo from "../../repositories/taskRepository.js";
import {
  createTaskSchema,
  updateTaskSchema,
  validateBody,
} from "../middleware/validation.js";
import { NotFoundError } from "../middleware/errorHandler.js";
import { authenticate } from "../middleware/auth.js";
import type { TaskStatus } from "../../models/task.js";

const router = Router();

// All task routes require authentication
router.use(authenticate);

// GET /tasks — now filters by user
router.get("/", (req: Request, res: Response) => {
  const userId = req.userId!;
  const { status, q } = req.query;

  if (q && typeof q === "string") {
    const tasks = taskRepo.searchByUser(q, userId);
    res.json({ tasks, count: tasks.length });
    return;
  }

  if (status && typeof status === "string") {
    const validStatuses: TaskStatus[] = ["pending", "in-progress", "done"];
    if (!validStatuses.includes(status as TaskStatus)) {
      res
        .status(400)
        .json({ error: `Invalid status. Use: ${validStatuses.join(", ")}` });
      return;
    }
    const tasks = taskRepo.findByStatusAndUser(status as TaskStatus, userId);
    res.json({ tasks, count: tasks.length });
    return;
  }

  const tasks = taskRepo.findAllByUser(userId);
  res.json({ tasks, count: tasks.length });
});

// GET /tasks/:id — find by ID (only the user's own tasks)
router.get("/:id", (req: Request, res: Response) => {
  const task = taskRepo.findById(req.params.id);
  if (!task || task.userId !== req.userId!) {
    throw new NotFoundError("Task");
  }
  res.json({ task });
});

// POST /tasks — now includes userId
router.post(
  "/",
  validateBody(createTaskSchema),
  (req: Request, res: Response) => {
    const task = taskRepo.create({
      ...req.body,
      userId: req.userId!,
    });
    res.status(201).json({ task });
  }
);

// PUT /tasks/:id — update one of the user's tasks
router.put(
  "/:id",
  validateBody(updateTaskSchema),
  (req: Request, res: Response) => {
    const task = taskRepo.update(req.params.id, req.userId!, req.body);
    if (!task) {
      throw new NotFoundError("Task");
    }
    res.json({ task });
  }
);

// DELETE /tasks/:id — remove one of the user's tasks
router.delete("/:id", (req: Request, res: Response) => {
  const deleted = taskRepo.remove(req.params.id, req.userId!);
  if (!deleted) {
    throw new NotFoundError("Task");
  }
  res.status(204).send();
});

export default router;
