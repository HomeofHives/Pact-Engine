---
name: fastify-backend
description: Fastify backend API development covering route modularization, JSON Schema validation, plugin encapsulation, structured logging, and auth/error boundaries via Context7 MCP.
---

# Skill: Fastify Backend

## Trigger

- Creating or modifying Fastify HTTP routes, plugins, hooks, serialization schemas, or error handlers
- "add fastify endpoint" / "refactor fastify plugin"

## Scope

Covers Fastify server architecture, request/response JSON Schema validation, encapsulation, and API security boundaries. Does not manage ORM schema migrations directly — hand off database changes to `prisma-orm/`.

## Procedure

1. Run `docs/capability-discovery.md` §5 discovery and read existing Fastify entrypoints, plugin registrations (`fastify.register`), and shared schemas (`AGENTS.md` §6).
2. If `context7` MCP (`plugins/context7/plugin.json`) is `AVAILABLE`, verify exact Fastify version APIs (`fastify@4` vs `fastify@5`) before editing hooks or plugins.
3. Define strict JSON Schema (`schema: { body, querystring, params, response }`) for every new/changed route (`AGENTS.md` §12–13) and preserve structured error shapes without leaking stack traces.
4. Keep route handlers thin and delegate data access to dedicated service/repository modules (`memories/global/engineering-principles.md`).
5. Run route integration tests (`fastify.inject(...)`) and security review (`security-review/` when touching auth/input boundaries) per `AGENTS.md` §14.

## Boundaries

- Never register unvalidated wildcard CORS, bypass auth `onRequest`/`preHandler` hooks, or log Authorization headers/secrets (`AGENTS.md` §12).
- Do not introduce competing HTTP frameworks alongside Fastify (`AGENTS.md` §8).

## Outputs

Changed routes/plugins/schemas, exact `fastify.inject` / test validation output, and API contract or risk notes (`AGENTS.md` §24).
