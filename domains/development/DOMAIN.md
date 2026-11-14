# Domain: Development

## Purpose & Scope

The Development Domain contains all backend frameworks, API routing, database schema modeling, migration lifecycle, and frontend component composition tools in Pact-Engine.

## Assigned Roles (`agents/registry.md`)

- **Primary:** `developer`
- **Supporting:** `architect`

## Skills in this Domain

| Skill | Description | Location |
| :--- | :--- | :--- |
| `fastify-backend` | Fastify route modularization, schema validation, plugin encapsulation | `skills/fastify-backend/SKILL.md` |
| `fastify-best-practices` | Fastify server patterns, hooks, Pino logging, performance | `skills/fastify-best-practices/SKILL.md` |
| `prisma-orm` | Prisma schema modeling, safe migrations, typed query optimization | `skills/prisma-orm/SKILL.md` |
| `prisma-cli` | Prisma CLI workflow reference (`migrate`, `generate`, `studio`) | `skills/prisma-cli/SKILL.md` |
| `prisma-client-api` | Prisma Client queries, filters, CRUD, `$transaction` | `skills/prisma-client-api/SKILL.md` |
| `prisma-database-setup` | Multi-provider database setup (Postgres, MySQL, SQLite, MongoDB) | `skills/prisma-database-setup/SKILL.md` |
| `prisma-driver-adapter-implementation` | Prisma 7 SQL driver adapter implementation | `skills/prisma-driver-adapter-implementation/SKILL.md` |
| `prisma-postgres` | Prisma Postgres operations and management API | `skills/prisma-postgres/SKILL.md` |
| `prisma-postgres-setup` | New Prisma Postgres database provisioning | `skills/prisma-postgres-setup/SKILL.md` |
| `prisma-upgrade-v7` | Prisma ORM v6 to v7 migration guide | `skills/prisma-upgrade-v7/SKILL.md` |
| `prisma-mongodb-upgrade` | Prisma MongoDB migration decision guide | `skills/prisma-mongodb-upgrade/SKILL.md` |
| `prisma-compute` | Prisma Compute hosting and deployment | `skills/prisma-compute/SKILL.md` |
| `vercel-frontend` | React, Vite, Next.js frontend architecture and deployment | `skills/vercel-frontend/SKILL.md` |
| `vercel-react-best-practices` | React & Next.js performance rules from Vercel Engineering | `skills/vercel-react-best-practices/SKILL.md` |

## MCP Plugins & Servers

- **`prisma`** (`plugins/prisma/plugin.json`): Prisma CLI MCP server for schema and DB inspection.
- **`context7`** (`plugins/context7/plugin.json`): Official library/framework documentation lookup.
- **`vercel`** (`plugins/vercel/plugin.json`): Vercel platform, build logs, and project API.

## Compilation Profile

```bash
node bin/pact.js sync --profile development --targets all
```
