import { randomUUID } from "node:crypto";
import type { Task, TaskStatus } from "../models/task.js";

const tasks: Task[] = [];

export function createTask(title: string, description?: string): Task {
  const task: Task = {
    id: randomUUID(),
    title,
    description,
    status: "pending",
    createdAt: new Date(),
  };
  tasks.push(task);
  return task;
}

export function listTasks(): Task[] {
  return [...tasks];
}

export function findTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

export function updateTaskStatus(id: string, status: TaskStatus): Task | null {
  const task = tasks.find((t) => t.id === id);
  if (!task) return null;
  task.status = status;
  return task;
}

export function deleteTask(id: string): boolean {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}
