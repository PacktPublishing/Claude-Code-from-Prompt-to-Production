# TaskFlow

Command-line task manager in TypeScript/Node.js.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 22+
- tsx for direct execution
- chalk for colored output

## Commands
- `npm start` — runs the app
- `npm run dev` — watch mode
- `npm run build` — compiles to dist/

## Architecture
- `src/cli/` — commands and user interaction
- `src/config/` — configuration system (AppConfig)
- `src/models/` — data interfaces and types
- `src/services/` — business logic (pure functions when possible)
- `src/storage/` — JSON file persistence
- `src/utils/` — utilities (display, formatting)
- `src/index.ts` — entry point

## Conventions
- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with `.js` extension (required by NodeNext)
- Prefer pure functions; isolate side effects
- Use `node:` prefix for native modules (node:crypto, node:fs)
- Strings with double quotes
- Semicolons required

## Rules
- DO NOT use external libraries without justified need
- DO NOT use `any` — always type explicitly
- DO NOT mix business logic with presentation logic
- App configuration lives in src/config/appConfig.ts (user overrides in ~/.taskflow/config.json)
- Task data lives in data/tasks.json (dataDir in AppConfig)
