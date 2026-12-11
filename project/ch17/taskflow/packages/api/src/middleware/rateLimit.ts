import { Request, Response, NextFunction } from "express";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const limiters = new Map<string, Map<string, RateLimitEntry>>();

export function rateLimit(options: {
  windowMs: number;
  maxRequests: number;
  keyPrefix?: string;
}) {
  const { windowMs, maxRequests, keyPrefix = "default" } = options;

  if (!limiters.has(keyPrefix)) {
    limiters.set(keyPrefix, new Map());
  }

  // Periodically clean expired entries
  setInterval(() => {
    const store = limiters.get(keyPrefix);
    if (!store) return;
    const now = Date.now();
    for (const [key, entry] of store) {
      if (entry.resetAt <= now) {
        store.delete(key);
      }
    }
  }, windowMs);

  return (req: Request, res: Response, next: NextFunction): void => {
    const store = limiters.get(keyPrefix)!;
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const now = Date.now();

    const existing = store.get(key);

    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      res.set("X-RateLimit-Limit", String(maxRequests));
      res.set("X-RateLimit-Remaining", String(maxRequests - 1));
      next();
      return;
    }

    existing.count++;

    if (existing.count > maxRequests) {
      res.set("X-RateLimit-Limit", String(maxRequests));
      res.set("X-RateLimit-Remaining", "0");
      res.set("Retry-After", String(Math.ceil((existing.resetAt - now) / 1000)));
      res.status(429).json({
        error: "Too many requests. Please try again later.",
        retryAfter: Math.ceil((existing.resetAt - now) / 1000),
      });
      return;
    }

    res.set("X-RateLimit-Limit", String(maxRequests));
    res.set("X-RateLimit-Remaining", String(maxRequests - existing.count));
    next();
  };
}
