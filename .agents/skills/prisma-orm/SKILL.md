---
name: prisma-orm
description: Prisma ORM schema design, safe migrations, typed query optimization, and connection boundaries using the official Prisma and Context7 MCP servers.
---

# Skill: Prisma ORM

## Trigger

- Editing `prisma/schema.prisma`, creating/inspecting database migrations, or fixing Prisma Client queries
- "update prisma schema" / "create migration" / "fix slow prisma query"

## Scope

Covers Prisma schema modeling, migration safety checks, N+1 query fixes, and transaction boundaries. Does not modify production database data or run destructive resets autonomously.

## Procedure

1. Run `docs/capability-discovery.md` §5 discovery and inspect `prisma/schema.prisma`, existing migrations, and Prisma Client singleton setup (`AGENTS.md` §6).
2. If `prisma` MCP (`plugins/prisma/plugin.json`) is `AVAILABLE`, check migration status (`migrate-status`) before proposing schema changes; if `UNAVAILABLE`, inspect `prisma/migrations/` and run read-only `npx prisma validate`.
3. If `context7` MCP (`plugins/context7/plugin.json`) is `AVAILABLE`, verify Prisma version specifics (e.g. `prisma@6` vs `prisma@7` driver adapters and config).
4. Review queries for `select`/`include` over-fetching, missing indexes on foreign/filter keys, and atomic `$transaction` boundaries where multi-write consistency matters.
5. Validate with `npx prisma validate` and test suite against isolated test DB (`AGENTS.md` §14).

## Boundaries

- Never run `prisma migrate reset`, `prisma db push --force-reset`, or drop columns/tables with live data without explicit human approval (`AGENTS.md` §22).
- Never read or print `DATABASE_URL` credentials into logs, memories, or outputs (`AGENTS.md` §12).

## Outputs

Schema/query changes, migration safety assessment, and exact validation commands run.
