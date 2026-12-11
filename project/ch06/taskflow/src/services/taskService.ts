import { randomUUID } from "node:crypto";
import type { Task, TaskStatus, TaskPriority } from "../models/task.js";
import { saveTasks, loadTasks } from "../storage/fileStorage.js";
import { getConfig } from "../config/appConfig.js";
import { TaskNotFoundError } from "../errors/taskErrors.js";
import {
  validateTaskTitle,
  validateTaskDate,
  validateTaskPriority,
  validateTag,
} from "./validation.js";

let tasks: Task[] = [];

export async function initTaskService(): Promise<void> {
  tasks = await loadTasks();
}

async function persist(): Promise<void> {
  await saveTasks(tasks);
}

export async function createTask(
  title: string,
  priority?: TaskPriority,
  description?: string,
  dueDate?: Date,
  tags: string[] = [],
): Promise<Task> {
  const config = getConfig();

  validateTaskTitle(title);
  if (priority) {
    validateTaskPriority(priority);
  }
  if (dueDate) {
    validateTaskDate(dueDate);
  }
  for (const tag of tags) {
    validateTag(tag);
  }

  const task: Task = {
    id: randomUUID(),
    title: title.trim(),
    description: description?.trim() || undefined,
    status: "pending",
    priority: priority || config.defaultPriority,
    tags: tags.map((t) => t.trim().toLowerCase()),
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

export function listTasksByTag(tag: string): Task[] {
  const lowerTag = tag.toLowerCase();
  return tasks.filter((task) => task.tags.some((t) => t.toLowerCase() === lowerTag));
}

export function getAllTags(): string[] {
  const tagSet = new Set<string>();
  for (const task of tasks) {
    for (const tag of task.tags) {
      tagSet.add(tag.toLowerCase());
    }
  }
  return Array.from(tagSet).sort();
}

export function findTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

export async function addTagToTask(id: string, tag: string): Promise<Task> {
  validateTag(tag);
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    throw new TaskNotFoundError(id);
  }
  const lowerTag = tag.trim().toLowerCase();
  if (!task.tags.includes(lowerTag)) {
    task.tags.push(lowerTag);
    await persist();
  }
  return task;
}

export async function removeTagFromTask(id: string, tag: string): Promise<Task> {
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    throw new TaskNotFoundError(id);
  }
  const lowerTag = tag.toLowerCase();
  task.tags = task.tags.filter((t) => t !== lowerTag);
  await persist();
  return task;
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task | null> {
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
      task.description?.toLowerCase().includes(lowerQuery) ||
      task.tags.some((tag) => tag.includes(lowerQuery)),
  );
}
