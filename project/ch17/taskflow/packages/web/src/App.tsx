import { useState } from "react";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { apiClient } from "./api/client";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    apiClient.isAuthenticated()
  );

  if (!isAuthenticated) {
    return <LoginPage onAuthSuccess={() => setIsAuthenticated(true)} />;
  }

  return <DashboardPage onLogout={() => setIsAuthenticated(false)} />;
}
