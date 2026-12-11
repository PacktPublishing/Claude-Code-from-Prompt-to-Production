import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { validateStringLength } from "../middleware/sanitize.js";
import { getDatabase } from "../config/database.js";

export const authRouter = Router();
const db = getDatabase();

// Auth-specific rate limiting
const loginLimiter = rateLimit({
  windowMs: 60000,
  maxRequests: 5,
  keyPrefix: "auth-login",
});

const registerLimiter = rateLimit({
  windowMs: 60000,
  maxRequests: 3,
  keyPrefix: "auth-register",
});

const refreshLimiter = rateLimit({
  windowMs: 60000,
  maxRequests: 10,
  keyPrefix: "auth-refresh",
});

// POST /api/auth/register
authRouter.post("/register", registerLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body as {
      email: string;
      password: string;
      name: string;
    };

    // Validation
    const emailError = validateStringLength(email ?? "", 5, 255, "Email");
    if (emailError) {
      res.status(400).json({ error: emailError });
      return;
    }

    const passwordError = validateStringLength(password ?? "", 8, 128, "Password");
    if (passwordError) {
      res.status(400).json({ error: passwordError });
      return;
    }

    const nameError = validateStringLength(name ?? "", 2, 100, "Name");
    if (nameError) {
      res.status(400).json({ error: nameError });
      return;
    }

    // Check if email already exists
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert user
    const userId = randomUUID();
    db.prepare(
      "INSERT INTO users (id, email, name, passwordHash) VALUES (?, ?, ?, ?)"
    ).run(userId, email, name, hashedPassword);

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(userId);

    // Save refresh token
    saveRefreshToken(userId, refreshToken);

    res.status(201).json({ accessToken, refreshToken, userId });
  } catch (error) {
    console.error("[AUTH] Register error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /api/auth/login
authRouter.post("/login", loginLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    // Find user
    const user = db.prepare(
      "SELECT id, passwordHash FROM users WHERE email = ?"
    ).get(email) as { id: string; passwordHash: string } | undefined;

    if (!user) {
      // Timing-safe: don't reveal whether the email exists
      await bcrypt.hash(password, 12);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const userId = user.id;

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(userId);

    // Save refresh token
    saveRefreshToken(userId, refreshToken);

    res.json({ accessToken, refreshToken, userId });
  } catch (error) {
    console.error("[AUTH] Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// POST /api/auth/refresh
authRouter.post("/refresh", refreshLimiter, async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body as { refreshToken: string };

    if (!refreshToken) {
      res.status(400).json({ error: "Refresh token is required" });
      return;
    }

    // Check if the token exists in the database
    const stored = db.prepare(
      "SELECT userId FROM refresh_tokens WHERE token = ? AND expiresAt > datetime('now')"
    ).get(refreshToken) as { userId: string } | undefined;

    if (!stored) {
      res.status(401).json({ error: "Invalid or expired refresh token" });
      return;
    }

    // Verify JWT signature
    try {
      jwt.verify(refreshToken, env.jwtRefreshSecret);
    } catch {
      // Invalid token — remove from database
      db.prepare("DELETE FROM refresh_tokens WHERE token = ?").run(refreshToken);
      res.status(401).json({ error: "Invalid refresh token" });
      return;
    }

    const userId = stored.userId;

    // Rotate: invalidate the old refresh token and generate new ones
    db.prepare("DELETE FROM refresh_tokens WHERE token = ?").run(refreshToken);

    const tokens = generateTokens(userId);
    saveRefreshToken(userId, tokens.refreshToken);

    res.json(tokens);
  } catch (error) {
    console.error("[AUTH] Refresh error:", error);
    res.status(500).json({ error: "Token refresh failed" });
  }
});

// POST /api/auth/logout
authRouter.post("/logout", (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken: string };

  if (refreshToken) {
    db.prepare("DELETE FROM refresh_tokens WHERE token = ?").run(refreshToken);
  }

  res.json({ message: "Logged out successfully" });
});

// --- Helpers ---

function generateTokens(userId: string): {
  accessToken: string;
  refreshToken: string;
} {
  const accessToken = jwt.sign({ userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });

  // jwtid makes every refresh token unique, even two issued in the same second
  const refreshToken = jwt.sign({ userId, type: "refresh" }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions["expiresIn"],
    jwtid: randomUUID(),
  });

  return { accessToken, refreshToken };
}

function saveRefreshToken(userId: string, token: string): void {
  db.prepare(
    `INSERT INTO refresh_tokens (userId, token, expiresAt)
     VALUES (?, ?, datetime('now', '+7 days'))`
  ).run(userId, token);
}
