# Skills

Packaged, invocable procedures governed by `policies/skills.md`. Each
subdirectory is one skill: a `SKILL.md` plus any reference material or
scripts it needs.

## Installed Pact Core Skills

| Skill | Trigger | MCP Dependency |
| --- | --- | --- |
| `repo-audit/` | "audit this repo", onboarding to an unfamiliar codebase, pre-bootstrap review | `semgrep`, optional `github` |
| `security-review/` | task flagged Security per `agents/registry.md`, "security review", pre-merge check on a sensitive-surface change | `semgrep` |
| `pr-description/` | a scoped diff is complete and ready to open or update a pull request | `github` |
| `vercel-frontend/` | React/Vite/Next.js frontend work & Vercel deployment inspection | `vercel`, `context7`, optional `chrome-devtools` |
| `fastify-backend/` | Fastify routes, JSON Schema validation, plugin encapsulation | `context7` |
| `prisma-orm/` | Prisma schema modeling, migration safety, query optimization | `prisma`, `context7` |
| `token-efficiency/` | Input/output token reduction via `pact resolve`, `codegraph`, `context-mode`, profile pruning, and terse outputs | `codegraph`, `context-mode` |
| `cloudflare/` | Cloudflare edge deployment, Workers/Pages, DNS, WAF security, CDN caching, rate limiting | `cloudflare` |
| `production-readiness/` | Comprehensive operational audit: health checks, graceful shutdown, timeouts, pooling, logging, error boundaries, rollback | `sentry`, optional `cloudflare` |
| `web-animation/` | Living UI motion, micro-interactions, magnetic buttons, spring transitions, exit animations | `chrome-devtools`, optional `context7` |
| `rederive/` | Socratic learning & architecture derivation from first principles, `/rederive`, AI codebase comprehension | `codegraph`, `context-mode` |
| `redrive/` | Alias for `rederive`: Socratic learning & architecture derivation from first principles, `/redrive` | `codegraph`, `context-mode` |

## Imported Generalized Skills (`skills-lock.json`)

| Skill | Domain | Source |
| --- | --- | --- |
| `agent-browser/` | Browser automation & verification | `vercel-labs/agent-browser` |
| `banner-design/` | Hero, social, and marketing banner design | `skills-lock.json` |
| `brand/` | Brand voice, visual identity, tokens | `skills-lock.json` |
| `design/` | Brand identity, tokens, UI styling, logos | `skills-lock.json` |
| `design-system/` | Token architecture & component specs | `skills-lock.json` |
| `fastify-best-practices/` | Fastify Node.js API best practices | `mcollina/skills` |
| `frontend-design/` | Intentional frontend UI engineering | `anthropics/skills` |
| `prisma-cli/` | Prisma ORM CLI command reference | `prisma/skills` |
| `prisma-client-api/` | Prisma Client query & filter API | `prisma/skills` |
| `prisma-compute/` | Prisma Compute hosting & deployment | `prisma/skills` |
| `prisma-database-setup/` | Prisma database provider setup | `prisma/skills` |
| `prisma-driver-adapter-implementation/` | Prisma 7 SQL driver adapters | `prisma/skills` |
| `prisma-mongodb-upgrade/` | Prisma MongoDB migration decision guide | `prisma/skills` |
| `prisma-postgres/` | Prisma Postgres operations | `prisma/skills` |
| `prisma-postgres-setup/` | New Prisma Postgres connection setup | `prisma/skills` |
| `prisma-upgrade-v7/` | Prisma ORM v6 to v7 migration guide | `prisma/skills` |
| `redesign-existing-projects/` | Auditing and upgrading existing UIs | `leonxlnx/taste-skill` |
| `rederive/` | Socratic codebase learning & reverse engineering | `EricJujianZou/rederive` |
| `redrive/` | Socratic codebase learning alias for rederive | `EricJujianZou/rederive` |
| `shadcn/` | shadcn/ui component management | `shadcn-ui/ui` |
| `slides/` | HTML presentation generation | `skills-lock.json` |
| `ui-styling/` | Accessible shadcn/ui + Tailwind styling | `skills-lock.json` |
| `ui-ux-pro-max/` | Cross-platform UI/UX design intelligence | `skills-lock.json` |
| `vercel-react-best-practices/` | React & Next.js performance rules | `vercel-labs/agent-skills` |

## Placement Per Harness

A skill here is the canonical source. Run `pact sync` (`npm run sync`) to
compile into target harnesses (`--targets all` for Antigravity, Claude Code,
Codex CLI, and OpenCode) or serve via `pact mcp` (`pact_list_skills`,
`pact_load_skill`):

- Antigravity CLI: project-local `.agents/skills/<name>/` (synced from
  `skills/` via `npm run sync`), `~/.gemini/antigravity-cli/skills/<name>/`
  (CLI-only), or `~/.gemini/skills/<name>/` (shared across Antigravity
  tools).
- Claude Code: `.claude/skills/<name>/` at the project root, or a
  user-level skills directory for cross-project use.
- Codex CLI: `.agents/skills/<name>/`, `.codex/skills.md`, and
  `pact_load_skill` over `pact mcp` (`harnesses/codex.md` §1, §4).
- OpenCode: `pact_load_skill` via `pact mcp` alongside `harnesses/opencode.md`.

Do not add a skill directory here without recording it above and in
`skills-lock.json` (for external imports), per `policies/skills.md` §6–7.
