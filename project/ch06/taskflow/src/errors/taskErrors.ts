export class ValidationError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = "VALIDATION_ERROR") {
    super(message);
    this.name = "ValidationError";
    this.code = code;
  }
}

export class TaskNotFoundError extends Error {
  public readonly code: string;
  public readonly taskId: string;

  constructor(taskId: string) {
    super(`Task not found: ${taskId}`);
    this.name = "TaskNotFoundError";
    this.code = "TASK_NOT_FOUND";
    this.taskId = taskId;
  }
}
