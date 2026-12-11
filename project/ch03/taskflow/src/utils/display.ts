import chalk from "chalk";
import type { TaskStatus } from "../models/task.js";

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
