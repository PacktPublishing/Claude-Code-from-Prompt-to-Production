import { Router } from "express";
import { getDatabase } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

export const exportRouter = Router();
exportRouter.use(authenticateToken);

exportRouter.get("/", (req, res) => {
  const format = (req.query.format as string) || "json";
  const db = getDatabase();

  const tasks = db
    .prepare("SELECT * FROM tasks WHERE userId = ? ORDER BY createdAt DESC")
    .all(req.user!.userId) as Array<{
    id: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    dueDate: string | null;
    createdAt: string;
    updatedAt: string;
  }>;

  if (format === "csv") {
    const headers = [
      "id",
      "title",
      "description",
      "status",
      "priority",
      "dueDate",
      "createdAt",
      "updatedAt",
    ];

    const csvRows = [headers.join(",")];

    for (const task of tasks) {
      const row = headers.map((header) => {
        const value = task[header as keyof typeof task] ?? "";
        // Escape CSV values
        const stringValue = String(value);
        if (
          stringValue.includes(",") ||
          stringValue.includes('"') ||
          stringValue.includes("\n")
        ) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      });
      csvRows.push(row.join(","));
    }

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=tasks.csv"
    );
    res.send(csvRows.join("\n"));
    return;
  }

  // JSON format (default)
  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=tasks.json"
  );
  res.json(tasks);
});
