import { Router } from "express";
import type { Response } from "express";
import { createCommentSchema, updateCommentSchema } from "../../models/comment.js";
import {
  createComment,
  findCommentsByTaskId,
  findCommentById,
  updateComment,
  deleteComment,
} from "../../repositories/commentRepository.js";
import { findTaskById } from "../../repositories/taskRepository.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";

const router = Router();

// All comment routes require authentication
router.use(authMiddleware);

// GET /api/tasks/:taskId/comments — list comments
router.get("/tasks/:taskId/comments", (req: AuthRequest, res: Response) => {
  try {
    const task = findTaskById(req.params.taskId);
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    const comments = findCommentsByTaskId(req.params.taskId);
    res.status(200).json(comments);
  } catch {
    res.status(500).json({ error: "Failed to fetch comments" });
  }
});

// POST /api/tasks/:taskId/comments — create comment
router.post("/tasks/:taskId/comments", (req: AuthRequest, res: Response) => {
  try {
    const task = findTaskById(req.params.taskId);
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    const data = createCommentSchema.parse(req.body);
    const comment = createComment(data, req.params.taskId, req.userId!);
    res.status(201).json(comment);
  } catch (error) {
    if (error instanceof Error && "issues" in error) {
      res.status(400).json({ error: "Invalid data", details: error });
      return;
    }
    res.status(500).json({ error: "Failed to create comment" });
  }
});

// PUT /api/comments/:id — update comment
router.put("/comments/:id", (req: AuthRequest, res: Response) => {
  try {
    const existing = findCommentById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Comment not found" });
      return;
    }
    if (existing.userId !== req.userId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const data = updateCommentSchema.parse(req.body);
    const comment = updateComment(req.params.id, data);
    res.status(200).json(comment);
  } catch (error) {
    if (error instanceof Error && "issues" in error) {
      res.status(400).json({ error: "Invalid data", details: error });
      return;
    }
    res.status(500).json({ error: "Failed to update comment" });
  }
});

// DELETE /api/comments/:id — delete comment
router.delete("/comments/:id", (req: AuthRequest, res: Response) => {
  try {
    const existing = findCommentById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: "Comment not found" });
      return;
    }
    if (existing.userId !== req.userId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    deleteComment(req.params.id);
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete comment" });
  }
});

export default router;
