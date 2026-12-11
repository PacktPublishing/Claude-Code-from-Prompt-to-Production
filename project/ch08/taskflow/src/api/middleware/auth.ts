import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../../services/authService.js";
import { AppError } from "./errorHandler.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new AppError(401, "Authentication token not provided"));
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return next(new AppError(401, "Invalid token format. Use: Bearer <token>"));
  }

  try {
    const payload = verifyToken(parts[1]);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return next(err);
  }
}
