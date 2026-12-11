# TaskFlow v2.0.0

Full-stack task manager built with TypeScript, demonstrating AI-assisted development with Claude Code.

## Overview

TaskFlow is a complete task management application that includes:

- **REST API** with Express.js, SQLite, and JWT authentication
- **Web frontend** with React, Vite, and Tailwind CSS
- **Custom AI agent** using the Claude Agent SDK
- **Production security**: Helmet, CORS, rate limiting, auditing
- **CI/CD pipeline** with GitHub Actions and Docker

## Requirements

- Node.js 22+
- npm 9+

## Quick Start

```bash
# Clone the repository
git clone https://github.com/your-username/taskflow.git
cd taskflow

# Install dependencies
npm install

# Configure the environment
cp .env.example .env
# Edit .env with your values

# Create the data directory
mkdir -p data

# Start in development mode
npm run dev
```

The API will be available at `http://localhost:3000` and the frontend at `http://localhost:5173`.

## Project Structure

```
taskflow/
├── packages/
│   ├── api/            # Express + SQLite backend
│   │   └── src/
│   │       ├── config/      # env.ts, database.ts, migrations.ts (v2: templates, recurrence, indexes)
│   │       ├── middleware/  # Auth, audit, rate limit, sanitize
│   │       ├── routes/      # Auth, tasks, comments, labels, search, export, stats, templates, recurring, health
│   │       ├── app.ts       # Express app with security middleware
│   │       └── server.ts    # initDatabase() + app.listen()
│   ├── web/            # React + Vite frontend
│   │   └── src/
│   │       ├── api/        # Task API client (Chapter 13)
│   │       ├── components/ # TaskList, TaskCard, TaskForm, FilterBar
│   │       ├── pages/      # Dashboard (statistics), DashboardPage (tasks), LoginPage
│   │       └── utils/      # API client with automatic token refresh
│   ├── shared/         # Shared TypeScript types
│   └── agent/          # AI agent (Claude Agent SDK)
├── .github/workflows/  # CI/CD
├── Dockerfile          # Production container
├── Dockerfile.web      # Web container (nginx)
├── docker-compose.yml  # API + web for local runs
├── .claude/            # Claude Code settings, hooks, and subagents
├── CLAUDE.md           # Instructions for Claude Code
└── CONTRIBUTING.md     # Contribution guide
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Starts the API and frontend in development mode |
| `npm run build` | Compiles all packages |
| `npm run lint` | Type-checks all packages |
| `npm test` | Runs all tests |
| `npm run agent -- report` | Runs the DevOps agent (Claude Agent SDK) |
| `docker compose up` | Runs the API and frontend in containers |

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login (returns access + refresh token) |
| POST | `/api/auth/refresh` | Renew the access token |
| POST | `/api/auth/logout` | Logout (invalidates the refresh token) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (status/priority filters) |
| GET | `/api/tasks/:id` | Task details |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Comments, labels, search, and export
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/tasks/:id/comments` | List / add comments |
| GET/POST | `/api/labels` | List / create labels |
| GET/POST | `/api/tasks/:taskId/labels` | List / attach labels to a task |
| DELETE | `/api/tasks/:taskId/labels/:labelId` | Detach a label |
| GET | `/api/tasks/search?q=` | Search tasks |
| GET | `/api/tasks/export?format=json\|csv` | Export tasks |

### Statistics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/stats` | User statistics |

### Templates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/templates` | List templates |
| GET | `/api/templates/:id` | Template details |
| POST | `/api/templates` | Create a template |
| PUT | `/api/templates/:id` | Update a template |
| DELETE | `/api/templates/:id` | Delete a template |
| POST | `/api/templates/from-template/:templateId` | Create a task from a template |

### Recurrence
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/recurring` | List recurring tasks |
| PATCH | `/api/tasks/recurring/:id/complete` | Complete and create the next occurrence |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

## Security

- **Helmet.js**: HTTP security headers (CSP, HSTS, X-Frame-Options, etc.)
- **CORS**: Restricted to the frontend domain
- **Rate Limiting**: 5 attempts/min on login, 3/min on registration
- **JWT**: Access tokens (15min) + refresh tokens (7 days) with rotation
- **Sanitization**: HTML escaping on all inputs
- **Auditing**: Log of every write operation
- **Parameterized queries**: SQL injection prevention
- **Environment validation**: Required variables checked in production

## Docker

```bash
# Build
docker build -t taskflow .

# Run
docker run -p 3000:3000 \
  -e JWT_SECRET=your-secret-key \
  -e JWT_REFRESH_SECRET=another-secret-key \
  -e NODE_ENV=production \
  taskflow
```

## Technologies

| Layer | Technology |
|-------|-----------|
| Language | TypeScript 5.4+ |
| Runtime | Node.js 22+ |
| API | Express 4 |
| Database | SQLite (better-sqlite3) |
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 |
| Authentication | JWT (jsonwebtoken) |
| Security | Helmet, bcryptjs |
| AI | Claude Agent SDK |
| CI/CD | GitHub Actions |
| Container | Docker |

## About the Project

This project was built as part of the book "Mastering Claude Code", demonstrating how to use Anthropic's Claude Code to build complete applications efficiently.

Over 18 chapters, TaskFlow evolved from a simple CLI script into a production full-stack application, covering:

1. Project setup and first steps
2. Data modeling and an interactive CLI
3. Persistence, tests, and refactoring
4. REST API with authentication
5. Web frontend with React
6. Monorepo and E2E tests
7. CI/CD, Docker, and automated code review
8. MCP, AI agents, and extensions
9. Security, performance, and best practices
10. Production features: dashboard, templates, recurrence

## License

MIT
