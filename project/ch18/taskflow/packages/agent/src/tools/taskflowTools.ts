import { tool, createSdkMcpServer } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";

export function createTaskflowTools(apiUrl: string, token: string) {
  const listOverdueTasks = tool(
    "list_overdue_tasks",
    "List TaskFlow tasks whose due date has already passed",
    { status: z.enum(["pending", "in-progress"]).optional().describe("Filter by status") },
    async ({ status }) => {
      const query = status ? `?status=${status}` : "";
      const response = await fetch(`${apiUrl}/api/tasks${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        return {
          content: [{ type: "text", text: `TaskFlow API error: ${response.status}` }],
          isError: true,
        };
      }

      const tasks: Array<{ title: string; priority: string; dueDate?: string; status: string }> =
        await response.json();
      const now = new Date();
      const overdue = tasks.filter(t =>
        t.status !== "done" && t.dueDate && new Date(t.dueDate) < now
      );

      return { content: [{ type: "text", text: JSON.stringify(overdue, null, 2) }] };
    },
    { annotations: { readOnlyHint: true } }
  );

  return createSdkMcpServer({ name: "taskflow", version: "1.0.0", tools: [listOverdueTasks] });
}
