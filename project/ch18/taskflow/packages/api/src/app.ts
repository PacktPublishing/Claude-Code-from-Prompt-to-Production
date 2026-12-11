import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { env, validateEnv } from "./config/env.js";
import { auditMiddleware } from "./middleware/audit.js";
import { sanitizeInput } from "./middleware/sanitize.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { authRouter } from "./routes/auth.js";
import { tasksRouter } from "./routes/tasks.js";
import { commentsRouter } from "./routes/comments.js";
import { labelsRouter } from "./routes/labels.js";
import { searchRouter } from "./routes/search.js";
import { exportRouter } from "./routes/export.js";
import { healthRouter } from "./routes/health.js";
import { statsRouter } from "./routes/stats.js";
import { templatesRouter } from "./routes/templates.js";
import { recurringRouter } from "./routes/recurring.js";

// Validate configuration on startup
validateEnv();

const app = express();

// --- Security ---
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: { policy: "same-site" },
  dnsPrefetchControl: true,
  frameguard: { action: "deny" },
  hidePoweredBy: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  xssFilter: true,
}));

// --- CORS ---
app.use(cors({
  origin: env.corsOrigin,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  maxAge: 86400,
}));

// --- Parsing & Sanitization ---
app.use(express.json({ limit: "10kb" }));
app.use(sanitizeInput);

// --- Logging ---
if (env.nodeEnv !== "production") {
  app.use(morgan("dev"));
}
app.use(auditMiddleware);

// --- Global Rate Limiting ---
app.use(rateLimit({
  windowMs: env.rateLimitWindowMs,
  maxRequests: env.rateLimitMaxRequests,
  keyPrefix: "global",
}));

// --- Routes (each router applies authenticateToken) ---
// stats and recurring must come before the generic /api/tasks router,
// otherwise its /:id route would treat "stats" and "recurring" as task IDs
app.use("/api/auth", authRouter);
app.use("/api/tasks/stats", statsRouter);
app.use("/api/tasks/recurring", recurringRouter);
app.use("/api/tasks/search", searchRouter);
app.use("/api/tasks/export", exportRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/tasks", commentsRouter);
app.use("/api/labels", labelsRouter);
app.use("/api/tasks", labelsRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/health", healthRouter);

// --- Error Handler ---
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[ERROR]", err.message);

  if (env.nodeEnv === "production") {
    res.status(500).json({ error: "Internal server error" });
  } else {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

export { app };
