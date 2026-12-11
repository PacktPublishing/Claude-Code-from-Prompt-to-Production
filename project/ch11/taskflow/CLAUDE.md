# TaskFlow

Task manager with a REST API in TypeScript/Node.js.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 22+
- Express 4 for the REST API
- better-sqlite3 for persistence
- Zod for input validation
- JWT for authentication
- bcryptjs for password hashing
- express-rate-limit for rate limiting
- prettier for formatting

## Commands
- `npm start` — starts the server
- `npm run dev` — watch mode
- `npm run build` — compiles to dist/
- `npm test` — runs the tests
- `npm run format` — formats code with prettier
- `npm run typecheck` — checks types without compiling

## Architecture
- `src/api/server.ts` — Express setup and route registration
- `src/api/routes/` — Express routers (taskRoutes, authRoutes, commentRoutes)
- `src/api/middleware/` — middleware (JWT auth, rate limiting)
- `src/models/` — Zod schemas and TypeScript types
- `src/repositories/` — SQLite data access
- `src/services/` — business logic
- `src/db/` — database configuration and migration runner
- `src/db/migrations/` — versioned migration scripts
- `src/services/notificationService.ts` — in-memory task notifications
- `mcp-server/` — custom MCP server (list_tasks, create_task, update_task, delete_task), configured in `.mcp.json`

## Skills
- `/generate-endpoint` — generates a complete REST endpoint (`.claude/skills/generate-endpoint/SKILL.md`)
- `/add-model` — creates a Zod model and SQLite repository (`.claude/skills/add-model/SKILL.md`)
- `/review-api` — reviews the API against REST best practices (`.claude/skills/review-api/SKILL.md`)

## Configured Hooks
- **Auto-format**: Prettier runs after every .ts/.json edit
- **Security**: Destructive commands are blocked
- **Context**: Git branch and status are injected at session start
- **TypeScript**: Type checking after every write

## Conventions
- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with the `.js` extension (required by NodeNext)
- Parameterized SQL queries (never concatenate)
- Zod validation on all input
- Double-quoted strings
- Semicolons required

## Rules
- DO NOT use `any` — always type explicitly
- DO NOT return passwords in API responses
- DO NOT concatenate values into SQL queries
- ALWAYS validate input with Zod before processing
- ALWAYS use the auth middleware on protected routes
- ALWAYS create a migration for database schema changes
