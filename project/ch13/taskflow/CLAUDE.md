# TaskFlow

Full-stack task manager built with TypeScript.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 20+
- Monorepo with npm workspaces

## Structure
- `packages/shared/` — shared TypeScript types
- `packages/api/` — Express REST API with SQLite and JWT
- `packages/web/` — React + Vite + Tailwind CSS frontend

## Commands
- `npm run dev` — start every package in dev mode
- `npm run build` — build every package
- `npm run lint` — lint every package
- `npm run test` — run tests in every package

## Conventions
- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with the `.js` extension (required by NodeNext) in the backend
- Prefer pure functions; isolate side effects
- Use the `node:` prefix for built-in modules (node:crypto, node:fs)
- Double-quoted strings
- Semicolons required
- React components as named exported functions
- Tailwind CSS for styling (no CSS modules)

## Rules
- DO NOT add external libraries without a justified need
- DO NOT use `any` — always type explicitly
- DO NOT mix business logic with presentation logic
- Shared types MUST live in packages/shared
