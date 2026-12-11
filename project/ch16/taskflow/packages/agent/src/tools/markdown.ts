import type { TaskStats, OverdueTask } from "./taskApi.js";

export function generateAsciiBar(value: number, maxValue: number, width: number = 12): string {
  const filled = Math.round((value / maxValue) * width);
  const empty = width - filled;
  return "█".repeat(filled) + "░".repeat(empty);
}

export function formatStatsSection(stats: TaskStats): string {
  const lines: string[] = [
    "## Summary",
    "",
    `- **Total tasks:** ${stats.total}`,
    `- **Pending:** ${stats.pending}`,
    `- **In progress:** ${stats.inProgress}`,
    `- **Done:** ${stats.done}`,
    `- **Overdue:** ${stats.overdue}`,
    "",
  ];

  // Distribution by priority
  const maxPriority = Math.max(
    stats.byPriority.high,
    stats.byPriority.medium,
    stats.byPriority.low,
    1
  );

  lines.push("## Distribution by Priority");
  lines.push("");
  lines.push(`high     ${generateAsciiBar(stats.byPriority.high, maxPriority)} ${stats.byPriority.high}`);
  lines.push(`medium   ${generateAsciiBar(stats.byPriority.medium, maxPriority)} ${stats.byPriority.medium}`);
  lines.push(`low      ${generateAsciiBar(stats.byPriority.low, maxPriority)} ${stats.byPriority.low}`);
  lines.push("");

  // Distribution by label
  const labelEntries = Object.entries(stats.byLabel).sort((a, b) => b[1] - a[1]);
  if (labelEntries.length > 0) {
    const maxLabel = labelEntries[0][1];
    lines.push("## Distribution by Label");
    lines.push("");
    for (const [label, count] of labelEntries) {
      const paddedLabel = label.padEnd(12);
      lines.push(`${paddedLabel} ${generateAsciiBar(count, maxLabel)} ${count}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function formatOverdueSection(overdueTasks: OverdueTask[]): string {
  if (overdueTasks.length === 0) {
    return "## Overdue Tasks\n\nNo overdue tasks. Excellent!\n";
  }

  const lines: string[] = [
    `## Overdue Tasks (${overdueTasks.length})`,
    "",
    "| Task | Priority | Deadline | Overdue |",
    "|------|----------|----------|---------|",
  ];

  for (const task of overdueTasks) {
    const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-US") : "-";
    const overdueBy = task.daysOverdue === 1 ? "1 day" : `${task.daysOverdue} days`;
    lines.push(`| ${task.title} | ${task.priority} | ${dueDate} | ${overdueBy} |`);
  }

  lines.push("");
  return lines.join("\n");
}

export function formatReportHeader(period: "week" | "month"): string {
  const now = new Date();
  const periodLabel = period === "week" ? "Weekly" : "Monthly";

  const endDate = now.toLocaleDateString("en-US");

  const startDate = new Date(now);
  if (period === "week") {
    startDate.setDate(startDate.getDate() - 7);
  } else {
    startDate.setMonth(startDate.getMonth() - 1);
  }

  return [
    `# ${periodLabel} Report — TaskFlow`,
    "",
    `**Period:** ${startDate.toLocaleDateString("en-US")} to ${endDate}`,
    `**Generated at:** ${now.toLocaleString("en-US")}`,
    "",
    "---",
    "",
  ].join("\n");
}

export function formatCategorizationResult(
  results: Array<{ taskId: string; title: string; suggestedLabels: string[] }>
): string {
  if (results.length === 0) {
    return "No tasks to categorize.\n";
  }

  const lines: string[] = [
    "# Task Auto-Categorization",
    "",
    `${results.length} task(s) categorized:`,
    "",
    "| ID | Task | Suggested Labels |",
    "|----|------|------------------|",
  ];

  for (const result of results) {
    const labels = result.suggestedLabels.join(", ");
    lines.push(`| ${result.taskId} | ${result.title} | ${labels} |`);
  }

  lines.push("");
  return lines.join("\n");
}
