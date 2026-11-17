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
node bin/pact.js init /path/to/repo
node bin/pact.js resolve "fix auth middleware bug"
node bin/pact.js doctor
node bin/pact.js check
```

## Functional Domains

Pact organizes all installed skills, plugins, and MCP endpoints into purpose-driven functional domains under `domains/`. This modular architecture prevents context window saturation by compiling only the tools relevant to the active task.

| Domain | Focus | Key Roles | Primary Skills | MCP Plugins | Shortcut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`development/`** | Fastify backend, Prisma ORM, Next.js/Vite frontend | `developer`, `architect` | `fastify-backend`, `prisma-orm`, `vercel-frontend` | `prisma`, `context7`, `vercel` | `pact dev` |
| **`cybersecurity/`** | Static vulnerability analysis, OWASP audits, secret isolation | `security`, `reviewer` | `security-review`, `repo-audit` | `semgrep`, `cloudflare`, `pact-governance` | `pact sec` |
| **`ai-ml/`** | AST symbol indexing, sandbox execution, token reduction | `architect`, `developer` | `token-efficiency`, `agent-browser` | `codegraph`, `context-mode`, `playwright`, `firecrawl` | `pact ai` |
| **`production/`** | Health probes (`/healthz`, `/readyz`), graceful shutdown, cloud infra, crash triage | `architect`, `developer`, `security` | `production-readiness`, `cloudflare`, `pr-description` | `cloudflare`, `sentry`, `vercel`, `github` | `pact prod` |
| **`design/`** | Living UI motion, micro-interactions, design systems, tokens | `designer`, `developer` | `web-animation`, `frontend-design`, `shadcn`, `ui-styling` | `chrome-devtools`, `context7` | `pact design` |

Switch active profiles instantly across all harnesses:

```bash
# Target-specific domain shortcuts
node bin/pact.js dev       # or npm run dev
node bin/pact.js sec       # or npm run sec
node bin/pact.js ai        # or npm run ai
node bin/pact.js prod      # or npm run prod
node bin/pact.js design    # or npm run design
node bin/pact.js full      # or npm run full (full suite)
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

## Recent Additions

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
