import { Router } from "express";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

export const statsRouter = Router();
statsRouter.use(authenticateToken);

interface TaskStats {
  byStatus: { status: string; count: number }[];
  byPriority: { priority: string; count: number }[];
  completedLast7Days: number;
  completionRate: number;
  averageCompletionTimeHours: number;
  total: number;
}

// GET /api/tasks/stats
statsRouter.get("/", (req, res) => {
  try {
    const userId = req.user!.userId;
    const db = getDatabase();

    // Total by status
    const byStatus = db.prepare(
      `SELECT status, COUNT(*) as count
       FROM tasks WHERE userId = ?
       GROUP BY status`
    ).all(userId) as { status: string; count: number }[];

    // Total by priority
    const byPriority = db.prepare(
      `SELECT priority, COUNT(*) as count
       FROM tasks WHERE userId = ?
       GROUP BY priority`
    ).all(userId) as { priority: string; count: number }[];

    // Completed in the last 7 days
    const completedRecent = db.prepare(
      `SELECT COUNT(*) as count
       FROM tasks
       WHERE userId = ? AND status = 'done'
       AND updatedAt >= datetime('now', '-7 days')`
    ).get(userId) as { count: number };

    // Total
    const totalResult = db.prepare(
      "SELECT COUNT(*) as count FROM tasks WHERE userId = ?"
    ).get(userId) as { count: number };

    // Total completed
    const completedTotal = db.prepare(
      `SELECT COUNT(*) as count FROM tasks
       WHERE userId = ? AND status = 'done'`
    ).get(userId) as { count: number };

    // Average time to completion (in hours)
    const avgTime = db.prepare(
      `SELECT AVG(
        (julianday(updatedAt) - julianday(createdAt)) * 24
       ) as avgHours
       FROM tasks
       WHERE userId = ? AND status = 'done'`
    ).get(userId) as { avgHours: number | null };

    const total = totalResult.count;
    const completionRate = total > 0
      ? Math.round((completedTotal.count / total) * 100) / 100
      : 0;

    const stats: TaskStats = {
      byStatus,
      byPriority,
      completedLast7Days: completedRecent.count,
      completionRate,
      averageCompletionTimeHours: Math.round((avgTime.avgHours ?? 0) * 100) / 100,
      total,
    };

    res.json(stats);
  } catch (error) {
    console.error("[STATS] Error:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});
