import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title too long"),
  description: z
    .string()
    .max(1000, "Description too long")
    .optional(),
  priority: z
    .enum(["low", "medium", "high"])
    .optional()
    .default("medium"),
  dueDate: z
    .string()
    .datetime({ message: "Invalid date (use ISO 8601 format)" })
    .optional(),
});

export const updateTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title cannot be empty")
    .max(200, "Title too long")
    .optional(),
  description: z
    .string()
    .max(1000, "Description too long")
    .optional(),
  status: z.enum(["pending", "in-progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  dueDate: z
    .string()
    .datetime({ message: "Invalid date" })
    .nullable()
    .optional(),
});

export function validateBody(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      res.status(400).json({
        error: "Invalid data",
        details: errors,
      });
      return;
    }

    req.body = result.data;
    next();
  };
}
