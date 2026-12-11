import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Task } from "../models/task.js";

const DATA_DIR = "data";
const TASKS_FILE = join(DATA_DIR, "tasks.json");

export async function saveTasks(tasks: Task[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const data = JSON.stringify(tasks, null, 2);
  await writeFile(TASKS_FILE, data, "utf-8");
}

export async function loadTasks(): Promise<Task[]> {
  try {
    const data = await readFile(TASKS_FILE, "utf-8");
    const parsed = JSON.parse(data) as Task[];
    return parsed.map((task) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    }));
  } catch {
    return [];
  }
}
