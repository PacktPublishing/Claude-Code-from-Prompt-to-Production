export interface AgentConfig {
  apiUrl: string;
  token: string;
  models: {
    orchestrator: string;
    researcher: string;
    reporter: string;
  };
}

interface ConfigOverrides {
  apiUrl?: string;
  token?: string;
}

export function getConfig(overrides?: ConfigOverrides): AgentConfig {
  const apiUrl = overrides?.apiUrl
    ?? process.env.TASKFLOW_API_URL
    ?? "http://localhost:3000";

  const token = overrides?.token
    ?? process.env.TASKFLOW_TOKEN
    ?? "";

  if (!token) {
    console.warn(
      "Warning: no token provided. Use --token or set TASKFLOW_TOKEN.\n" +
      "Some features may not work.\n"
    );
  }

  return {
    apiUrl,
    token,
    models: {
      orchestrator: process.env.CLAUDE_MODEL_ORCHESTRATOR ?? "claude-opus-5-5",
      researcher: process.env.CLAUDE_MODEL_RESEARCHER ?? "claude-haiku-5-5",
      reporter: process.env.CLAUDE_MODEL_REPORTER ?? "claude-sonnet-5-5",
    },
  };
}
