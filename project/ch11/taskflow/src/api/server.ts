import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { runMigrations } from "../db/migrationRunner.js";
import migration001 from "../db/migrations/001_create_users.js";
import migration002 from "../db/migrations/002_create_tasks.js";
import migration003 from "../db/migrations/003_create_comments.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Global middleware
app.use(cors());
app.use(express.json());

// Rate limiting for every /api route
app.use("/api", apiLimiter);

// Health check (registered before the routers so it stays public:
// commentRoutes is mounted on /api and applies the auth middleware)
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", version: "1.0.0" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api", commentRoutes);

// Initialization via migrations
function initDatabase(): void {
  const migrations = [migration001, migration002, migration003];
  runMigrations(migrations);
  console.log("Database initialized via migrations");
}

initDatabase();

app.listen(PORT, () => {
  console.log(`TaskFlow API running at http://localhost:${PORT}`);
});

export default app;
