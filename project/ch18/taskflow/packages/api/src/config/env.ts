interface EnvConfig {
  nodeEnv: "development" | "staging" | "production";
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtRefreshSecret: string;
  jwtExpiresIn: string;
  jwtRefreshExpiresIn: string;
  corsOrigin: string;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  logLevel: "debug" | "info" | "warn" | "error";
}

function getEnvOrDefault(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value ?? "";
}

export const env: EnvConfig = {
  nodeEnv: (process.env.NODE_ENV as EnvConfig["nodeEnv"]) ?? "development",
  port: parseInt(getEnvOrDefault("API_PORT", "3000"), 10),
  databaseUrl: getEnvOrDefault("DATABASE_URL", "sqlite://./data/taskflow.db"),
  jwtSecret: getRequiredEnv("JWT_SECRET") || "dev-secret-change-in-production",
  jwtRefreshSecret: getRequiredEnv("JWT_REFRESH_SECRET") || "dev-refresh-secret-change-in-production",
  jwtExpiresIn: getEnvOrDefault("JWT_EXPIRES_IN", "15m"),
  jwtRefreshExpiresIn: getEnvOrDefault("JWT_REFRESH_EXPIRES_IN", "7d"),
  corsOrigin: getEnvOrDefault("CORS_ORIGIN", "http://localhost:5173"),
  rateLimitWindowMs: parseInt(getEnvOrDefault("RATE_LIMIT_WINDOW_MS", "60000"), 10),
  rateLimitMaxRequests: parseInt(getEnvOrDefault("RATE_LIMIT_MAX_REQUESTS", "100"), 10),
  logLevel: (getEnvOrDefault("LOG_LEVEL", "info") as EnvConfig["logLevel"]),
};

export function validateEnv(): void {
  if (env.nodeEnv === "production") {
    const required = ["JWT_SECRET", "JWT_REFRESH_SECRET", "DATABASE_URL"];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      throw new Error(
        `Missing required env vars in production: ${missing.join(", ")}`
      );
    }
    if (env.jwtSecret.includes("dev-") || env.jwtSecret.includes("change")) {
      throw new Error("JWT_SECRET must be changed from default in production");
    }
  }
}
