import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as userRepo from "../repositories/userRepository.js";
import { toSafeUser } from "../models/user.js";
import type { SafeUser } from "../models/user.js";
import { AppError } from "../api/middleware/errorHandler.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const JWT_EXPIRES_IN = "24h";
const SALT_ROUNDS = 12;

export interface AuthResult {
  user: SafeUser;
  token: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

export async function register(
  email: string,
  password: string,
  name: string
): Promise<AuthResult> {
  const existing = userRepo.findByEmail(email);
  if (existing) {
    throw new AppError(409, "Email is already in use");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = userRepo.create(email, name, passwordHash);

  const token = generateToken(user.id, user.email);

  return {
    user: toSafeUser(user),
    token,
  };
}

export async function login(
  email: string,
  password: string
): Promise<AuthResult> {
  const user = userRepo.findByEmail(email);
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = generateToken(user.id, user.email);

  return {
    user: toSafeUser(user),
    token,
  };
}

function generateToken(userId: string, email: string): string {
  const payload: JwtPayload = { userId, email };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}
