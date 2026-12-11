import type { Task } from "@taskflow/shared";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Task["status"]) => void;
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  "in-progress": "bg-blue-100 text-blue-800",
  done: "bg-green-100 text-green-800",
};

const statusLabels = {
  pending: "Pending",
  "in-progress": "In Progress",
  done: "Done",
};

const priorityColors = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-orange-100 text-orange-600",
  high: "bg-red-100 text-red-600",
};

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const nextStatus: Record<string, Task["status"]> = {
    pending: "in-progress",
    "in-progress": "done",
    done: "pending",
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4
                    hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-gray-600 mt-1 text-sm">
              {task.description}
            </p>
          )}
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onEdit(task)}
            className="text-gray-400 hover:text-blue-500 transition-colors"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button
          onClick={() => onStatusChange(task.id, nextStatus[task.status])}
          className={`px-2 py-1 rounded-full text-xs font-medium
                     ${statusColors[task.status]} cursor-pointer
                     hover:opacity-80 transition-opacity`}
        >
          {statusLabels[task.status]}
        </button>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium
                     ${priorityColors[task.priority]}`}
        >
          {priorityLabels[task.priority]}
        </span>
        {task.dueDate && (
          <span className="text-xs text-gray-500">
            Due: {new Date(task.dueDate).toLocaleDateString("en-US")}
          </span>
        )}
      </div>
    </div>
  );
}
