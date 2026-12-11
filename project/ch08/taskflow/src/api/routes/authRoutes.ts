import { Router } from "express";
import type { Request, Response } from "express";
import { z } from "zod";
import * as authService from "../../services/authService.js";
import { validateBody } from "../middleware/validation.js";

const router = Router();

const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password too long"),
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

// Note: Express 4.x does not capture errors from async handlers automatically.
// This wrapper ensures that Promise rejections are passed to next().
// In Express 5.x, this is handled natively and the wrapper is not needed.
const asyncHandler = (fn: (req: Request, res: Response, next: import("express").NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: import("express").NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// POST /auth/register
router.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password, name } = req.body;
    const result = await authService.register(email, password, name);
    res.status(201).json(result);
  })
);

// POST /auth/login
router.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(result);
  })
);

export default router;
