import { useState } from "react";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { Dashboard } from "./pages/Dashboard";
import { apiClient } from "./api/client";

type View = "tasks" | "dashboard";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    apiClient.isAuthenticated()
  );
  const [view, setView] = useState<View>("dashboard");

  if (!isAuthenticated) {
    return <LoginPage onAuthSuccess={() => setIsAuthenticated(true)} />;
  }

  const tabClass = (tab: View) =>
    `px-4 py-2 text-sm font-medium rounded-md ${
      view === tab
        ? "bg-indigo-600 text-white"
        : "text-gray-600 hover:bg-gray-100"
    }`;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-3 flex gap-2">
          <button className={tabClass("dashboard")} onClick={() => setView("dashboard")}>
            Dashboard
          </button>
          <button className={tabClass("tasks")} onClick={() => setView("tasks")}>
            Tasks
          </button>
        </div>
      </nav>

      {view === "dashboard" ? (
        <Dashboard />
      ) : (
        <DashboardPage onLogout={() => setIsAuthenticated(false)} />
      )}
    </div>
  );
}
