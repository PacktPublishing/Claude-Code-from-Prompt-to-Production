import type {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Comment,
  Label,
  CreateLabelRequest,
} from "@taskflow/shared";

const API_BASE = "/api";

class ApiClient {
  // Chapter 18: same localStorage keys as utils/api.ts, so the
  // dashboard client can refresh the session started here
  private getToken(): string | null {
    return localStorage.getItem("accessToken");
  }

  setToken(token: string): void {
    localStorage.setItem("accessToken", token);
  }

  setRefreshToken(token: string): void {
    localStorage.setItem("refreshToken", token);
  }

  clearToken(): void {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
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
    this.setToken(result.accessToken);
    this.setRefreshToken(result.refreshToken);
    return result;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const result = await this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setToken(result.accessToken);
    this.setRefreshToken(result.refreshToken);
    return result;
  }

  // Tasks
  async getTasks(filters?: Record<string, string>): Promise<Task[]> {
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

  async addComment(taskId: string, content: string): Promise<Comment> {
    return this.request<Comment>(`/tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  }

  // Labels
  async getLabels(): Promise<Label[]> {
    return this.request<Label[]>("/labels");
  }

  async createLabel(data: CreateLabelRequest): Promise<Label> {
    return this.request<Label>("/labels", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getTaskLabels(taskId: string): Promise<Label[]> {
    return this.request<Label[]>(`/tasks/${taskId}/labels`);
  }

  async addLabelToTask(taskId: string, labelId: string): Promise<Label[]> {
    return this.request<Label[]>(`/tasks/${taskId}/labels`, {
      method: "POST",
      body: JSON.stringify({ labelId }),
    });
  }

  async removeLabelFromTask(
    taskId: string,
    labelId: string
  ): Promise<void> {
    await this.request<void>(`/tasks/${taskId}/labels/${labelId}`, {
      method: "DELETE",
    });
  }

  // Search
  async searchTasks(query: string): Promise<Task[]> {
    return this.request<Task[]>(
      `/tasks/search?q=${encodeURIComponent(query)}`
    );
  }

  // Export
  async exportTasks(format: "json" | "csv" = "json"): Promise<Blob> {
    const token = this.getToken();
    const response = await fetch(
      `${API_BASE}/tasks/export?format=${format}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Export failed");
    }

    return response.blob();
  }
}

export const apiClient = new ApiClient();
