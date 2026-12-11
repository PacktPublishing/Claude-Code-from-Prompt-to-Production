import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import {
  initTaskService,
  createTask,
  listTasks,
  listTasksByStatus,
  updateTaskStatus,
  deleteTask,
  countTasksByStatus,
} from "./services/taskService.js";
import type { TaskStatus, TaskPriority } from "./models/task.js";
import {
  formatStatus,
  printHeader,
  printError,
  printSuccess,
  printInfo,
} from "./utils/display.js";

const rl = readline.createInterface({ input, output });

function showMenu(): void {
  printHeader("TaskFlow v0.3.0");
  console.log("1. Create task");
  console.log("2. List tasks");
  console.log("3. Filter by status");
  console.log("4. Update status");
  console.log("5. Remove task");
  console.log("6. Summary");
  console.log("7. Exit");
}

function formatPriority(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    low: "low",
    medium: "medium",
    high: "HIGH",
  };
  return labels[priority];
}

async function handleCreate(): Promise<void> {
  const title = await rl.question("Title: ");
  if (!title.trim()) {
    printError("Title cannot be empty.");
    return;
  }
  const description = await rl.question("Description (optional): ");
  console.log("Priority: 1.low  2.medium  3.high");
  const prioChoice = await rl.question("Choose (default: 2): ");
  const prioMap: Record<string, TaskPriority> = {
    "1": "low",
    "2": "medium",
    "3": "high",
  };
  const priority = prioMap[prioChoice.trim()] || "medium";

  const dueDateStr = await rl.question("Due date (YYYY-MM-DD, optional): ");
  const dueDate = dueDateStr.trim() ? new Date(dueDateStr.trim()) : undefined;

  const task = await createTask(
    title.trim(),
    priority,
    description.trim() || undefined,
    dueDate
  );
  printSuccess(`Task created: ${task.id.slice(0, 8)} - ${task.title}`);
}

async function handleList(): Promise<void> {
  const tasks = listTasks();
  if (tasks.length === 0) {
    printInfo("No tasks found.");
    return;
  }
  printHeader("Tasks");
  for (const task of tasks) {
    const due = task.dueDate
      ? ` | due: ${task.dueDate.toISOString().split("T")[0]}`
      : "";
    console.log(
      `${formatStatus(task.status)} ${task.title} [${formatPriority(task.priority)}] (${task.id.slice(0, 8)})${due}`
    );
    if (task.description) {
      console.log(`    ${task.description}`);
    }
  }
}

async function handleFilterByStatus(): Promise<void> {
  console.log("Filter by: 1.pending  2.in-progress  3.done");
  const choice = await rl.question("Choose: ");
  const statusMap: Record<string, TaskStatus> = {
    "1": "pending",
    "2": "in-progress",
    "3": "done",
  };
  const status = statusMap[choice.trim()];
  if (!status) {
    printError("Invalid option.");
    return;
  }
  const tasks = listTasksByStatus(status);
  if (tasks.length === 0) {
    printInfo(`No tasks with status "${status}".`);
    return;
  }
  printHeader(`Tasks — ${status}`);
  for (const task of tasks) {
    console.log(
      `${formatStatus(task.status)} ${task.title} (${task.id.slice(0, 8)})`
    );
  }
}

async function handleUpdateStatus(): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = listTasks();
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    printError("Task not found.");
    return;
  }
  console.log("Status: 1.pending  2.in-progress  3.done");
  const choice = await rl.question("New status: ");
  const statusMap: Record<string, TaskStatus> = {
    "1": "pending",
    "2": "in-progress",
    "3": "done",
  };
  const status = statusMap[choice.trim()];
  if (!status) {
    printError("Invalid option.");
    return;
  }
  await updateTaskStatus(task.id, status);
  printSuccess(`Status updated to: ${status}`);
}

async function handleDelete(): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = listTasks();
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    printError("Task not found.");
    return;
  }
  const confirm = await rl.question(`Remove "${task.title}"? (y/n): `);
  if (confirm.toLowerCase() === "y") {
    await deleteTask(task.id);
    printSuccess("Task removed.");
  }
}

function handleSummary(): void {
  const counts = countTasksByStatus();
  printHeader("Summary");
  console.log(`  Pending:      ${counts["pending"]}`);
  console.log(`  In progress:  ${counts["in-progress"]}`);
  console.log(`  Done:         ${counts["done"]}`);
  console.log(`  Total:        ${counts["pending"] + counts["in-progress"] + counts["done"]}`);
}

async function main(): Promise<void> {
  await initTaskService();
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
        await handleFilterByStatus();
        break;
      case "4":
        await handleUpdateStatus();
        break;
      case "5":
        await handleDelete();
        break;
      case "6":
        handleSummary();
        break;
      case "7":
        running = false;
        printSuccess("Goodbye!");
        break;
      default:
        printError("Invalid option.");
    }
  }

  rl.close();
}

main();
