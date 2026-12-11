import { describe, it, expect } from "vitest";
import { ValidationError, TaskNotFoundError } from "../errors/taskErrors.js";

describe("TaskErrors", () => {
  describe("ValidationError", () => {
    it("should create an error with a message and the default code", () => {
      const error = new ValidationError("invalid field");
      expect(error.message).toBe("invalid field");
      expect(error.code).toBe("VALIDATION_ERROR");
      expect(error.name).toBe("ValidationError");
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ValidationError);
    });

    it("should create an error with a custom code", () => {
      const error = new ValidationError("empty title", "EMPTY_TITLE");
      expect(error.code).toBe("EMPTY_TITLE");
    });
  });

  describe("TaskNotFoundError", () => {
    it("should create an error with the task ID", () => {
      const error = new TaskNotFoundError("abc-123");
      expect(error.message).toContain("abc-123");
      expect(error.code).toBe("TASK_NOT_FOUND");
      expect(error.taskId).toBe("abc-123");
      expect(error.name).toBe("TaskNotFoundError");
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(TaskNotFoundError);
    });
  });
});
