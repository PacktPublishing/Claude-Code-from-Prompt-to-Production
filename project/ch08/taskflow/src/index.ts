import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { initDatabase, closeDatabase } from "./db/database.js";
import * as taskRepo from "./repositories/taskRepository.js";
import * as authService from "./services/authService.js";
import type { TaskStatus, TaskPriority } from "./models/task.js";
import {
  formatStatus,
  formatPriority,
  printHeader,
  printError,
  printSuccess,
  printInfo,
} from "./utils/display.js";

const rl = readline.createInterface({ input, output });

let currentUserId: string | null = null;

function showAuthMenu(): void {
  printHeader("TaskFlow v0.7.0");
  console.log("1. Register");
  console.log("2. Login");
  console.log("3. Exit");
}

function showTaskMenu(): void {
  printHeader("TaskFlow v0.7.0");
  console.log("1. Create task");
  console.log("2. List tasks");
  console.log("3. Filter by status");
  console.log("4. Update status");
  console.log("5. Remove task");
  console.log("6. Search tasks");
  console.log("7. Summary");
  console.log("8. Logout");
  console.log("9. Exit");
}

async function handleRegister(): Promise<void> {
  const name = await rl.question("Name: ");
  if (!name.trim()) {
    printError("Name cannot be empty.");
    return;
  }
  const email = await rl.question("Email: ");
  if (!email.trim()) {
    printError("Email cannot be empty.");
    return;
  }
  const password = await rl.question("Password (min. 8 characters): ");
  if (password.length < 8) {
    printError("Password must be at least 8 characters.");
    return;
  }

  try {
    const result = await authService.register(
      email.trim(),
      password,
      name.trim()
    );
    currentUserId = result.user.id;
    printSuccess(`Account created! Welcome, ${result.user.name}.`);
  } catch (err) {
    if (err instanceof Error) {
      printError(err.message);
    }
  }
}

async function handleLogin(): Promise<void> {
  const email = await rl.question("Email: ");
  const password = await rl.question("Password: ");

  try {
    const result = await authService.login(email.trim(), password);
    currentUserId = result.user.id;
    printSuccess(`Welcome back, ${result.user.name}!`);
  } catch (err) {
    if (err instanceof Error) {
      printError(err.message);
    }
  }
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

  const dueDateStr = await rl.question(
    "Due date (YYYY-MM-DD, optional): "
  );
  const dueDate = dueDateStr.trim()
    ? new Date(dueDateStr.trim()).toISOString()
    : undefined;

  const task = taskRepo.create({
    title: title.trim(),
    description: description.trim() || undefined,
    priority,
    dueDate,
    userId: currentUserId!,
  });
  printSuccess(`Task created: ${task.id.slice(0, 8)} - ${task.title}`);
}

async function handleList(): Promise<void> {
  const tasks = taskRepo.findAllByUser(currentUserId!);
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
  const tasks = taskRepo.findByStatusAndUser(status, currentUserId!);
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
  const tasks = taskRepo.findAllByUser(currentUserId!);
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
  taskRepo.update(task.id, currentUserId!, { status });
  printSuccess(`Status updated to: ${status}`);
}

async function handleDelete(): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = taskRepo.findAllByUser(currentUserId!);
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    printError("Task not found.");
    return;
  }
  const confirm = await rl.question(`Remover "${task.title}"? (y/n): `);
  if (confirm.toLowerCase() === "y") {
    taskRepo.remove(task.id, currentUserId!);
    printSuccess("Task removed.");
  }
}

async function handleSearch(): Promise<void> {
  const query = await rl.question("Search: ");
  if (!query.trim()) {
    printError("Search term cannot be empty.");
    return;
  }
  const tasks = taskRepo.searchByUser(query.trim(), currentUserId!);
  if (tasks.length === 0) {
    printInfo("No tasks found.");
    return;
  }
  printHeader(`Results for "${query.trim()}"`);
  for (const task of tasks) {
    console.log(
      `${formatStatus(task.status)} ${task.title} (${task.id.slice(0, 8)})`
    );
  }
}

function handleSummary(): void {
  const counts = taskRepo.countByStatusForUser(currentUserId!);
  printHeader("Summary");
  console.log(`  Pending:      ${counts["pending"]}`);
  console.log(`  In progress:  ${counts["in-progress"]}`);
  console.log(`  Done:         ${counts["done"]}`);
  console.log(
    `  Total:        ${counts["pending"] + counts["in-progress"] + counts["done"]}`
  );
}

async function authLoop(): Promise<boolean> {
  showAuthMenu();
  const choice = await rl.question("\nChoose an option: ");

  switch (choice.trim()) {
    case "1":
      await handleRegister();
      break;
    case "2":
      await handleLogin();
      break;
    case "3":
      return false;
    default:
      printError("Invalid option.");
  }

  return true;
}

async function taskLoop(): Promise<boolean> {
  showTaskMenu();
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
      await handleSearch();
      break;
    case "7":
      handleSummary();
      break;
    case "8":
      currentUserId = null;
      printInfo("Logged out.");
      break;
    case "9":
      return false;
    default:
      printError("Invalid option.");
  }

  return true;
}

async function main(): Promise<void> {
  initDatabase();
  console.log("Welcome to TaskFlow!");

  let running = true;
  while (running) {
    if (!currentUserId) {
      running = await authLoop();
    } else {
      running = await taskLoop();
    }
  }

  closeDatabase();
  printSuccess("Goodbye!");
  rl.close();
}

main();
