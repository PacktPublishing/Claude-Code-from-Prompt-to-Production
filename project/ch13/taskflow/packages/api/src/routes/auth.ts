import { Router } from "express";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { getDatabase } from "../config/database.js";
import { generateToken } from "../middleware/auth.js";
import type { LoginRequest, RegisterRequest } from "@taskflow/shared";

export const authRouter = Router();

const SALT_ROUNDS = 12;

authRouter.post("/register", async (req, res) => {
  const { email, password, name } = req.body as RegisterRequest;

  if (!email || !password || !name) {
    res.status(400).json({ error: "Email, password, and name are required" });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }

  const db = getDatabase();
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email);

  if (existing) {
    res.status(409).json({ error: "Email is already in use" });
    return;
  }

  const id = randomUUID();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const createdAt = new Date().toISOString();

  db.prepare(
    "INSERT INTO users (id, email, name, passwordHash, createdAt) VALUES (?, ?, ?, ?, ?)"
  ).run(id, email, name, passwordHash, createdAt);

  const token = generateToken({ userId: id, email });
  res.status(201).json({
    token,
    user: { id, email, name, createdAt },
  });
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body as LoginRequest;

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const db = getDatabase();
  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as { id: string; email: string; name: string; passwordHash: string; createdAt: string } | undefined;

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = generateToken({ userId: user.id, email: user.email });
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    },
  });
});
