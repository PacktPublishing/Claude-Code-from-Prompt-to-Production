import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { tasksRouter } from "./routes/tasks.js";
import { commentsRouter } from "./routes/comments.js";
import { labelsRouter } from "./routes/labels.js";
import { searchRouter } from "./routes/search.js";
import { exportRouter } from "./routes/export.js";
import { healthRouter } from "./routes/health.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { initDatabase } from "./config/database.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.use("/api/auth", authRouter);
// search and export must be registered BEFORE tasksRouter,
// otherwise GET /api/tasks/:id captures "search" and "export" as task IDs
app.use("/api/tasks/search", searchRouter);
app.use("/api/tasks/export", exportRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/tasks", commentsRouter);
// POST/GET /api/labels and /api/tasks/:taskId/labels
app.use("/api/labels", labelsRouter);
app.use("/api/tasks", labelsRouter);
app.use("/api/health", healthRouter);

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`TaskFlow API v1.3.0 running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

export default app;
