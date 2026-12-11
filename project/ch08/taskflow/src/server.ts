import { startServer } from "./api/server.js";

const port = parseInt(process.env.PORT || "3000", 10);
startServer(port);
