# Contributing to Digiink Travel CRM

Thank you for contributing. Follow the workflow and checks below to keep changes clean, secure, and compatible with CI.

## Development Workflow

1. Branch from `main` using a descriptive prefix (`feat/`, `fix/`, `sec/`, `test/`, `docs/`, `ci/`, `chore/`).
2. Keep each pull request focused on one cohesive improvement.
3. Never commit `.env` files, API keys, credentials, database dumps, or `__pycache__/` artifacts.

## Local Verification

### Backend (`backend/`)

```bash
cd backend
npm ci
npx prisma validate --schema=prisma/schema.prisma
npm run prisma:generate
npm run build
npm test
```

### Frontend (`frontend/`)

```bash
cd frontend
npm ci
npm run build
```

## Testing Standards

- Add focused Vitest (`*.test.ts`) unit tests next to the module under test for new logic, bug fixes, and security guards.
- Mock Prisma and external services cleanly in unit tests so `npm test` runs deterministically without external databases.

## Security Guidelines

- Always scope tenant queries by `req.clientId`.
- Use `crypto.randomInt()` (not `Math.random()`) for security-sensitive values.
- Validate upload paths so they cannot escape `uploadsDirectory`.
