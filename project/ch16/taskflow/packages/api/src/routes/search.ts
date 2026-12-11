import { Router } from "express";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

export const searchRouter = Router();
searchRouter.use(authenticateToken);

searchRouter.get("/", (req, res) => {
  const { q } = req.query;

  if (!q || typeof q !== "string") {
    res.status(400).json({ error: "Search parameter 'q' is required" });
    return;
  }

  const db = getDatabase();
  const searchTerm = `%${q}%`;

  const tasks = db
    .prepare(
      `SELECT * FROM tasks
       WHERE userId = ? AND (title LIKE ? OR description LIKE ?)
       ORDER BY updatedAt DESC`
    )
    .all(req.user!.userId, searchTerm, searchTerm);

  res.json(tasks);
});
