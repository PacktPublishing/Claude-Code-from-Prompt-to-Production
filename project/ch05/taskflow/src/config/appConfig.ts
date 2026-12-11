import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import type { TaskPriority } from "../models/task.js";

export interface AppConfig {
  dataDir: string;
  defaultPriority: TaskPriority;
  maxTitleLength: number;
  dateFormat: string;
  showCompletedTasks: boolean;
}

const CONFIG_DIR = join(homedir(), ".taskflow");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

const DEFAULT_CONFIG: AppConfig = {
  dataDir: "data",
  defaultPriority: "medium",
  maxTitleLength: 100,
  dateFormat: "YYYY-MM-DD",
  showCompletedTasks: true,
};

let currentConfig: AppConfig = { ...DEFAULT_CONFIG };

export async function loadConfig(): Promise<AppConfig> {
  try {
    const data = await readFile(CONFIG_FILE, "utf-8");
    const userConfig = JSON.parse(data) as Partial<AppConfig>;
    currentConfig = { ...DEFAULT_CONFIG, ...userConfig };
  } catch {
    currentConfig = { ...DEFAULT_CONFIG };
  }
  return currentConfig;
}

export function getConfig(): AppConfig {
  return currentConfig;
}

export async function saveDefaultConfig(): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(
    CONFIG_FILE,
    JSON.stringify(DEFAULT_CONFIG, null, 2),
    "utf-8"
  );
}
