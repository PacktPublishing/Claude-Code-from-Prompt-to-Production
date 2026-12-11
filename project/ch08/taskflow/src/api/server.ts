import express from "express";
import { initDatabase, closeDatabase } from "../db/database.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", version: "0.7.0" });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

app.use(errorHandler);

export function startServer(port: number = 3000): void {
  initDatabase();

  const server = app.listen(port, () => {
    console.log(`TaskFlow API running at http://localhost:${port}`);
    console.log(`Health check: http://localhost:${port}/api/health`);
  });

  const shutdown = (): void => {
    console.log("\nShutting down server...");
    server.close(() => {
      closeDatabase();
      console.log("Server shut down.");
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

export { app };
