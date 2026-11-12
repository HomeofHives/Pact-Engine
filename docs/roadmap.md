# Pact Roadmap

## Completed / Baseline (`1.4.0`)

- Core contracts: `AGENTS.md`, Context Loading, Context Intelligence, Capability Discovery, Harness Adapter, Capabilities Layer, MCP Contract, Skills Contract.
- Multi-harness adapters: Antigravity CLI, Claude Code, Codex CLI, OpenCode.
- Hardened `pact-governance` MCP (`mcp/server.js`, `mcp/lib/containment.js`, `node --test` suite) and harness sync/integrity checks.

## Phase 1 (`2.0.0-alpha.0` — Complete)

- Rebrand to **Pact** (`pact-cli`, `MIT` `LICENSE`, `memories/projects/pact/`).
- Zero-dependency `pact` CLI (`bin/pact.js` + `lib/cli/`): `init`, `sync`, `resolve`, `doctor`, `check`, `mcp`.
- Dual-OS GitHub Actions CI (`.github/workflows/ci.yml`).

## Phase 2A & 2B (`2.0.0-alpha.1` — Unified Hub Complete)

- **Unified Pact Hub & Plugin Schema v2:** `pact.config.json` + `plugins/<id>/plugin.json` act as single source of truth combining MCP server transport, profiles (`core`, `security`, `web`, `github`, `full`), bundled skills, and provenance rules; `pact plugin` & `pact skill` manage and verify entries.
- **Full Multi-Harness Compiler (`pact sync`):** Supports Antigravity, Claude Code, Codex CLI (`.codex/config.toml` + `.codex/skills.md`), and OpenCode across `--scope project|global`, `--mode compiled|gateway`, `--exclusive`, and `.pact-lock.json` cleanup + global config backups.
- **Unified `pact mcp --gateway` Broker & Skill Bridge:** Multiplexes enabled child stdio MCP servers (`<plugin>__<tool>`), degrades unavailable binaries gracefully, and exposes `pact_list_skills`, `pact_load_skill`, and `pact_list_plugins` over MCP.

## Phase 2C (`2.0.0-beta` — Stateful Governance & Hooks)

- Stateful session manifest lock (`manifest_bind`, `manifest_status`), backup undo stack (`diff_backups`, `rollback_write`), `verify_completion`, `upsert_memory`, and deterministic `PreToolUse` / `git pre-commit` hooks.

## Phase 3 (`2.0.0` — Stack Packs, Benchmarks & OSS Launch)

- Starter Stack Packs (`packs/node-ts`, `react-vite`, `python-api`, `java-spring`).
- Measured context-efficiency benchmarks (`evals/`) and npm publish readiness.
