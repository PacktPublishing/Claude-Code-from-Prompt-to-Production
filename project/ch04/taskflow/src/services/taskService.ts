import { randomUUID } from "node:crypto";
import type { Task, TaskStatus, TaskPriority } from "../models/task.js";
import { saveTasks, loadTasks } from "../storage/fileStorage.js";

let tasks: Task[] = [];

export async function initTaskService(): Promise<void> {
  tasks = await loadTasks();
}

async function persist(): Promise<void> {
  await saveTasks(tasks);
}

export async function createTask(
  title: string,
  priority: TaskPriority = "medium",
  description?: string,
  dueDate?: Date
): Promise<Task> {
  const task: Task = {
    id: randomUUID(),
    title,
    description,
    status: "pending",
    priority,
    dueDate,
    createdAt: new Date(),
  };
  tasks.push(task);
  await persist();
  return task;
}

export function listTasks(): Task[] {
  return [...tasks];
}

export function listTasksByStatus(status: TaskStatus): Task[] {
  return tasks.filter((task) => task.status === status);
}

export function findTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

export async function updateTaskStatus(
  id: string,
  status: TaskStatus
): Promise<Task | null> {
  const task = tasks.find((t) => t.id === id);
  if (!task) return null;
  task.status = status;
  await persist();
  return task;
}

export async function deleteTask(id: string): Promise<boolean> {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  await persist();
  return true;
}

export function countTasksByStatus(): Record<TaskStatus, number> {
  return {
    pending: tasks.filter((t) => t.status === "pending").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };
}

export function searchTasks(query: string): Task[] {
  const lowerQuery = query.toLowerCase();
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(lowerQuery) ||
      task.description?.toLowerCase().includes(lowerQuery)
  );
}
