import type { Task, Label } from "@taskflow/shared";

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  done: number;
  overdue: number;
  byPriority: {
    high: number;
    medium: number;
    low: number;
  };
  byLabel: Record<string, number>;
}

/** A task as seen by the agent: the API task plus the names of its labels */
export interface AgentTask extends Task {
  labels: string[];
}

export interface OverdueTask extends AgentTask {
  daysOverdue: number;
}

/** Color used when the agent creates a label that does not exist yet */
const DEFAULT_LABEL_COLOR = "#6b7280";

/**
 * HTTP client for the Chapter 15 TaskFlow API.
 *
 * Every route lives under `${apiUrl}/api/...` and requires a JWT
 * in the Authorization header.
 */
export class TaskApiClient {
  private baseUrl: string;
  private token: string;

  constructor(apiUrl: string, token: string) {
    this.baseUrl = apiUrl.replace(/\/$/, "");
    this.token = token;
  }

  private async fetch<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}/api${path}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...(options?.headers as Record<string, string> | undefined) },
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`API error ${response.status}: ${body}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  /** GET /api/tasks/:taskId/labels */
  async getTaskLabels(taskId: string): Promise<Label[]> {
    return this.fetch<Label[]>(`/tasks/${taskId}/labels`);
  }

  /** GET /api/tasks, enriched with each task's label names */
  async getTasks(filters?: {
    status?: string;
    priority?: string;
  }): Promise<AgentTask[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.priority) params.set("priority", filters.priority);

    const query = params.toString();
    const path = query ? `/tasks?${query}` : "/tasks";
    const tasks = await this.fetch<Task[]>(path);

    return Promise.all(
      tasks.map(async (task) => {
        const labels = await this.getTaskLabels(task.id);
        return { ...task, labels: labels.map((label) => label.name) };
      })
    );
  }

  async getOverdueTasks(): Promise<OverdueTask[]> {
    const pending = await this.getTasks({ status: "pending" });
    const inProgress = await this.getTasks({ status: "in-progress" });
    const allActive = [...pending, ...inProgress];

    const now = new Date();
    const overdue: OverdueTask[] = [];

    for (const task of allActive) {
      if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        if (dueDate < now) {
          const diffMs = now.getTime() - dueDate.getTime();
          const daysOverdue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          overdue.push({ ...task, daysOverdue });
        }
      }
    }

    return overdue.sort((a, b) => b.daysOverdue - a.daysOverdue);
  }

  async getTaskStats(): Promise<TaskStats> {
    const allTasks = await this.getTasks();
    const now = new Date();

    const stats: TaskStats = {
      total: allTasks.length,
      pending: 0,
      inProgress: 0,
      done: 0,
      overdue: 0,
      byPriority: { high: 0, medium: 0, low: 0 },
      byLabel: {},
    };

    for (const task of allTasks) {
      // By status
      switch (task.status) {
        case "pending": stats.pending++; break;
        case "in-progress": stats.inProgress++; break;
        case "done": stats.done++; break;
      }

      // Overdue
      if (task.dueDate && task.status !== "done") {
        if (new Date(task.dueDate) < now) {
          stats.overdue++;
        }
      }

      // By priority
      if (task.priority in stats.byPriority) {
        stats.byPriority[task.priority]++;
      }

      // By label
      for (const label of task.labels) {
        stats.byLabel[label] = (stats.byLabel[label] ?? 0) + 1;
      }
    }

    return stats;
  }

  /** GET /api/labels */
  async getLabels(): Promise<Label[]> {
    return this.fetch<Label[]>("/labels");
  }

  /** POST /api/labels */
  async createLabel(name: string, color: string = DEFAULT_LABEL_COLOR): Promise<Label> {
    return this.fetch<Label>("/labels", {
      method: "POST",
      body: JSON.stringify({ name, color }),
    });
  }

  /** POST /api/tasks/:taskId/labels */
  async addLabelToTask(taskId: string, labelId: string): Promise<Label[]> {
    return this.fetch<Label[]>(`/tasks/${taskId}/labels`, {
      method: "POST",
      body: JSON.stringify({ labelId }),
    });
  }

  /**
   * Attaches labels (by name) to a task.
   * Labels that don't exist yet are created first via POST /api/labels.
   */
  async updateTaskLabels(taskId: string, labelNames: string[]): Promise<Label[]> {
    const existing = await this.getLabels();
    const byName = new Map(existing.map((label) => [label.name.toLowerCase(), label]));

    let attached: Label[] = [];
    for (const name of labelNames) {
      let label = byName.get(name.toLowerCase());
      if (!label) {
        label = await this.createLabel(name);
        byName.set(name.toLowerCase(), label);
      }
      attached = await this.addLabelToTask(taskId, label.id);
    }

    return attached;
  }

  /** GET /api/health (no authentication required) */
  async healthCheck(): Promise<boolean> {
    try {
      await this.fetch<{ status: string }>("/health");
      return true;
    } catch {
      return false;
    }
  }
}
