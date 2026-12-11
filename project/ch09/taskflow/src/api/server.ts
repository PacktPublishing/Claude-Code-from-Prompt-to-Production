import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import { initUserTable } from "../repositories/userRepository.js";
import { initTaskTable } from "../repositories/taskRepository.js";
import { initCommentTable } from "../repositories/commentRepository.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Global middleware
app.use(cors());
app.use(express.json());

// Health check (registered before the routers so it stays public:
// commentRoutes is mounted on /api and applies the auth middleware)
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", version: "0.8.0" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api", commentRoutes);

// Initialization
function initDatabase(): void {
  initUserTable();
  initTaskTable();
  initCommentTable();
  console.log("Database initialized");
}

initDatabase();

app.listen(PORT, () => {
  console.log(`TaskFlow API running at http://localhost:${PORT}`);
});

export default app;
