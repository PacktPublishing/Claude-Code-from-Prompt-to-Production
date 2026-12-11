import { ValidationError } from "../errors/taskErrors.js";
import type { TaskPriority } from "../models/task.js";
import { getConfig } from "../config/appConfig.js";

const VALID_PRIORITIES: TaskPriority[] = ["low", "medium", "high"];
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export function validateTaskTitle(title: string): void {
  const config = getConfig();
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    throw new ValidationError("Title cannot be empty", "EMPTY_TITLE");
  }
  if (trimmed.length > config.maxTitleLength) {
    throw new ValidationError(
      `Title exceeds ${config.maxTitleLength} characters`,
      "TITLE_TOO_LONG",
    );
  }
}

export function validateTaskDate(date: Date): void {
  if (isNaN(date.getTime())) {
    throw new ValidationError("Invalid date", "INVALID_DATE");
  }
}

export function validateTaskPriority(priority: string): asserts priority is TaskPriority {
  if (!VALID_PRIORITIES.includes(priority as TaskPriority)) {
    throw new ValidationError(
      `Invalid priority: "${priority}". Use: ${VALID_PRIORITIES.join(", ")}`,
      "INVALID_PRIORITY",
    );
  }
}

export function validateTag(tag: string): void {
  const trimmed = tag.trim().toLowerCase();
  if (trimmed.length === 0) {
    throw new ValidationError("Tag cannot be empty", "EMPTY_TAG");
  }
  if (trimmed.length > 30) {
    throw new ValidationError("Tag exceeds 30 characters", "TAG_TOO_LONG");
  }
  if (!TAG_PATTERN.test(trimmed)) {
    throw new ValidationError(
      "Tag must contain only lowercase letters, numbers, and hyphens",
      "INVALID_TAG_FORMAT",
    );
  }
}
