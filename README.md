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

## Core Commands

| Command | Purpose |
| --- | --- |
| `pact init [dir]` | Detects stack, scaffolds `AGENTS.md`, project memory, `.ai/context-manifest.yml`, and harness configs without clobbering existing files. |
| `pact sync` | Compiles canonical `skills/` and `plugins/` into harnesses (`--targets all\|antigravity,claude,codex,opencode`, `--scope project\|global`, `--mode compiled\|gateway`, `--profile`). |
| `pact plugin <action>` | Manage plugin bundles and provenance (`list`, `enable`, `disable`, `verify`). |
| `pact skill <action>` | Manage and validate Pact skills (`list`, `enable`, `disable`, `validate`). |
| `pact resolve "<task>"` | Deterministic local Context Resolver (Stages 1–6) emitting a bounded `context-manifest` and token estimate. |
| `pact doctor` | Checks runtime tools (`node`, `git`, `docker`, `uvx`), env var presence (names only), `.env` gitignore safety, and stale >90-day memories. |
| `pact check` | CI integrity gate: zero-byte files, broken doc links, skill frontmatter, mirror parity, provenance, and `@latest` pin bans. |
| `pact mcp` | Starts `pact-governance` stdio MCP server + skill bridge (`pact_list_skills`, `pact_load_skill`, `pact_list_plugins`); pass `--gateway` to broker all enabled plugin MCP servers through one endpoint. |

## Architecture

- **Contracts:** `AGENTS.md`, `policies/mcp.md`, `policies/skills.md`, `docs/`
- **CLI:** `bin/pact.js` + `lib/cli/`
- **MCP Governance:** `mcp/server.js`, `mcp/lib/containment.js`, `mcp/tools/`
- **Harnesses:** `harnesses/antigravity.md`, `harnesses/claude-code.md`, `harnesses/codex.md`, `harnesses/opencode.md`
- **Memory & Decisions:** `memories/`, `docs/decisions/`

## Verification

```bash
npm test
npm run check
```
