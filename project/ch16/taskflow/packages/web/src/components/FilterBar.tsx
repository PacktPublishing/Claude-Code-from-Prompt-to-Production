import { useState } from "react";
import type { TaskStatus, TaskPriority } from "@taskflow/shared";

interface FilterBarProps {
  statusFilter: TaskStatus | "all";
  priorityFilter: TaskPriority | "all";
  onStatusChange: (status: TaskStatus | "all") => void;
  onPriorityChange: (priority: TaskPriority | "all") => void;
  onSearch: (query: string) => void;
  onExport: (format: "json" | "csv") => void;
}

const statusOptions = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

const priorityOptions = [
  { value: "all", label: "All" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export function FilterBar({
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
  onSearch,
  onExport,
}: FilterBarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4 items-center bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Status:</span>
          <div className="flex gap-1">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() =>
                  onStatusChange(opt.value as TaskStatus | "all")
                }
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  statusFilter === opt.value
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">
            Priority:
          </span>
          <div className="flex gap-1">
            {priorityOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() =>
                  onPriorityChange(opt.value as TaskPriority | "all")
                }
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  priorityFilter === opt.value
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3 items-center bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm"
          >
            Search
          </button>
        </form>

        <div className="flex gap-1 border-l border-gray-200 pl-3">
          <button
            onClick={() => onExport("json")}
            className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
            title="Export JSON"
          >
            JSON
          </button>
          <button
            onClick={() => onExport("csv")}
            className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
            title="Export CSV"
          >
            CSV
          </button>
        </div>
      </div>
    </div>
  );
}
