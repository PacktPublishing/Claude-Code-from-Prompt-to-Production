# TaskFlow

Task manager with CLI and REST API in TypeScript/Node.js.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 22+
- Express.js for the REST API
- better-sqlite3 for the database
- Zod for data validation
- chalk for colored output
- tsx for direct execution
- Vitest for tests
- ESLint + Prettier for quality

## Commands
- `npm run start:cli` — runs the CLI interface
- `npm run start:api` — starts the REST server (port 3000)
- `npm run dev:api` — REST server in watch mode
- `npm run dev:cli` — CLI in watch mode
- `npm run build` — compiles to dist/
- `npm test` — runs tests (Vitest)
- `npm run lint` — checks for problems with ESLint
- `npm run format` — formats with Prettier

## API Endpoints
- `GET /api/health` — health check
- `GET /api/tasks` — list tasks (query params: status, q)
- `GET /api/tasks/:id` — find a task by ID
- `POST /api/tasks` — create a task (body: title, description?, priority?, dueDate?)
- `PUT /api/tasks/:id` — update a task
- `DELETE /api/tasks/:id` — delete a task

## Architecture
- `src/api/` — Express server, routes, and middleware
- `src/db/` — SQLite initialization
- `src/repositories/` — data access (repository pattern)
- `src/models/` — data interfaces and types
- `src/utils/` — utilities (display, formatting)
- `src/index.ts` — CLI entry point
- `src/server.ts` — API entry point

## Conventions
- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with the `.js` extension (required by NodeNext)
- Prefer pure functions; isolate side effects
- Use the `node:` prefix for built-in modules
- Double-quoted strings
- Semicolons required
- Prepared statements for SQL queries
- Tests live next to the file under test (*.test.ts)

## Rules
- DO NOT use `any` — always type explicitly
- DO NOT mix business logic with presentation logic
- DO NOT access the database outside the repository
- All API input must be validated with Zod
- API errors must use AppError/NotFoundError
