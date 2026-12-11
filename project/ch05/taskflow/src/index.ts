import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { initTaskService } from "./services/taskService.js";
import { loadConfig } from "./config/appConfig.js";
import { runCli } from "./cli/commands.js";

async function main(): Promise<void> {
  await loadConfig();
  await initTaskService();

  const rl = readline.createInterface({ input, output });
  await runCli(rl);
  rl.close();
}

main();
