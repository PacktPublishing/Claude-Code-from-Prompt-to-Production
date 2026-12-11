---
name: generate-endpoint
description: Generates a new complete REST endpoint with route, Zod validation, and repository
allowed-tools: Read, Write, Edit, Glob, Bash
---

# Generate REST Endpoint

Argument: HTTP method and endpoint path (e.g., POST /api/comments).

Follow these steps to create a new endpoint:

## 1. Analyze existing code

- Read `src/api/routes/` to understand the current pattern
- Read `src/models/` to see how schemas are defined
- Read `src/repositories/` to see the data access pattern

## 2. Create the validation schema

In `src/models/`, create the Zod schema with:
- Creation schema (required fields for POST)
- Update schema (optional fields for PUT/PATCH)
- Exported types inferred from Zod

## 3. Create the repository

In `src/repositories/`, create the repository with:
- Table initialization function (CREATE TABLE IF NOT EXISTS)
- Complete CRUD (create, findById, findAll, update, delete)
- Parameterized queries (never concatenate SQL)

## 4. Create the route

In `src/api/routes/`, create the Express router with:
- Input validation using the Zod schema
- Error handling with try/catch
- Correct status codes (201 for creation, 204 for delete)
- Authentication middleware where needed

## 5. Register the route

Edit `src/api/server.ts` to register the new router.

## 6. Validate

Run `npm run build` to verify it compiles without errors.
