# Contribution Guide

Thanks for your interest in contributing to TaskFlow! This guide explains how to contribute efficiently.

## Environment Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/taskflow.git
   cd taskflow
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Configure the environment:
   ```bash
   cp .env.example .env
   mkdir -p data
   ```
5. Check that everything works:
   ```bash
   npm run build
   npm run lint
   npm test
   ```

## Workflow

1. Create a branch from `main`:
   ```bash
   git checkout -b feature/my-feature
   ```
2. Make your changes
3. Run the tests:
   ```bash
   npm test
   ```
4. Compile to check types:
   ```bash
   npm run build
   ```
5. Commit your changes:
   ```bash
   git commit -m "feat: feature description"
   ```
6. Push and open a Pull Request

## Commit Conventions

We use Conventional Commits:

| Prefix | Use |
|--------|-----|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation change |
| `style:` | Formatting (no logic change) |
| `refactor:` | Code refactoring |
| `test:` | Add or fix tests |
| `chore:` | Maintenance, dependencies, configs |

## Code Standards

### TypeScript
- Always type explicitly (no `any`)
- Use `camelCase` for functions and variables
- Use `PascalCase` for types and interfaces
- Imports with the `.js` extension (NodeNext)
- Double quotes, semicolons required

### Security
- SQL queries always parameterized
- Validate and sanitize all user input
- Never commit secrets
- Check ownership before returning data

### Tests
- Unit tests for business logic
- Integration tests for API endpoints
- Descriptive test names in English

## PR Structure

Include in your PR:
- A clear description of what was done
- The motivation for the change
- How to test the changes
- Screenshots (if there are visual changes)

## Reporting Bugs

When reporting a bug, include:
- Expected vs. actual behavior
- Steps to reproduce
- Node.js version and OS
- Relevant logs

## Using Claude Code

This project was built with Claude Code. We recommend using it to contribute:

```bash
# Install
npm install -g @anthropic-ai/claude-code

# Start in the project directory
cd taskflow
claude

# Examples of useful prompts:
# "Add tests for the POST /api/templates endpoint"
# "Review the security of packages/api/src/routes/auth.ts"
# "Create a React component to display recurring tasks"
```

The `CLAUDE.md` file at the project root contains all conventions and rules.
