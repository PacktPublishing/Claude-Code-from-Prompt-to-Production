import type { Interface } from "node:readline/promises";
import {
  createTask,
  listTasks,
  listTasksByStatus,
  listTasksByTag,
  updateTaskStatus,
  addTagToTask,
  deleteTask,
  countTasksByStatus,
  getAllTags,
  searchTasks,
} from "../services/taskService.js";
import { getConfig } from "../config/appConfig.js";
import { ValidationError } from "../errors/taskErrors.js";
import type { TaskStatus, TaskPriority } from "../models/task.js";
import {
  formatStatus,
  formatPriority,
  formatTags,
  printHeader,
  printError,
  printSuccess,
  printInfo,
} from "../utils/display.js";

function showMenu(): void {
  printHeader("TaskFlow v0.5.0");
  console.log("1. Create task");
  console.log("2. List tasks");
  console.log("3. Filter by status");
  console.log("4. Filter by tag");
  console.log("5. Search tasks");
  console.log("6. Update status");
  console.log("7. Add tag");
  console.log("8. Remove task");
  console.log("9. Summary");
  console.log("0. Exit");
}

async function handleCreate(rl: Interface): Promise<void> {
  const config = getConfig();
  const title = await rl.question("Title: ");
  if (!title.trim()) {
    printError("Title cannot be empty.");
    return;
  }
  if (title.trim().length > config.maxTitleLength) {
    printError(`Title too long (max: ${config.maxTitleLength} characters).`);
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
  const priority = prioMap[prioChoice.trim()] || config.defaultPriority;

  const dueDateStr = await rl.question("Due date (YYYY-MM-DD, optional): ");
  const dueDate = dueDateStr.trim() ? new Date(dueDateStr.trim()) : undefined;

  const tagsStr = await rl.question("Tags (comma-separated, optional): ");
  const tags = tagsStr.trim()
    ? tagsStr
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    : [];

  try {
    const task = await createTask(
      title.trim(),
      priority,
      description.trim() || undefined,
      dueDate,
      tags,
    );
    printSuccess(`Task created: ${task.id.slice(0, 8)} - ${task.title}`);
  } catch (error) {
    if (error instanceof ValidationError) {
      printError(`Validation error: ${error.message}`);
    } else {
      throw error;
    }
  }
}

async function handleList(): Promise<void> {
  const tasks = listTasks();
  if (tasks.length === 0) {
    printInfo("No tasks found.");
    return;
  }
  printHeader("Tasks");
  for (const task of tasks) {
    const due = task.dueDate ? ` | due: ${task.dueDate.toISOString().split("T")[0]}` : "";
    const tags = formatTags(task.tags);
    const tagStr = tags ? ` ${tags}` : "";
    console.log(
      `${formatStatus(task.status)} ${task.title} [${formatPriority(task.priority)}] (${task.id.slice(0, 8)})${due}${tagStr}`,
    );
    if (task.description) {
      console.log(`    ${task.description}`);
    }
  }
}

async function handleFilterByStatus(rl: Interface): Promise<void> {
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
    console.log(`${formatStatus(task.status)} ${task.title} (${task.id.slice(0, 8)})`);
  }
}

async function handleFilterByTag(rl: Interface): Promise<void> {
  const allTags = getAllTags();
  if (allTags.length === 0) {
    printInfo("No tags registered.");
    return;
  }
  printInfo(`Existing tags: ${allTags.map((t) => `#${t}`).join(", ")}`);
  const tag = await rl.question("Tag to filter by: ");
  if (!tag.trim()) {
    printError("Tag cannot be empty.");
    return;
  }
  const tasks = listTasksByTag(tag.trim());
  if (tasks.length === 0) {
    printInfo(`No tasks with tag "#${tag.trim()}".`);
    return;
  }
  printHeader(`Tasks — #${tag.trim()}`);
  for (const task of tasks) {
    console.log(
      `${formatStatus(task.status)} ${task.title} ${formatTags(task.tags)} (${task.id.slice(0, 8)})`,
    );
  }
}

async function handleSearch(rl: Interface): Promise<void> {
  const query = await rl.question("Search: ");
  if (!query.trim()) {
    printError("Search term cannot be empty.");
    return;
  }
  const tasks = searchTasks(query.trim());
  if (tasks.length === 0) {
    printInfo(`No tasks found for "${query.trim()}".`);
    return;
  }
  printHeader(`Results — "${query.trim()}"`);
  for (const task of tasks) {
    console.log(
      `${formatStatus(task.status)} ${task.title} [${formatPriority(task.priority)}] (${task.id.slice(0, 8)})`,
    );
  }
}

async function handleUpdateStatus(rl: Interface): Promise<void> {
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

async function handleAddTag(rl: Interface): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = listTasks();
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    printError("Task not found.");
    return;
  }
  const tag = await rl.question("Tag to add: ");
  if (!tag.trim()) {
    printError("Tag cannot be empty.");
    return;
  }
  try {
    await addTagToTask(task.id, tag.trim());
    printSuccess(`Tag "#${tag.trim().toLowerCase()}" added.`);
  } catch (error) {
    if (error instanceof ValidationError) {
      printError(`Validation error: ${error.message}`);
    } else {
      throw error;
    }
  }
}

async function handleDelete(rl: Interface): Promise<void> {
  const id = await rl.question("Task ID (first characters): ");
  const tasks = listTasks();
  const task = tasks.find((t) => t.id.startsWith(id.trim()));
  if (!task) {
    printError("Task not found.");
    return;
  }
  const confirm = await rl.question(`Remove "${task.title}"? (y/n): `);
  if (confirm.trim().toLowerCase() === "y") {
    await deleteTask(task.id);
    printSuccess("Task removed.");
  }
}

function handleSummary(): void {
  const counts = countTasksByStatus();
  const allTags = getAllTags();
  printHeader("Summary");
  console.log(`  Pending:      ${counts["pending"]}`);
  console.log(`  In progress:  ${counts["in-progress"]}`);
  console.log(`  Done:         ${counts["done"]}`);
  console.log(`  Total:        ${counts["pending"] + counts["in-progress"] + counts["done"]}`);
  if (allTags.length > 0) {
    console.log(`  Tags:         ${allTags.map((t) => `#${t}`).join(", ")}`);
  }
}

export async function runCli(rl: Interface): Promise<void> {
  console.log("Welcome to TaskFlow!");

  let running = true;
  while (running) {
    showMenu();
    const choice = await rl.question("\nChoose an option: ");

    switch (choice.trim()) {
      case "1":
        await handleCreate(rl);
        break;
      case "2":
        await handleList();
        break;
      case "3":
        await handleFilterByStatus(rl);
        break;
      case "4":
        await handleFilterByTag(rl);
        break;
      case "5":
        await handleSearch(rl);
        break;
      case "6":
        await handleUpdateStatus(rl);
        break;
      case "7":
        await handleAddTag(rl);
        break;
      case "8":
        await handleDelete(rl);
        break;
      case "9":
        handleSummary();
        break;
      case "0":
        running = false;
        printSuccess("Goodbye!");
        break;
      default:
        printError("Invalid option.");
    }
  }
}
