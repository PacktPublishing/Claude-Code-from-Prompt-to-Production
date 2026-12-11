import { useState, useEffect } from "react";
import { api } from "../utils/api";

interface TaskStats {
  byStatus: { status: string; count: number }[];
  byPriority: { priority: string; count: number }[];
  completedLast7Days: number;
  completionRate: number;
  averageCompletionTimeHours: number;
  total: number;
}

interface RecentTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "#6b7280",
  "in-progress": "#3b82f6",
  done: "#10b981",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  "in-progress": "In Progress",
  done: "Done",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "#6b7280",
  medium: "#f59e0b",
  high: "#ef4444",
};

export function Dashboard() {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          api.get<TaskStats>("/api/tasks/stats"),
          api.get<RecentTask[]>("/api/tasks"), // newest first
        ]);
        if (statsRes.status === 200) {
          setStats(statsRes.data);
        }
        setRecentTasks((tasksRes.data ?? []).slice(0, 5));
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center text-red-500 mt-8">
        Error loading statistics.
      </div>
    );
  }

  const getStatusCount = (status: string): number => {
    return stats.byStatus.find((s) => s.status === status)?.count ?? 0;
  };

  const todoCount = getStatusCount("pending");
  const inProgressCount = getStatusCount("in-progress");
  const doneCount = getStatusCount("done");
  const progressPercent = stats.total > 0
    ? Math.round((doneCount / stats.total) * 100)
    : 0;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Counter cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total" value={stats.total} color="#6366f1" />
        <StatCard title="Pending" value={todoCount} color={STATUS_COLORS.pending} />
        <StatCard title="In Progress" value={inProgressCount} color={STATUS_COLORS["in-progress"]} />
        <StatCard title="Done" value={doneCount} color={STATUS_COLORS.done} />
      </div>

      {/* Overall progress bar */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-3">
          Overall Progress
        </h2>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="h-4 rounded-full transition-all duration-500"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: "#10b981",
            }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {progressPercent}% complete ({doneCount} of {stats.total})
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Distribution by status */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Distribution by Status
          </h2>
          <PieChart
            data={stats.byStatus.map((s) => ({
              label: STATUS_LABELS[s.status] ?? s.status,
              value: s.count,
              color: STATUS_COLORS[s.status] ?? "#9ca3af",
            }))}
            total={stats.total}
          />
        </div>

        {/* Metrics */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Metrics
          </h2>
          <div className="space-y-4">
            <MetricRow
              label="Completed (last 7 days)"
              value={String(stats.completedLast7Days)}
            />
            <MetricRow
              label="Completion rate"
              value={`${Math.round(stats.completionRate * 100)}%`}
            />
            <MetricRow
              label="Average completion time"
              value={`${stats.averageCompletionTimeHours.toFixed(1)}h`}
            />
            <MetricRow
              label="Distribution by priority"
              value=""
            />
            {stats.byPriority.map((p) => (
              <div key={p.priority} className="flex items-center ml-4">
                <span
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: PRIORITY_COLORS[p.priority] ?? "#9ca3af" }}
                />
                <span className="text-sm text-gray-600 capitalize">{p.priority}</span>
                <span className="text-sm text-gray-800 font-medium ml-auto">{p.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent tasks */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          Recent Tasks
        </h2>
        {recentTasks.length === 0 ? (
          <p className="text-gray-500">No tasks yet.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {recentTasks.map((task) => (
              <li key={task.id} className="py-3 flex items-center justify-between">
                <div>
                  <span className="text-gray-900 font-medium">{task.title}</span>
                  <span
                    className="ml-2 px-2 py-0.5 text-xs rounded-full text-white"
                    style={{ backgroundColor: STATUS_COLORS[task.status] ?? "#9ca3af" }}
                  >
                    {STATUS_LABELS[task.status] ?? task.status}
                  </span>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded capitalize"
                  style={{ color: PRIORITY_COLORS[task.priority] ?? "#6b7280" }}
                >
                  {task.priority}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// --- Sub-components ---

function StatCard({ title, value, color }: { title: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-lg shadow p-6 border-l-4" style={{ borderLeftColor: color }}>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-3xl font-bold" style={{ color }}>{value}</p>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-sm font-semibold text-gray-800">{value}</span>
    </div>
  );
}

function PieChart({
  data,
  total,
}: {
  data: { label: string; value: number; color: string }[];
  total: number;
}) {
  if (total === 0) {
    return <p className="text-gray-400 text-center py-8">No data</p>;
  }

  // CSS-only pie chart using conic-gradient
  let cumulative = 0;
  const gradientParts = data.map((d) => {
    const start = cumulative;
    const percent = (d.value / total) * 100;
    cumulative += percent;
    return `${d.color} ${start}% ${cumulative}%`;
  });

  const gradient = `conic-gradient(${gradientParts.join(", ")})`;

  return (
    <div className="flex items-center gap-6">
      <div
        className="w-32 h-32 rounded-full flex-shrink-0"
        style={{ background: gradient }}
      />
      <div className="space-y-2">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: d.color }}
            />
            <span className="text-sm text-gray-600">{d.label}</span>
            <span className="text-sm font-semibold text-gray-800">
              {d.value} ({Math.round((d.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
