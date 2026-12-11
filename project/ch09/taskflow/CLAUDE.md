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

## Commands
- `npm start` — starts the server
- `npm run dev` — watch mode
- `npm run build` — compiles to dist/
- `npm test` — runs the tests

## Architecture
- `src/api/server.ts` — Express setup and route registration
- `src/api/routes/` — Express routers (taskRoutes, authRoutes, commentRoutes)
- `src/api/middleware/` — middleware (JWT auth)
- `src/models/` — Zod schemas and TypeScript types
- `src/repositories/` — SQLite data access
- `src/services/` — business logic
- `src/db/` — database configuration

## Skills
- `/generate-endpoint` — generates a complete REST endpoint (`.claude/skills/generate-endpoint/SKILL.md`)
- `/add-model` — creates a Zod model and SQLite repository (`.claude/skills/add-model/SKILL.md`)
- `/review-api` — reviews the API against REST best practices (`.claude/skills/review-api/SKILL.md`)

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
