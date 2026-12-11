#!/usr/bin/env node

import { parseArgs } from "node:util";
import { TaskFlowOrchestrator } from "./orchestrator.js";
import { getConfig } from "./utils/config.js";

const COMMANDS = {
  report: "Generate a weekly progress report",
  categorize: "Auto-categorize tasks without labels",
  overdue: "Check overdue tasks and generate alerts",
  help: "Show this help message",
} as const;

function printHelp(): void {
  console.log("\nTaskFlow Agent — AI DevOps Assistant\n");
  console.log("Usage: npm run agent -- <command> [options]\n");
  console.log("Commands:");

  for (const [cmd, desc] of Object.entries(COMMANDS)) {
    console.log(`  ${cmd.padEnd(15)} ${desc}`);
  }

  console.log("\nOptions:");
  console.log("  --period <week|month>   Report period (default: week)");
  console.log("  --output <file>         Save the result to a file");
  console.log("  --api-url <url>         API URL (default: http://localhost:3000)");
  console.log("  --token <jwt>           Authentication token");
  console.log("");
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      period: { type: "string", default: "week" },
      output: { type: "string" },
      "api-url": { type: "string" },
      token: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  });

  const command = positionals[0];

  if (values.help || !command || command === "help") {
    printHelp();
    process.exit(0);
  }

  if (!(command in COMMANDS)) {
    console.error(`Unknown command: ${command}`);
    printHelp();
    process.exit(1);
  }

  const config = getConfig({
    apiUrl: values["api-url"],
    token: values.token,
  });

  const orchestrator = new TaskFlowOrchestrator(config);

  try {
    let result: string;

    switch (command) {
      case "report": {
        const period = (values.period ?? "week") as "week" | "month";
        console.log(`Generating ${period === "week" ? "weekly" : "monthly"} report...\n`);
        result = await orchestrator.generateReport({ period });
        break;
      }

      case "categorize": {
        console.log("Auto-categorizing tasks...\n");
        result = await orchestrator.categorizeTasks();
        break;
      }

      case "overdue": {
        console.log("Checking overdue tasks...\n");
        result = await orchestrator.checkOverdue();
        break;
      }

      default:
        printHelp();
        process.exit(1);
    }

    console.log(result);

    // Save to a file if requested
    if (values.output) {
      const { writeFileSync } = await import("node:fs");
      writeFileSync(values.output, result, "utf-8");
      console.log(`\nResult saved to: ${values.output}`);
    }
  } catch (error) {
    console.error("Error running the agent:", error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();
