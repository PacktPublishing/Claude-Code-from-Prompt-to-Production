---
name: add-model
description: Creates a new data model with Zod types and SQLite repository
allowed-tools: Read, Write, Glob, Bash
---

# Create New Model

Argument: model name and its fields (e.g., Comment - content:string, taskId:string).

## 1. Analyze existing models

Read the files in `src/models/` to maintain consistency.

## 2. Create the model file

In `src/models/{name}.ts`:
- Define the Zod schema with all fields
- Export inferred types
- Include creation and update schemas
- Add default fields: id, createdAt, updatedAt

## 3. Create the repository

In `src/repositories/{name}Repository.ts`:
- initTable() function with CREATE TABLE IF NOT EXISTS
- Complete CRUD methods
- Use the pattern from existing repositories

## 4. Validate

Run `npm run build` to verify compilation.
