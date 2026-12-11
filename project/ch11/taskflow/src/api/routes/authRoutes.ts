import { Router } from "express";
import type { Request, Response } from "express";
import { registerSchema, loginSchema } from "../../models/user.js";
import { register, login } from "../../services/authService.js";
import { authLimiter } from "../middleware/rateLimit.js";

const router = Router();

// Stricter rate limiting for authentication routes
router.use(authLimiter);

router.post("/register", async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await register(data);
    res.status(201).json(result);
  } catch (error) {
    if (error instanceof Error) {
      const status = error.message.includes("already in use") ? 409 : 400;
      res.status(status).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await login(data);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      const status = error.message.includes("Invalid email or password") ? 401 : 400;
      res.status(status).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

export default router;
