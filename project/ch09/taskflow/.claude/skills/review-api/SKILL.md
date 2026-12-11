---
name: review-api
description: Reviews API endpoints checking REST best practices
allowed-tools: Read, Glob, Grep
---

# Review REST API

Analyze the endpoints in `src/api/routes/` checking:

## Naming
- Do URLs use plural nouns? (/tasks, /comments)
- Do they avoid verbs in the URL? (not /getTasks, but GET /tasks)
- Do they use kebab-case for compound paths?

## Status Codes
- Does GET return 200?
- Does POST return 201?
- Does PUT/PATCH return 200?
- Does DELETE return 204?
- Does not found return 404?
- Does validation failure return 400 or 422?
- Does unauthenticated return 401?
- Does unauthorized return 403?

## Validation
- Is all input validated before processing?
- Are Zod schemas used consistently?
- Do validation errors return useful messages?

## Security
- Do sensitive endpoints require authentication?
- Are passwords never returned in responses?
- Do JWT tokens have expiration?
- Is rate limiting configured?

## Consistency
- Is the response format uniform (always JSON)?
- Do field names follow camelCase?
- Is pagination implemented for listings?
- Do error responses have a standard format?

Generate a report with:
1. Issues found (with severity)
2. Improvement suggestions
3. Corrected code examples
