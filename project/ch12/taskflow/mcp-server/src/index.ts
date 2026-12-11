// mcp-server/src/index.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import Database from "better-sqlite3";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, "../../data/taskflow.db");

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const server = new McpServer({
  name: "taskflow",
  version: "1.0.0",
});

// --- Tool: list_tasks ---
server.registerTool(
  "list_tasks",
  {
    description: "Lists all TaskFlow tasks. Can filter by status (pending, in-progress, done) and priority (low, medium, high). Returns id, title, description, status, priority, and creation date.",
    inputSchema: {
      status: z.enum(["pending", "in-progress", "done"]).optional()
        .describe("Filter by task status"),
      priority: z.enum(["low", "medium", "high"]).optional()
        .describe("Filter by priority"),
    },
  },
  async ({ status, priority }) => {
    let query = "SELECT id, title, description, status, priority, created_at FROM tasks WHERE 1=1";
    const params: string[] = [];

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    if (priority) {
      query += " AND priority = ?";
      params.push(priority);
    }

    query += " ORDER BY created_at DESC";
    const tasks = db.prepare(query).all(...params);

    return {
      content: [{
        type: "text",
        text: JSON.stringify(tasks, null, 2),
      }],
    };
  }
);

// --- Tool: create_task ---
server.registerTool(
  "create_task",
  {
    description: "Creates a new task in TaskFlow. Requires a title. Optionally accepts a description, priority, and initial status. The task is assigned to the first user in the system.",
    inputSchema: {
      title: z.string().describe("Task title (required)"),
      description: z.string().optional().describe("Detailed task description"),
      priority: z.enum(["low", "medium", "high"]).default("medium")
        .describe("Priority: low, medium, or high"),
      status: z.enum(["pending", "in-progress", "done"]).default("pending")
        .describe("Initial task status"),
    },
  },
  async ({ title, description, priority, status }) => {
    // Every task belongs to a user (Chapter 8): use the first user as the owner
    const user = db.prepare("SELECT id FROM users LIMIT 1").get() as { id: string } | undefined;
    if (!user) {
      return {
        content: [{ type: "text", text: "Error: no user found. Register a user through the API first." }],
        isError: true,
      };
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO tasks (id, title, description, status, priority, user_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, title, description ?? null, status, priority, user.id, now, now);

    const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

    return {
      content: [{
        type: "text",
        text: `Task created successfully:\n${JSON.stringify(task, null, 2)}`,
      }],
    };
  }
);

// --- Tool: update_task ---
server.registerTool(
  "update_task",
  {
    description: "Updates an existing task in TaskFlow. Requires the task ID. Can update title, description, status, and/or priority.",
    inputSchema: {
      id: z.string().describe("ID of the task to update (UUID)"),
      title: z.string().optional().describe("New title"),
      description: z.string().optional().describe("New description"),
      status: z.enum(["pending", "in-progress", "done"]).optional()
        .describe("New status"),
      priority: z.enum(["low", "medium", "high"]).optional()
        .describe("New priority"),
    },
  },
  async ({ id, title, description, status, priority }) => {
    const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    if (!existing) {
      return {
        content: [{ type: "text", text: `Error: task with ID "${id}" not found.` }],
        isError: true,
      };
    }

    const updates: string[] = [];
    const params: (string | null)[] = [];

    if (title !== undefined) { updates.push("title = ?"); params.push(title); }
    if (description !== undefined) { updates.push("description = ?"); params.push(description); }
    if (status !== undefined) { updates.push("status = ?"); params.push(status); }
    if (priority !== undefined) { updates.push("priority = ?"); params.push(priority); }

    if (updates.length === 0) {
      return {
        content: [{ type: "text", text: "No fields to update were provided." }],
      };
    }

    updates.push("updated_at = ?");
    params.push(new Date().toISOString());
    params.push(id);

    db.prepare(`UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`).run(...params);
    const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

    return {
      content: [{
        type: "text",
        text: `Task updated:\n${JSON.stringify(updated, null, 2)}`,
      }],
    };
  }
);

// --- Tool: delete_task ---
server.registerTool(
  "delete_task",
  {
    description: "Permanently removes a task from TaskFlow by ID. This action cannot be undone.",
    inputSchema: {
      id: z.string().describe("ID of the task to remove (UUID)"),
    },
  },
  async ({ id }) => {
    const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    if (!existing) {
      return {
        content: [{ type: "text", text: `Error: task with ID "${id}" not found.` }],
        isError: true,
      };
    }

    db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

    return {
      content: [{
        type: "text",
        text: `Task "${(existing as { title: string }).title}" removed successfully.`,
      }],
    };
  }
);

// --- Start server ---
const transport = new StdioServerTransport();
await server.connect(transport);
