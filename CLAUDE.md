# CLAUDE.md

Guidance for Claude Code working in this repo. Keep it short; update when conventions change.

## What this is

A small CRM used as the vehicle for the Teamit GenAI Pro Certification labs. The product brief lives in `PRODUCT_BRIEF.md`; the domain in `DOMAIN_MODEL.md`; the architecture in `ARCHITECTURE.md`; the slice plan in `BUILD_PLAN.md`. Read those before making non-trivial changes.

## Stack

- Fastify v5 on Node ≥20, TypeScript (ESM, `"type": "module"`)
- Runner: `tsx` (watch in dev)
- Tests: Vitest
- Lint: ESLint v9 (flat config, `eslint.config.js`)
- Typecheck: `tsc --noEmit`

## Folders

- `src/index.ts` — process entry; reads `PORT` (default 3000) and `HOST`, starts the server
- `src/server.ts` — `buildServer()`; registers routes and exposes `GET /health`
- `src/routes/` — one file per resource, registered in `server.ts`
- `tests/` — Vitest specs, colocated by feature (`*.spec.ts`)
- `seeds/` — synthetic JSON fixtures (no real data; see `PRODUCT_BRIEF.md` privacy rules)
- `scripts/` — lab helpers and the `pre-commit.sample`
- `.claude/` — skills, settings, `launch.json` for the preview server

## Dev loop

- `npm run dev` — start the API in watch mode (port 3000)
- `npm test` — run Vitest once
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`

Use `.claude/launch.json` + the preview tool to start the server, not raw shell.

## UI conventions

API-only on day one. There is no frontend in this repo yet. When a UI is added, this section gets the conventions; until then, do not invent UI structure.

## Off-limits

Never read, write, or commit:

- `.env`, `.env.*` (except `.env.example`)
- `secrets/` and anything inside it
- `node_modules/`, `dist/`, `coverage/`
- Any file claiming to be a production config (e.g. `*.prod.*`, `config/production.*`) — this repo is lab-only and has no production environment

If you find credentials, real customer data, or anything that looks like production configuration, stop and flag it instead of editing.

## Data rules

- Fixtures under `seeds/` are synthetic only.
- Forbidden-in-UI fields (e.g. invoice amounts) are tracked in `DOMAIN_MODEL.md` and must not appear in any rendered output, summary, or AI answer.
