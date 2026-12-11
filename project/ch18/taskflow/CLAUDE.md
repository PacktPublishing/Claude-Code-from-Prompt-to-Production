# TaskFlow

Full-stack task manager with AI agents, written in TypeScript.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 22+
- Monorepo with npm workspaces
- Husky for git hooks
- Commitlint for conventional commits
- GitHub Actions for CI/CD
- Docker for packaging

## Structure
- `packages/shared/` — shared TypeScript types
- `packages/api/` — Express REST API with SQLite and JWT (`src/app.ts` builds the app, `src/server.ts` starts it)
- `packages/web/` — React + Vite + Tailwind CSS frontend (task list + statistics dashboard)
- `packages/agent/` — DevOps agent built with the Claude Agent SDK (orchestrator + researcher/reporter subagents)
- `.husky/` — git hooks (pre-commit, commit-msg)
- `.github/workflows/` — CI, automated PR review, issue-to-PR automation
- `Dockerfile` / `Dockerfile.web` / `docker-compose.yml` — containerization

## Commands
- `npm run dev` — start all packages in dev mode
- `npm run build` — build all packages
- `npm run lint` — lint all packages
- `npm run test` — run tests in all packages
- `docker compose up` — run the full stack with Docker
- `npm run agent -- report --period week` — generate the weekly report
- `npm run agent -- categorize` — auto-categorize tasks without labels
- `npm run agent -- overdue` — check overdue tasks

## Conventions
- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with `.js` extension (required by NodeNext) in the backend
- Prefer pure functions; isolate side effects
- Use the `node:` prefix for built-in modules
- Double-quoted strings
- Semicolons required
- React components as named exported functions
- Tailwind CSS for styling
- Conventional commits: feat|fix|docs|refactor|test|chore(scope): message

## CI Standards
- Always run `npm test` before committing
- Use conventional commits
- PRs must have a clear description
- Tests are mandatory for new features

## CI/CD
- Push to main or PR: lint, test, and build run automatically (`ci.yml`)
- PRs are reviewed automatically by Claude Code (`pr-review.yml`)
- Issues labeled "claude" are implemented automatically (`issue-to-pr.yml`)
- Multi-stage Docker build for deployment

## Rules
- DO NOT use external libraries without justified need
- DO NOT use `any` — always type explicitly
- DO NOT mix business logic with presentation logic
- DO NOT commit secrets or .env files
- Shared types MUST live in packages/shared
- Commits MUST follow conventional commits

## AI Agent
- `packages/agent` is a client of the API: it calls `/api/tasks` and `/api/labels` with a JWT
- Models: Opus for planning/consolidation, Haiku for research/categorization, Sonnet for reports
- All SDK calls go through the `claude()` helper in `packages/agent/src/utils/claude.ts`
- Retries with exponential backoff (`utils/retry.ts`)

## Security
- Secrets and settings come from `packages/api/src/config/env.ts` (copy `.env.example` to `.env`)
- Access tokens expire in 15 minutes; refresh tokens (7 days) are stored in `refresh_tokens` and rotated on `POST /api/auth/refresh`
- Helmet, restrictive CORS, input sanitization, audit logging, and rate limiting are configured in `app.ts`
- ALWAYS use parameterized queries (`db.prepare(...).run(?)`)
- NEVER read or commit `.env`, keys, or the `data/` directory

## TaskFlow 2.0 (Chapter 18)
- `GET /api/tasks/stats`, `/api/templates` (CRUD + `POST /from-template/:templateId`), `GET /api/tasks/recurring`, `PATCH /api/tasks/recurring/:id/complete`
- Schema changes live in `packages/api/src/config/migrations.ts` (`migrateV2`, called at the end of `initDatabase()`); keep migrations idempotent
- Specific `/api/tasks/*` routers must be mounted before the generic `/api/tasks` router in `app.ts`
