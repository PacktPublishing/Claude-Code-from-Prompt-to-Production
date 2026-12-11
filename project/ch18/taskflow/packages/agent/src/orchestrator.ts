import { ResearcherAgent } from "./agents/researcher.js";
import { ReporterAgent } from "./agents/reporter.js";
import { TaskApiClient } from "./tools/taskApi.js";
import { formatCategorizationResult } from "./tools/markdown.js";
import { claude } from "./utils/claude.js";
import { withRetry } from "./utils/retry.js";
import type { AgentConfig } from "./utils/config.js";

export interface ReportOptions {
  period: "week" | "month";
}

interface CategorizationResult {
  taskId: string;
  title: string;
  suggestedLabels: string[];
}

/**
 * TaskFlow Agent orchestrator
 *
 * Coordinates the subagents (Researcher and Reporter) to carry out
 * complex DevOps and project-management tasks.
 */
export class TaskFlowOrchestrator {
  private config: AgentConfig;
  private researcher: ResearcherAgent;
  private reporter: ReporterAgent;
  private apiClient: TaskApiClient;

  constructor(config: AgentConfig) {
    this.config = config;
    this.researcher = new ResearcherAgent(config);
    this.reporter = new ReporterAgent(config);
    this.apiClient = new TaskApiClient(config.apiUrl, config.token);
  }

  /**
   * Generates a progress report using the orchestrator + subagents pattern:
   * 1. The researcher collects data from the API
   * 2. The reporter turns the data into a formatted report
   * 3. The orchestrator (Opus) consolidates everything into an executive summary
   */
  async generateReport(options: ReportOptions): Promise<string> {
    console.log("[Orchestrator] Starting report generation...\n");

    // Check API connectivity
    await this.ensureApiAvailable();

    // Step 1: the researcher collects data
    console.log("[Orchestrator] Step 1/3: Collecting data...");
    const researchData = await this.researcher.collect(options.period);

    // Step 2: the reporter writes the report
    console.log("[Orchestrator] Step 2/3: Generating report...");
    const report = await this.reporter.generateReport(researchData, options.period);

    // Step 3: the orchestrator consolidates the results
    console.log("[Orchestrator] Step 3/3: Consolidating...");
    const summary = await this.consolidate(report);

    console.log("\n[Orchestrator] Report complete!\n");
    return `${summary}\n\n${report}`;
  }

  /**
   * Uses the orchestrator model (Opus) to write a short executive summary
   * on top of the subagents' output.
   */
  private async consolidate(report: string): Promise<string> {
    const result = await withRetry(() => claude({
      prompt: `You are the orchestrator of a team of agents. Read the report below and write an executive summary of at most 3 sentences for the engineering lead. Reply ONLY with the summary.

${report}`,
      options: {
        model: this.config.models.orchestrator,
        maxTurns: 1,
      }
    }));

    return `> **Executive summary:** ${result.result.trim()}`;
  }

  /**
   * Auto-categorizes tasks without labels using AI.
   * Analyzes each task's title and description and suggests labels.
   */
  async categorizeTasks(): Promise<string> {
    console.log("[Orchestrator] Starting auto-categorization...\n");

    // Fetch tasks without labels
    const allTasks = await this.apiClient.getTasks();
    const uncategorized = allTasks.filter(
      t => !t.labels || t.labels.length === 0
    );

    if (uncategorized.length === 0) {
      return "All tasks already have labels. Nothing to do.";
    }

    console.log(`[Orchestrator] Found ${uncategorized.length} tasks without labels.`);

    // Use Claude to categorize in a single batch
    const taskList = uncategorized.map(t =>
      `- ID ${t.id}: "${t.title}" — ${t.description || "(no description)"}`
    ).join("\n");

    const result = await withRetry(() => claude({
      prompt: `Categorize these tasks from a software project. For each task, suggest 1-3 appropriate labels.

Available labels: bug, feature, docs, refactor, test, frontend, backend, devops, security, performance, ux

Tasks:
${taskList}

Reply ONLY with valid JSON, in the format:
[{"taskId": "<task id>", "title": "...", "suggestedLabels": ["label1", "label2"]}]`,
      options: {
        model: this.config.models.researcher,
        maxTurns: 1,
      }
    }));

    let categorized: CategorizationResult[];
    try {
      // Extract the JSON from the response (it may be wrapped in text)
      const jsonMatch = result.result.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("Response does not contain valid JSON");
      }
      categorized = JSON.parse(jsonMatch[0]) as CategorizationResult[];
    } catch {
      return `Failed to parse the AI response. Raw response:\n${result.result}`;
    }

    // Apply the labels through the API
    let applied = 0;
    for (const item of categorized) {
      try {
        await this.apiClient.updateTaskLabels(item.taskId, item.suggestedLabels);
        applied++;
        console.log(`  Task #${item.taskId}: ${item.suggestedLabels.join(", ")}`);
      } catch (error) {
        console.error(`  Failed to update task #${item.taskId}:`, error);
      }
    }

    console.log(`\n[Orchestrator] ${applied}/${categorized.length} tasks categorized.\n`);

    return formatCategorizationResult(categorized);
  }

  /**
   * Checks for overdue tasks and produces a formatted alert.
   */
  async checkOverdue(): Promise<string> {
    console.log("[Orchestrator] Checking overdue tasks...\n");

    // Check connectivity
    await this.ensureApiAvailable();

    // Collect the minimum data needed
    const researchData = await this.researcher.collect("week");

    // Build the alert
    const alert = await this.reporter.generateOverdueAlert(researchData);

    console.log("[Orchestrator] Check complete!\n");
    return alert;
  }

  private async ensureApiAvailable(): Promise<void> {
    const isHealthy = await this.apiClient.healthCheck();
    if (!isHealthy) {
      throw new Error(
        `API not available at ${this.config.apiUrl}. ` +
        "Check that the server is running."
      );
    }
  }
}
