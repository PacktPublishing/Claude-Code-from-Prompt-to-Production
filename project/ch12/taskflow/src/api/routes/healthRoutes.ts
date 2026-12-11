import { Router } from "express";
import type { Request, Response } from "express";
import Database from "better-sqlite3";

const router = Router();
const startTime = Date.now();

router.get("/", (req: Request, res: Response) => {
  let databaseStatus = "disconnected";

  try {
    const db = new Database("data/taskflow.db", { readonly: true });
    db.prepare("SELECT 1").get();
    db.close();
    databaseStatus = "connected";
  } catch {
    databaseStatus = "disconnected";
  }

  const isHealthy = databaseStatus === "connected";
  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json({
    status: isHealthy ? "healthy" : "unhealthy",
    version: "1.1.0",
    uptime: Math.floor((Date.now() - startTime) / 1000),
    database: databaseStatus,
    timestamp: new Date().toISOString(),
  });
});

export default router;
