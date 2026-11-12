# Tooling Layer Overview

This document explains how `policies/mcp.md`, `policies/skills.md`,
`pact.config.json`, `plugins/registry.md`, `harnesses/mcp_servers.json`,
and `skills/*` fit together. It is explanatory, not a contract; where it
conflicts with any of those files, they govern.

## Unified Hub & Dual Delivery Modes

`pact.config.json` and `plugins/<id>/plugin.json` act as Pact's single
source of truth for plugins, profiles (`core`, `security`, `web`,
`github`, `full`), and active skills. `pact sync` compiles that source in
two modes across Antigravity, Claude Code, Codex CLI (`.codex/config.toml`),
and OpenCode:

- **`compiled` mode (`pact sync --mode compiled`):** derives `harnesses/mcp_servers.json` and native per-harness configs for each enabled plugin.
- **`gateway` mode (`pact sync --mode gateway`):** configures harnesses to connect to a single `pact mcp --gateway` broker that dynamically mounts enabled plugins (`<plugin>__<tool>`) and exposes `pact_list_skills` / `pact_load_skill` over MCP.

## Three distinct layers

```text
MCP servers        — external tools/data (policies/mcp.md, plugins/*)
Skills              — packaged procedure (policies/skills.md, skills/*)
Harness adapters    — how a specific CLI/IDE executes the above (harnesses/*.md)
```

An MCP server grants a new capability (reach GitHub, scrape a page, run
a static analyzer). A skill packages a recurring procedure that may or
may not use an MCP server. A harness adapter states, per tool, which
of these the current CLI can actually load and where.

This separation exists so that adding a tool (MCP server) never
requires rewriting a procedure (skill), and adding a procedure never
requires a new harness-specific fork. Both compose through
`agents/registry.md` role selection and `docs/capability-discovery.md`
verified state — never assumed.

## Why GitHub access moved to the official server

`@modelcontextprotocol/server-github` is archived upstream. It is
unmaintained and its tool surface has drifted from GitHub's current
API. `github/github-mcp-server`, maintained directly by GitHub, is the
replacement. `plugins/github/plugin.json` and
`harnesses/mcp_servers.json` reflect this as of this document's
writing — re-verify before assuming it is still current.

## Why no secrets live in this repository

`docs/harness-adapter.md` §9 already states this as a contract
requirement: no provider credentials in repository files, ever. The
servers in `harnesses/mcp_servers.json` that need a secret (`github`,
`firecrawl`) reference it by name only — `GITHUB_PERSONAL_ACCESS_TOKEN`
passed through to `docker run -e VAR` from the invoking shell's own
environment, and `${FIRECRAWL_API_KEY}` relying on the harness's
config-expansion support. If a harness does not support `${VAR}`
expansion, omit that server's `env` block entirely and export the
variable before launching — most MCP server processes inherit the
parent shell's environment when no explicit `env` override replaces
it. Verify this behavior for a given harness before relying on it;
do not guess.

## Why the GitHub plugin defaults to read-only

Per `AGENTS.md` §21, the user remains the decision authority for
scope and destructive operations. A write-capable GitHub token in
every session makes every session capable of opening PRs, pushing
branches, or changing repository settings by default. Scope the token
to what the current task needs; widen it deliberately, not by default.

## Where this sits in the execution lifecycle

```text
Task
 ↓
Context Loading (docs/context-loading.md)
 ↓
Capability Discovery (docs/capability-discovery.md)
      — now additionally reports MCP server and skill state
 ↓
Role Selection (agents/registry.md)
 ↓
Skill Activation (policies/skills.md §4) — if a skill's trigger matches
 ↓
Workflow Selection
 ↓
Execution — may call MCP tools per the active skill or role's needs
 ↓
Validation
 ↓
Completion Report — states which MCP servers and skills were used
```

Skill activation is a sub-step of role/workflow selection, not a
parallel track. It never substitutes for the lifecycle `AGENTS.md` §4
defines.
