import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Task } from "../models/task.js";
import { getConfig } from "../config/appConfig.js";

function getTasksFilePath(): string {
  const config = getConfig();
  return join(config.dataDir, "tasks.json");
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  const config = getConfig();
  await mkdir(config.dataDir, { recursive: true });
  const data = JSON.stringify(tasks, null, 2);
  await writeFile(getTasksFilePath(), data, "utf-8");
}

export async function loadTasks(): Promise<Task[]> {
  try {
    const data = await readFile(getTasksFilePath(), "utf-8");
    const parsed = JSON.parse(data) as Task[];
    return parsed.map((task) => ({
      ...task,
      tags: task.tags || [],
      createdAt: new Date(task.createdAt),
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    }));
  } catch {
    return [];
  }
}
