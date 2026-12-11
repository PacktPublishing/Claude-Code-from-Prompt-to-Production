import { randomUUID } from "node:crypto";
import { getDatabase } from "../db/database.js";
import type { User } from "../models/user.js";

interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.password_hash,
    createdAt: new Date(row.created_at),
  };
}

export function create(email: string, name: string, passwordHash: string): User {
  const db = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, email, name, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, email, name, passwordHash, now);

  return findById(id)!;
}

export function findByEmail(email: string): User | undefined {
  const db = getDatabase();
  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;
  return row ? rowToUser(row) : undefined;
}

export function findById(id: string): User | undefined {
  const db = getDatabase();
  const row = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(id) as UserRow | undefined;
  return row ? rowToUser(row) : undefined;
}
