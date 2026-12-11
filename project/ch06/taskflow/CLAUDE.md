# TaskFlow

Command-line task manager in TypeScript/Node.js.

## Stack
- TypeScript 5.4+ with ES Modules
- Node.js 22+
- tsx for direct execution
- chalk for colored output
- Vitest for tests
- ESLint + Prettier for code quality

## Commands
- `npm start` — runs the app
- `npm run dev` — watch mode
- `npm run build` — compiles to dist/
- `npm test` — runs the tests (Vitest)
- `npm run test:watch` — tests in watch mode
- `npm run lint` — checks for issues with ESLint
- `npm run format` — formats with Prettier

## Architecture
- `src/cli/` — commands and user interaction
- `src/config/` — configuration system (AppConfig)
- `src/errors/` — custom error classes
- `src/models/` — data interfaces and types
- `src/services/` — business logic and validation
- `src/storage/` — JSON file persistence
- `src/utils/` — utilities (display, formatting)
- `src/index.ts` — entry point

## Conventions
- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with .js extension (required by NodeNext)
- Prefer pure functions; isolate side effects
- Use node: prefix for native modules (node:crypto, node:fs)
- Strings with double quotes
- Semicolons required
- Tests live next to the file under test (*.test.ts)

## Rules
- DO NOT use external libraries without justified need
- DO NOT use any — always type explicitly
- DO NOT mix business logic with presentation logic
- ALWAYS write tests for new features
- ALWAYS validate inputs in the service layer
- App configuration lives in src/config/appConfig.ts
- Custom errors live in src/errors/
