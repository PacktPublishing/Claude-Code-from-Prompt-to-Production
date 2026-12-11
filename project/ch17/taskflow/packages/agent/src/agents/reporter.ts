import type { ResearchResult } from "./researcher.js";
import {
  formatReportHeader,
  formatStatsSection,
  formatOverdueSection,
} from "../tools/markdown.js";
import { claude } from "../utils/claude.js";
import { withRetry } from "../utils/retry.js";
import type { AgentConfig } from "../utils/config.js";

/**
 * Reporter subagent
 *
 * Turns collected data into well-written reports.
 * Uses Claude Sonnet for higher writing quality.
 */
export class ReporterAgent {
  private model: string;

  constructor(config: AgentConfig) {
    this.model = config.models.reporter;
  }

  async generateReport(
    data: ResearchResult,
    period: "week" | "month"
  ): Promise<string> {
    console.log("  [Reporter] Generating report...");

    // Build the report sections
    const header = formatReportHeader(period);
    const statsSection = formatStatsSection(data.stats);
    const overdueSection = formatOverdueSection(data.overdueTasks);

    // Use Claude to write recommendations
    const recommendations = await this.generateRecommendations(data);

    const report = [
      header,
      statsSection,
      overdueSection,
      "## Insights",
      "",
      data.insights,
      "",
      "## Recommendations",
      "",
      recommendations,
      "",
      "---",
      "",
      "*Report generated automatically by the TaskFlow Agent*",
    ].join("\n");

    console.log("  [Reporter] Report complete.");
    return report;
  }

  private async generateRecommendations(data: ResearchResult): Promise<string> {
    console.log("  [Reporter] Generating recommendations with AI...");

    const completionRate = data.stats.total > 0
      ? ((data.stats.done / data.stats.total) * 100).toFixed(1)
      : "0";

    const result = await withRetry(() => claude({
      prompt: `Based on the following project data, write 3-5 practical, actionable recommendations to improve the team's productivity.

Data:
- Completion rate: ${completionRate}%
- Overdue tasks: ${data.overdueTasks.length}
- Uncategorized tasks: ${data.uncategorizedTasks.length}
- Pending high-priority tasks: ${data.stats.byPriority.high}
- Tasks in progress: ${data.stats.inProgress}

Insights already identified:
${data.insights}

Reply ONLY with the recommendations, numbered:
1. [recommendation]
2. [recommendation]
...`,
      options: {
        model: this.model,
        maxTurns: 1,
      }
    }));

    return result.result;
  }

  async generateOverdueAlert(data: ResearchResult): Promise<string> {
    if (data.overdueTasks.length === 0) {
      return "No overdue tasks. Everything is on track!";
    }

    const overdueSection = formatOverdueSection(data.overdueTasks);

    const criticalCount = data.overdueTasks.filter(t => t.daysOverdue > 7).length;
    const warningCount = data.overdueTasks.filter(t => t.daysOverdue <= 7 && t.daysOverdue > 3).length;
    const minorCount = data.overdueTasks.filter(t => t.daysOverdue <= 3).length;

    const lines = [
      "# Overdue Tasks Alert",
      "",
      `**Total overdue:** ${data.overdueTasks.length}`,
      "",
      criticalCount > 0 ? `- CRITICAL (>7 days): ${criticalCount} task(s)` : "",
      warningCount > 0 ? `- WARNING (4-7 days): ${warningCount} task(s)` : "",
      minorCount > 0 ? `- ATTENTION (1-3 days): ${minorCount} task(s)` : "",
      "",
      overdueSection,
    ].filter(Boolean);

    return lines.join("\n");
  }
}
