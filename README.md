# Pact

Contract-driven context scoping, runtime guardrails, and multi-harness governance for AI coding agents.

Zero runtime dependencies. Works with Antigravity, Claude Code, Codex CLI, OpenCode, and any MCP-compatible coding agent.

## Quickstart

Bootstrap Pact into any repository:

```bash
npx pact-cli init
```

Or run locally from this checkout:

```bash
npm run doctor             # or node bin/pact.js doctor
npm run check              # or node bin/pact.js check
node bin/pact.js init /path/to/repo
node bin/pact.js resolve "fix auth middleware bug"
```

## Functional Domains

Pact organizes all installed skills, plugins, and MCP endpoints into purpose-driven functional domains under `domains/`. This modular architecture prevents context window saturation by compiling only the tools relevant to the active task.

| Domain | Focus | Key Roles | Primary Skills | MCP Plugins | Shortcut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`development/`** | Fastify backend, Prisma ORM, Next.js/Vite frontend | `developer`, `architect` | `fastify-backend`, `prisma-orm`, `vercel-frontend` | `prisma`, `context7`, `vercel` | `npm run dev` |
| **`cybersecurity/`** | Static vulnerability analysis, OWASP audits, secret isolation | `security`, `reviewer` | `security-review`, `repo-audit` | `semgrep`, `cloudflare`, `pact-governance` | `npm run sec` |
| **`ai-ml/`** | AST symbol indexing, sandbox execution, token reduction, Socratic derivation | `architect`, `developer` | `token-efficiency`, `agent-browser`, `rederive` (or `redrive`) | `codegraph`, `context-mode`, `playwright`, `firecrawl` | `npm run ai` |
| **`production/`** | Health probes (`/healthz`, `/readyz`), graceful shutdown, cloud infra, crash triage | `architect`, `developer`, `security` | `production-readiness`, `cloudflare`, `pr-description` | `cloudflare`, `sentry`, `vercel`, `github` | `npm run prod` |
| **`design/`** | Living UI motion, micro-interactions, design systems, tokens | `designer`, `developer` | `web-animation`, `frontend-design`, `shadcn`, `ui-styling` | `chrome-devtools`, `context7` | `npm run design` |

Switch active profiles instantly across all harnesses:

```bash
# Target-specific domain shortcuts
npm run dev        # or node bin/pact.js dev
npm run sec        # or node bin/pact.js sec
npm run ai         # or node bin/pact.js ai
npm run prod       # or node bin/pact.js prod
npm run design     # or node bin/pact.js design
npm run full       # or node bin/pact.js full (full suite)
```

## Core Commands

| Command | Purpose |
| :--- | :--- |
| `pact init [dir]` | Detects stack, scaffolds `AGENTS.md`, project memory, `.ai/context-manifest.yml`, and harness configs without clobbering existing files. |
| `pact sync` | Compiles canonical `skills/` and `plugins/` into harnesses (`--targets all\|antigravity,claude,codex,opencode`, `--scope project\|global`, `--mode compiled\|gateway`, `--profile`). |
| `pact dev` / `sec` / `ai` / `prod` / `design` / `full` | Profile shortcuts: compiles only that domain's MCP servers and skills to all harnesses. |
| `pact plugin <action>` | Manage plugin bundles and provenance (`list`, `enable`, `disable`, `verify`). |
| `pact skill <action>` | Manage and validate Pact skills (`list`, `enable`, `disable`, `validate`). |
| `pact resolve "<task>"` | Deterministic local Context Resolver (Stages 1–6) emitting a bounded `context-manifest` and token estimate. |
| `pact doctor` | Checks runtime tools (`node`, `git`, `docker`, `uvx`), env var presence (names only), `.env` gitignore safety, and stale >90-day memories. |
| `pact check` | CI integrity gate: zero-byte files, broken doc links, skill frontmatter, mirror parity, provenance, and `@latest` pin bans. |
| `pact mcp` | Starts `pact-governance` stdio MCP server + skill bridge (`pact_list_skills`, `pact_load_skill`, `pact_list_plugins`); pass `--gateway` to broker all enabled plugin MCP servers through one endpoint. |

## Specialized Sub-Agents

Pact bundles specialized sub-agent definitions (under `.claude/agents/` and `.agents/agents/`) adapted from the ECC catalog for context-bounded execution:

| Sub-Agent | Role & Capability | Domain |
| :--- | :--- | :--- |
| `planner` | Phased implementation plans, dependency graphs, risk analysis | `development`, `ai-ml` |
| `chief-of-staff` | Multi-agent coordination, milestone tracking, epic breakdown | `ai-ml`, `development` |
| `tdd-guide` | Test-driven development coach (Red -> Green -> Refactor) | `development` |
| `build-error-resolver` | Surgical TypeScript, compiler, bundler, and syntax error triage | `development`, `production` |
| `code-reviewer` | Line-by-line quality audits across severity tiers (P0/P1/P2) | `development`, `cybersecurity` |
| `security-reviewer` | OWASP vulnerability scans, injection, secret exposure, auth checks | `cybersecurity` |
| `e2e-runner` | End-to-end integration journeys and Playwright automation | `production`, `development` |
| `doc-updater` | Codebase-to-documentation synchronization and link integrity | `development` |

## Recent Additions

- **AI-ML & Codebase Comprehension:**
  - `skills/rederive/SKILL.md`: Socratic learning tutor (`/rederive`, `EricJujianZou/rederive`) that teaches developers unfamiliar or AI-generated projects by guiding them to re-derive architectural decisions from first principles using progressive problem maps (`.rederive/map.md`) and learning journals (`.rederive/log.md`).
- **Production Readiness & Cloud Infrastructure:**
  - `skills/production-readiness/SKILL.md`: 8-point operational audit (health checks, graceful shutdown, timeouts, pooling, logging, rollback).
  - `plugins/cloudflare/plugin.json`: Official Cloudflare Streamable HTTP MCP (`https://mcp.cloudflare.com/mcp`) for Workers, Pages, DNS, and WAF.
  - `plugins/sentry/plugin.json`: Official Sentry Streamable HTTP MCP (`https://mcp.sentry.dev/sse`) for real-time error breadcrumbs and crash triage.
- **Living UI Motion & Interactivity:**
  - `skills/web-animation/SKILL.md`: Web animations, magnetic buttons, spring transitions, layout morphing (`layoutId`), and exit animations with Motion (`motion/react`) and GSAP.

## Architecture

- **Contracts:** `AGENTS.md`, `policies/mcp.md`, `policies/skills.md`, `docs/`
- **Functional Domains:** `domains/README.md`, `domains/development/DOMAIN.md`, `domains/cybersecurity/DOMAIN.md`, `domains/ai-ml/DOMAIN.md`, `domains/production/DOMAIN.md`, `domains/design/DOMAIN.md`
- **CLI & Core:** `bin/pact.js` + `lib/cli/`
- **MCP Governance:** `mcp/server.js`, `mcp/lib/containment.js`, `mcp/tools/`
- **Harnesses:** `harnesses/antigravity.md`, `harnesses/claude-code.md`, `harnesses/codex.md`, `harnesses/opencode.md`
- **Memory & Decisions:** `memories/`, `docs/decisions/`

## Verification

```bash
npm test
npm run check
```
