// src/services/notificationService.ts
import type { Task } from "../models/task.js";

export type NotificationType =
  | "task_created"
  | "task_updated"
  | "task_deleted"
  | "task_completed";

export interface Notification {
  id: string;
  type: NotificationType;
  taskId: string;
  taskTitle: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

const notifications: Notification[] = [];

export function notify(
  type: NotificationType,
  task: Task,
  message?: string
): Notification {
  const defaultMessages: Record<NotificationType, string> = {
    task_created: `Task "${task.title}" was created`,
    task_updated: `Task "${task.title}" was updated`,
    task_deleted: `Task "${task.title}" was removed`,
    task_completed: `Task "${task.title}" was completed!`,
  };

  const notification: Notification = {
    id: crypto.randomUUID(),
    type,
    taskId: task.id,
    taskTitle: task.title,
    message: message ?? defaultMessages[type],
    timestamp: new Date(),
    read: false,
  };

  notifications.push(notification);
  console.log(`[NOTIFY] ${notification.message}`);
  return notification;
}

export function getNotifications(filters?: {
  type?: NotificationType;
  unreadOnly?: boolean;
  since?: Date;
}): Notification[] {
  let result = [...notifications];

  if (filters?.type) {
    result = result.filter((n) => n.type === filters.type);
  }
  if (filters?.unreadOnly) {
    result = result.filter((n) => !n.read);
  }
  const since = filters?.since;
  if (since) {
    result = result.filter((n) => n.timestamp >= since);
  }

  return result.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function markAsRead(id: string): boolean {
  const notification = notifications.find((n) => n.id === id);
  if (!notification) return false;
  notification.read = true;
  return true;
}

export function clearNotifications(): void {
  notifications.length = 0;
}
