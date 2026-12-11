import { useState, useEffect, useCallback } from "react";
import type {
  Task,
  TaskStatus,
  TaskPriority,
  CreateTaskRequest,
  Label,
} from "@taskflow/shared";
import { apiClient } from "../api/client";
import { TaskList } from "../components/TaskList";
import { TaskForm } from "../components/TaskForm";
import { FilterBar } from "../components/FilterBar";

interface DashboardPageProps {
  onLogout: () => void;
}

export function DashboardPage({ onLogout }: DashboardPageProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskLabels, setTaskLabels] = useState<Record<string, Label[]>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">(
    "all"
  );

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Record<string, string> = {};
      if (statusFilter !== "all") filters.status = statusFilter;
      if (priorityFilter !== "all") filters.priority = priorityFilter;
      const data = await apiClient.getTasks(filters);
      setTasks(data);

      // Fetch labels for each task
      const labelsMap: Record<string, Label[]> = {};
      for (const task of data) {
        try {
          labelsMap[task.id] = await apiClient.getTaskLabels(task.id);
        } catch {
          labelsMap[task.id] = [];
        }
      }
      setTaskLabels(labelsMap);
    } catch (err) {
      console.error("Error loading tasks:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (data: CreateTaskRequest) => {
    try {
      await apiClient.createTask(data);
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  const handleEdit = async (data: CreateTaskRequest) => {
    if (!editingTask) return;
    try {
      await apiClient.updateTask(editingTask.id, data);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await apiClient.deleteTask(taskId);
      fetchTasks();
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await apiClient.updateTask(taskId, { status });
      fetchTasks();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      fetchTasks();
      return;
    }
    setLoading(true);
    try {
      const results = await apiClient.searchTasks(query);
      setTasks(results);
    } catch (err) {
      console.error("Error searching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: "json" | "csv") => {
    try {
      const blob = await apiClient.exportTasks(format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tasks.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error exporting tasks:", err);
    }
  };

  const handleLogout = () => {
    apiClient.clearToken();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">TaskFlow</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setEditingTask(null);
                setShowForm(true);
              }}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors text-sm"
            >
              + New Task
            </button>
            <button
              onClick={handleLogout}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-4">
        <FilterBar
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          onSearch={handleSearch}
          onExport={handleExport}
        />

        {(showForm || editingTask) && (
          <TaskForm
            task={editingTask}
            onSubmit={editingTask ? handleEdit : handleCreate}
            onCancel={() => {
              setShowForm(false);
              setEditingTask(null);
            }}
          />
        )}

        <TaskList
          tasks={tasks}
          taskLabels={taskLabels}
          loading={loading}
          onEdit={(task) => {
            setEditingTask(task);
            setShowForm(false);
          }}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      </main>
    </div>
  );
}
