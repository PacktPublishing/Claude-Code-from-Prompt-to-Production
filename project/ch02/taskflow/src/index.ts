import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import {
  createTask,
  listTasks,
  updateTaskStatus,
  deleteTask,
} from "./services/taskService.js";
import type { TaskStatus } from "./models/task.js";

const rl = readline.createInterface({ input, output });

function showMenu(): void {
  console.log("\n=== TaskFlow v0.1.0 ===");
  console.log("1. Create task");
  console.log("2. List tasks");
  console.log("3. Update status");
  console.log("4. Remove task");
  console.log("5. Exit");
}

function formatStatus(status: TaskStatus): string {
  const icons: Record<TaskStatus, string> = {
    pending: "[ ]",
    "in-progress": "[~]",
    done: "[x]",
  };
  return icons[status];
}

async function handleCreate(): Promise<void> {
  const title = await rl.question("Title: ");
  if (!title.trim()) {
    console.log("Title cannot be empty.");
    return;
  }
  const description = await rl.question("Description (optional): ");
  const task = createTask(title.trim(), description.trim() || undefined);
  console.log(`Task created: ${task.id.slice(0, 8)} - ${task.title}`);
}

async function handleList(): Promise<void> {
  const tasks = listTasks();
  if (tasks.length === 0) {
    console.log("No tasks found.");
    return;
  }
  console.log("\n--- Tasks ---");
  for (const task of tasks) {
    console.log(
      `${formatStatus(task.status)} ${task.title} (${task.id.slice(0, 8)})`
    );
    if (task.description) {
      console.log(`    ${task.description}`);
    }
  }
}

async function handleUpdateStatus(): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = listTasks();
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    console.log("Task not found.");
    return;
  }
  console.log("Available statuses: pending, in-progress, done");
  const status = (await rl.question("New status: ")).trim() as TaskStatus;
  if (!["pending", "in-progress", "done"].includes(status)) {
    console.log("Invalid status.");
    return;
  }
  updateTaskStatus(task.id, status);
  console.log(`Status updated to: ${status}`);
}

async function handleDelete(): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = listTasks();
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    console.log("Task not found.");
    return;
  }
  const confirm = await rl.question(
    `Remove "${task.title}"? (y/n): `
  );
  if (confirm.toLowerCase() === "y") {
    deleteTask(task.id);
    console.log("Task removed.");
  }
}

async function main(): Promise<void> {
  console.log("Welcome to TaskFlow!");

  let running = true;
  while (running) {
    showMenu();
    const choice = await rl.question("\nChoose an option: ");

    switch (choice.trim()) {
      case "1":
        await handleCreate();
        break;
      case "2":
        await handleList();
        break;
      case "3":
        await handleUpdateStatus();
        break;
      case "4":
        await handleDelete();
        break;
      case "5":
        running = false;
        console.log("Goodbye!");
        break;
      default:
        console.log("Invalid option.");
    }
  }

  rl.close();
}

main();
