import { Router } from "express";
import { getDatabase } from "../config/database.js";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  try {
    const db = getDatabase();
    db.prepare("SELECT 1").get();

    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: "1.4.0",
      uptime: process.uptime(),
    });
  } catch (err) {
    res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
});
