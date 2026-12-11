import type { TaskStatus, TaskPriority } from "@taskflow/shared";

interface FilterBarProps {
  statusFilter: TaskStatus | "all";
  priorityFilter: TaskPriority | "all";
  onStatusChange: (status: TaskStatus | "all") => void;
  onPriorityChange: (priority: TaskPriority | "all") => void;
}

export function FilterBar({
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
}: FilterBarProps) {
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

  return (
    <div className="flex flex-wrap gap-4 items-center bg-white rounded-lg
                    shadow-sm border border-gray-200 p-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Status:</span>
        <div className="flex gap-1">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onStatusChange(opt.value as TaskStatus | "all")}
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
        <span className="text-sm font-medium text-gray-700">Priority:</span>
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
  );
}
