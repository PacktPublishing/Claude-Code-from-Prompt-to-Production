import type {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Comment,
} from "@taskflow/shared";

const API_BASE = "/api";

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem("taskflow_token");
  }

  setToken(token: string): void {
    localStorage.setItem("taskflow_token", token);
  }

  clearToken(): void {
    localStorage.removeItem("taskflow_token");
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    // A 401 with a token means the session expired. Without a token
    // (e.g., wrong password on login), fall through and show the error.
    if (response.status === 401 && token) {
      this.clearToken();
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    // DELETE returns 204 No Content — no body to parse
    if (response.status === 204) {
      return undefined as T;
    }

    if (!response.ok) {
      let message = response.statusText;
      try {
        const error = await response.json();
        message = error.error || message;
      } catch {
        // Error response is not JSON — use statusText as fallback
      }
      throw new Error(message);
    }

    return response.json() as Promise<T>;
  }

  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    const result = await this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setToken(result.token);
    return result;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const result = await this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setToken(result.token);
    return result;
  }

  // Tasks
  async getTasks(
    filters?: Record<string, string>
  ): Promise<Task[]> {
    const params = new URLSearchParams(filters);
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request<Task[]>(`/tasks${query}`);
  }

  async getTask(id: string): Promise<Task> {
    return this.request<Task>(`/tasks/${id}`);
  }

  async createTask(data: CreateTaskRequest): Promise<Task> {
    return this.request<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateTask(id: string, data: UpdateTaskRequest): Promise<Task> {
    return this.request<Task>(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteTask(id: string): Promise<void> {
    await this.request<void>(`/tasks/${id}`, { method: "DELETE" });
  }

  // Comments
  async getComments(taskId: string): Promise<Comment[]> {
    return this.request<Comment[]>(`/tasks/${taskId}/comments`);
  }

  async addComment(
    taskId: string,
    content: string
  ): Promise<Comment> {
    return this.request<Comment>(`/tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  }
}

export const apiClient = new ApiClient();
