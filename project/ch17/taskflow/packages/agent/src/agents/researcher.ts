import { TaskApiClient, type TaskStats, type OverdueTask } from "../tools/taskApi.js";
import { claude } from "../utils/claude.js";
import { withRetry } from "../utils/retry.js";
import type { AgentConfig } from "../utils/config.js";

export interface ResearchResult {
  stats: TaskStats;
  overdueTasks: OverdueTask[];
  uncategorizedTasks: Array<{ id: string; title: string; description?: string }>;
  insights: string;
}

/**
 * Researcher subagent
 *
 * Collects data from the TaskFlow API and structures it.
 * Uses Claude Haiku for fast, cheap processing.
 */
export class ResearcherAgent {
  private apiClient: TaskApiClient;
  private model: string;

  constructor(config: AgentConfig) {
    this.apiClient = new TaskApiClient(config.apiUrl, config.token);
    this.model = config.models.researcher;
  }

  async collect(period: "week" | "month"): Promise<ResearchResult> {
    console.log("  [Researcher] Collecting data from the API...");

    // Collect data in parallel
    const [stats, overdueTasks, allTasks] = await Promise.all([
      this.apiClient.getTaskStats(),
      this.apiClient.getOverdueTasks(),
      this.apiClient.getTasks(),
    ]);

    console.log(`  [Researcher] ${stats.total} tasks found, ${overdueTasks.length} overdue`);

    // Find tasks without labels
    const uncategorizedTasks = allTasks
      .filter(t => !t.labels || t.labels.length === 0)
      .map(t => ({ id: t.id, title: t.title, description: t.description }));

    console.log(`  [Researcher] ${uncategorizedTasks.length} tasks without labels`);

    // Use Claude to turn the data into insights
    const insights = await this.generateInsights(stats, overdueTasks, period);

    return {
      stats,
      overdueTasks,
      uncategorizedTasks,
      insights,
    };
  }

  private async generateInsights(
    stats: TaskStats,
    overdueTasks: OverdueTask[],
    period: "week" | "month"
  ): Promise<string> {
    console.log("  [Researcher] Generating insights with AI...");

    const result = await withRetry(() => claude({
      prompt: `Analyze this data from a task management project and produce 3-5 short, actionable insights.

Period: ${period === "week" ? "last week" : "last month"}

Statistics:
- Total: ${stats.total} tasks
- Pending: ${stats.pending}
- In progress: ${stats.inProgress}
- Done: ${stats.done}
- Overdue: ${stats.overdue}
- High priority: ${stats.byPriority.high}
- Medium priority: ${stats.byPriority.medium}
- Low priority: ${stats.byPriority.low}

Labels: ${JSON.stringify(stats.byLabel)}

Overdue tasks: ${overdueTasks.map(t => `"${t.title}" (${t.daysOverdue} days)`).join(", ") || "none"}

Reply ONLY with the insights, one per line, in the format:
- [insight here]`,
      options: {
        model: this.model,
        maxTurns: 1,
      }
    }));

    return result.result;
  }
}
