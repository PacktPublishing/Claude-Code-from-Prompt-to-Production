import { app } from "./app.js";
import { env } from "./config/env.js";
import { initDatabase } from "./config/database.js";

initDatabase();

app.listen(env.port, () => {
  console.log(`[SERVER] TaskFlow API v1.6.0 running on port ${env.port}`);
  console.log(`[SERVER] Environment: ${env.nodeEnv}`);
  console.log(`[SERVER] CORS origin: ${env.corsOrigin}`);
  console.log(`[SERVER] Health check: http://localhost:${env.port}/api/health`);
});
