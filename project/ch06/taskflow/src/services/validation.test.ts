import { describe, it, expect, vi } from "vitest";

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
  validateTaskTitle,
  validateTaskDate,
  validateTaskPriority,
  validateTag,
} from "../services/validation.js";
import { ValidationError } from "../errors/taskErrors.js";

describe("Validation", () => {
  describe("validateTaskTitle", () => {
    it("should accept valid titles", () => {
      expect(() => validateTaskTitle("Simple task")).not.toThrow();
      expect(() => validateTaskTitle("A")).not.toThrow();
      expect(() => validateTaskTitle("a".repeat(100))).not.toThrow();
    });

    it("should reject empty strings", () => {
      expect(() => validateTaskTitle("")).toThrow(ValidationError);
      expect(() => validateTaskTitle("")).toThrow("empty");
    });

    it("should reject strings with only spaces", () => {
      expect(() => validateTaskTitle("   ")).toThrow(ValidationError);
      expect(() => validateTaskTitle("\t\n")).toThrow(ValidationError);
    });

    it("should reject titles that are too long", () => {
      expect(() => validateTaskTitle("a".repeat(101))).toThrow(ValidationError);
      expect(() => validateTaskTitle("a".repeat(101))).toThrow("exceeds");
    });
  });

  describe("validateTaskDate", () => {
    it("should accept valid dates", () => {
      expect(() => validateTaskDate(new Date("2025-12-31"))).not.toThrow();
      expect(() => validateTaskDate(new Date())).not.toThrow();
    });

    it("should reject invalid dates", () => {
      expect(() => validateTaskDate(new Date("invalid"))).toThrow(ValidationError);
    });
  });

  describe("validateTaskPriority", () => {
    it("should accept valid priorities", () => {
      expect(() => validateTaskPriority("low")).not.toThrow();
      expect(() => validateTaskPriority("medium")).not.toThrow();
      expect(() => validateTaskPriority("high")).not.toThrow();
    });

    it("should reject invalid priorities", () => {
      expect(() => validateTaskPriority("ultra")).toThrow(ValidationError);
      expect(() => validateTaskPriority("")).toThrow(ValidationError);
    });
  });

  describe("validateTag", () => {
    it("should accept valid tags", () => {
      expect(() => validateTag("work")).not.toThrow();
      expect(() => validateTag("bug-fix")).not.toThrow();
      expect(() => validateTag("v2")).not.toThrow();
    });

    it("should reject empty tags", () => {
      expect(() => validateTag("")).toThrow(ValidationError);
      expect(() => validateTag("   ")).toThrow(ValidationError);
    });

    it("should reject tags that are too long", () => {
      expect(() => validateTag("a".repeat(31))).toThrow(ValidationError);
    });

    it("should reject tags with invalid characters", () => {
      expect(() => validateTag("with space")).toThrow(ValidationError);
      expect(() => validateTag("under_score")).toThrow(ValidationError);
      expect(() => validateTag("has@symbol")).toThrow(ValidationError);
    });
  });
});
