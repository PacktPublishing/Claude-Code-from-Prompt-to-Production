// Possible task statuses
export type TaskStatus = "pending" | "in-progress" | "done";

// Priority levels
export type TaskPriority = "low" | "medium" | "high";

// Task
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// User (no passwordHash — safe for the frontend)
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

// Comment on a task
export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
}

// Label to categorize tasks
export interface Label {
  id: string;
  name: string;
  color: string;
}

// --- Request Types ---

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface CreateLabelRequest {
  name: string;
  color: string;
}

export interface SearchTasksRequest {
  q: string;
}

export interface ExportTasksRequest {
  format?: "json" | "csv";
}

// --- Response Types ---

// Chapter 17: login/register/refresh return a short-lived access token
// (15 min) plus a refresh token (7 days)
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  userId: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ApiError {
  error: string;
  details?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
