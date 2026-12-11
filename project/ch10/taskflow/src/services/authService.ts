import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { RegisterInput, LoginInput, UserPublic } from "../models/user.js";
import { createUser, findUserByEmail, toPublicUser } from "../repositories/userRepository.js";

const JWT_SECRET = process.env.JWT_SECRET || "taskflow-secret-dev";
const JWT_EXPIRATION = "24h";

export interface AuthResult {
  user: UserPublic;
  token: string;
}

export async function register(data: RegisterInput): Promise<AuthResult> {
  const existing = findUserByEmail(data.email);
  if (existing) {
    throw new Error("Email is already in use");
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = createUser(data.name, data.email, passwordHash);
  const token = generateToken(user.id);

  return { user, token };
}

export async function login(data: LoginInput): Promise<AuthResult> {
  const user = findUserByEmail(data.email);
  if (!user) {
    throw new Error("Invalid email or password");
  }

  const validPassword = await bcrypt.compare(data.password, user.passwordHash);
  if (!validPassword) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken(user.id);
  return { user: toPublicUser(user), token };
}

function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRATION });
}

export function verifyToken(token: string): { userId: string } {
  return jwt.verify(token, JWT_SECRET) as { userId: string };
}
