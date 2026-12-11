import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../storage/fileStorage.js", () => ({
  saveTasks: vi.fn().mockResolvedValue(undefined),
  loadTasks: vi.fn(async () => []),
}));

vi.mock("../config/appConfig.js", () => ({
  getConfig: vi.fn().mockReturnValue({
    dataDir: "data",
    defaultPriority: "medium",
    maxTitleLength: 100,
    dateFormat: "YYYY-MM-DD",
    showCompletedTasks: true,
  }),
}));

import {
  initTaskService,
  createTask,
  listTasks,
  listTasksByStatus,
  listTasksByTag,
  searchTasks,
  updateTaskStatus,
  deleteTask,
  countTasksByStatus,
  getAllTags,
  addTagToTask,
  removeTagFromTask,
  findTaskById,
} from "../services/taskService.js";

describe("TaskService", () => {
  beforeEach(async () => {
    await initTaskService();
  });

  describe("createTask", () => {
    it("should create a task with default values", async () => {
      const task = await createTask("My task");
      expect(task.title).toBe("My task");
      expect(task.status).toBe("pending");
      expect(task.priority).toBe("medium");
      expect(task.tags).toEqual([]);
      expect(task.id).toBeDefined();
      expect(task.createdAt).toBeInstanceOf(Date);
    });

    it("should create a task with all fields", async () => {
      const dueDate = new Date("2025-12-31");
      const task = await createTask("Complete task", "high", "Detailed description", dueDate, [
        "work",
        "urgent",
      ]);
      expect(task.title).toBe("Complete task");
      expect(task.priority).toBe("high");
      expect(task.description).toBe("Detailed description");
      expect(task.dueDate).toEqual(dueDate);
      expect(task.tags).toEqual(["work", "urgent"]);
    });

    it("should generate unique IDs", async () => {
      const task1 = await createTask("Task 1");
      const task2 = await createTask("Task 2");
      expect(task1.id).not.toBe(task2.id);
    });
  });

  describe("listTasks", () => {
    it("should return an empty list when there are no tasks", () => {
      const tasks = listTasks();
      expect(tasks).toEqual([]);
    });

    it("should return all tasks", async () => {
      await createTask("Task 1");
      await createTask("Task 2");
      await createTask("Task 3");
      const tasks = listTasks();
      expect(tasks).toHaveLength(3);
    });

    it("should return a copy of the array", async () => {
      await createTask("Task 1");
      const tasks = listTasks();
      tasks.pop();
      expect(listTasks()).toHaveLength(1);
    });
  });

  describe("listTasksByStatus", () => {
    it("should filter by pending status", async () => {
      await createTask("Task 1");
      await createTask("Task 2");
      const task3 = await createTask("Task 3");
      await updateTaskStatus(task3.id, "done");

      const pending = listTasksByStatus("pending");
      expect(pending).toHaveLength(2);
      expect(pending.every((t) => t.status === "pending")).toBe(true);
    });

    it("should return empty if no task has the status", () => {
      const done = listTasksByStatus("done");
      expect(done).toEqual([]);
    });
  });

  describe("listTasksByTag", () => {
    it("should filter by tag", async () => {
      await createTask("Task 1", "medium", undefined, undefined, ["work"]);
      await createTask("Task 2", "medium", undefined, undefined, ["personal"]);
      await createTask("Task 3", "medium", undefined, undefined, ["work", "urgent"]);

      const work = listTasksByTag("work");
      expect(work).toHaveLength(2);
    });

    it("should be case-insensitive", async () => {
      await createTask("Task 1", "medium", undefined, undefined, ["work"]);
      const result = listTasksByTag("WORK");
      expect(result).toHaveLength(1);
    });
  });

  describe("searchTasks", () => {
    it("should search by title", async () => {
      await createTask("Buy milk");
      await createTask("Study TypeScript");
      const results = searchTasks("milk");
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe("Buy milk");
    });

    it("should search by description", async () => {
      await createTask("Task", "medium", "Need to buy at the store");
      const results = searchTasks("store");
      expect(results).toHaveLength(1);
    });

    it("should search by tag", async () => {
      await createTask("Task", "medium", undefined, undefined, ["urgent"]);
      const results = searchTasks("urgent");
      expect(results).toHaveLength(1);
    });

    it("should be case-insensitive", async () => {
      await createTask("Buy MILK");
      const results = searchTasks("milk");
      expect(results).toHaveLength(1);
    });

    it("should return empty when nothing is found", () => {
      const results = searchTasks("nonexistent");
      expect(results).toEqual([]);
    });
  });

  describe("updateTaskStatus", () => {
    it("should update the task status", async () => {
      const task = await createTask("Task");
      const updated = await updateTaskStatus(task.id, "in-progress");
      expect(updated).not.toBeNull();
      expect(updated!.status).toBe("in-progress");
    });

    it("should return null for a nonexistent ID", async () => {
      const result = await updateTaskStatus("nonexistent-id", "done");
      expect(result).toBeNull();
    });
  });

  describe("deleteTask", () => {
    it("should remove the task", async () => {
      const task = await createTask("Task to remove");
      const deleted = await deleteTask(task.id);
      expect(deleted).toBe(true);
      expect(listTasks()).toHaveLength(0);
    });

    it("should return false for a nonexistent ID", async () => {
      const deleted = await deleteTask("nonexistent-id");
      expect(deleted).toBe(false);
    });
  });

  describe("countTasksByStatus", () => {
    it("should count tasks by status", async () => {
      const t1 = await createTask("Task 1");
      const t2 = await createTask("Task 2");
      await createTask("Task 3");
      await updateTaskStatus(t1.id, "in-progress");
      await updateTaskStatus(t2.id, "done");

      const counts = countTasksByStatus();
      expect(counts.pending).toBe(1);
      expect(counts["in-progress"]).toBe(1);
      expect(counts.done).toBe(1);
    });

    it("should return zeros when there are no tasks", () => {
      const counts = countTasksByStatus();
      expect(counts.pending).toBe(0);
      expect(counts["in-progress"]).toBe(0);
      expect(counts.done).toBe(0);
    });
  });

  describe("tags", () => {
    it("should add a tag to a task", async () => {
      const task = await createTask("Task");
      const updated = await addTagToTask(task.id, "new-tag");
      expect(updated).not.toBeNull();
      expect(updated!.tags).toContain("new-tag");
    });

    it("should not duplicate tags", async () => {
      const task = await createTask("Task", "medium", undefined, undefined, ["existing"]);
      await addTagToTask(task.id, "existing");
      expect(task.tags.filter((t) => t === "existing")).toHaveLength(1);
    });

    it("should remove a tag from a task", async () => {
      const task = await createTask("Task", "medium", undefined, undefined, ["remove-me"]);
      const updated = await removeTagFromTask(task.id, "remove-me");
      expect(updated).not.toBeNull();
      expect(updated!.tags).not.toContain("remove-me");
    });

    it("should list all unique tags", async () => {
      await createTask("T1", "medium", undefined, undefined, ["work", "urgent"]);
      await createTask("T2", "medium", undefined, undefined, ["personal", "work"]);
      const tags = getAllTags();
      expect(tags).toEqual(["personal", "urgent", "work"]);
    });
  });

  describe("findTaskById", () => {
    it("should find a task by ID", async () => {
      const task = await createTask("Task");
      const found = findTaskById(task.id);
      expect(found).toBeDefined();
      expect(found!.title).toBe("Task");
    });

    it("should return undefined for a nonexistent ID", () => {
      const found = findTaskById("does-not-exist");
      expect(found).toBeUndefined();
    });
  });
});
