import { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

interface AuditEntry {
  timestamp: string;
  method: string;
  url: string;
  userId: string | null;
  ip: string;
  userAgent: string;
  statusCode: number;
  responseTimeMs: number;
}

const auditLog: AuditEntry[] = [];

export function auditMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const startTime = Date.now();

  res.on("finish", () => {
    const entry: AuditEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      userId: req.user?.userId ?? null, // set by authenticateToken
      ip: req.ip ?? req.socket.remoteAddress ?? "unknown",
      userAgent: req.get("user-agent") ?? "unknown",
      statusCode: res.statusCode,
      responseTimeMs: Date.now() - startTime,
    };

    auditLog.push(entry);

    if (env.logLevel === "debug") {
      console.log("[AUDIT]", JSON.stringify(entry));
    }

    // Always log sensitive operations
    if (
      req.method !== "GET" ||
      req.originalUrl.includes("/auth/")
    ) {
      console.log(
        `[AUDIT] ${entry.method} ${entry.url} -> ${entry.statusCode} ` +
        `(${entry.responseTimeMs}ms) user=${entry.userId ?? "anonymous"}`
      );
    }
  });

  next();
}

export function getAuditLog(): AuditEntry[] {
  return [...auditLog];
}
