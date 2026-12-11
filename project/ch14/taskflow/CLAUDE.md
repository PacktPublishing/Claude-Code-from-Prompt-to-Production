# TaskFlow

Full-stack task manager with TypeScript.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 20+
- Monorepo with npm workspaces
- Husky for git hooks
- Commitlint for conventional commits

## Structure
- `packages/shared/` — shared TypeScript types
- `packages/api/` — Express REST API with SQLite and JWT
- `packages/web/` — React + Vite + Tailwind CSS frontend
- `.husky/` — git hooks (pre-commit, commit-msg)

## Commands
- `npm run dev` — start all packages in dev mode
- `npm run build` — build all packages
- `npm run lint` — lint all packages
- `npm run test` — run tests in all packages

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

## Rules
- DO NOT use external libraries without a justified need
- DO NOT use `any` — always type explicitly
- DO NOT mix business logic with presentation logic
- Shared types MUST live in packages/shared
- Commits MUST follow conventional commits
