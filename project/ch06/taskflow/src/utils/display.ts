import chalk from "chalk";
import type { TaskStatus, TaskPriority } from "../models/task.js";

export function formatStatus(status: TaskStatus): string {
  switch (status) {
    case "pending":
      return chalk.yellow("[ ]");
    case "in-progress":
      return chalk.blue("[~]");
    case "done":
      return chalk.green("[x]");
  }
}

export function formatPriority(priority: TaskPriority): string {
  switch (priority) {
    case "low":
      return chalk.dim("low");
    case "medium":
      return chalk.white("medium");
    case "high":
      return chalk.red.bold("HIGH");
  }
}

export function formatTags(tags: string[]): string {
  if (tags.length === 0) return "";
  return chalk.magenta(tags.map((t) => `#${t}`).join(" "));
}

export function printHeader(text: string): void {
  console.log(chalk.blue.bold(`\n=== ${text} ===`));
}

export function printError(message: string): void {
  console.log(chalk.red(message));
}

export function printSuccess(message: string): void {
  console.log(chalk.green(message));
}

export function printInfo(message: string): void {
  console.log(chalk.cyan(message));
}
