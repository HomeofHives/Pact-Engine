# Changelog


## [2.0.0-alpha.0] - 2026-11-11

Rebranded from AI Engineering Kit to **Pact** (`pact` CLI) and began `v2.0` Phase 1 execution tooling.

Added:

- `bin/pact.js` and `lib/cli/` zero-dependency CLI (`init`, `sync`, `resolve`, `doctor`, `check`, `mcp`).
- `MIT` `LICENSE` and dual-OS (Linux + Windows) `.github/workflows/ci.yml`.
- Deterministic local Context Resolver (`pact resolve`), environment/memory health audit (`pact doctor`), and stack-aware bootstrapping (`pact init`).

Changed:

- Renamed package identity to `pact-cli` (`pact-governance` MCP server) and migrated project memory to `memories/projects/pact/` (formerly under `ai-engineering-kit/`).
- Rewrote `README.md` with CLI quickstart and architecture map.

## [1.4.0] - 2026-10-09

Added multi-harness tooling layer: Skills Contract, expanded MCP server
registry, and three new harness adapters.

Added:

- Skills Contract v1 (`policies/skills.md`) governing packaged,
  invocable procedures distinct from roles, workflows, and MCP servers.
- `skills/repo-audit/`, `skills/security-review/`,
  `skills/pr-description/` — skills wrapping existing
  `prompts/repo-audit.md` and `prompts/security-audit.md` content with
  MCP tool orchestration and capability-aware degradation.
- Harness adapters: `harnesses/antigravity.md`,
  `harnesses/claude-code.md`, `harnesses/codex.md`.
- `docs/tooling-layer.md` explaining how MCP servers, skills, and
  harness adapters compose.
- New MCP server plugins: `context7`, `playwright`, `firecrawl`,
  `chrome-devtools`, `semgrep`, `filesystem`
  (`plugins/<name>/plugin.json` each).

Changed:

- `plugins/github/plugin.json` — points to `github/github-mcp-server`
  (official, Docker-based) instead of the archived
  `@modelcontextprotocol/server-github`. Bumped to `2.0.0`.
- `harnesses/mcp_servers.json` and `.agents/mcp_config.json` — rebuilt
  with the corrected GitHub server, the new servers above, and no
  literal secret values (see `docs/harness-adapter.md` §9 and
  `docs/tooling-layer.md`).
- `harnesses/README.md` — lists all four adapters.
- `plugins/registry.md` — lists all installed plugins with source,
  license, and provenance policy.

## [1.3.0] - 2026-10-01

Added MCP Tooling Layer.

Added:

- MCP Contract v1 (`policies/mcp.md`) to govern external tooling, context injection, and secure authentication handshakes.

## [1.2.0] - 2026-10-01

Added Capabilities Layer.

Added:

- File System Capability Contract v1 (`capabilities/filesystem.md`)
- Git Capability Contract v1 (`capabilities/git.md`)
- Terminal Capability Contract v1 (`capabilities/terminal.md`)

## [1.1.0] - 2026-10-01

Added Context Intelligence layer.

Added:

- Context Intelligence Contract v1 (`docs/context-intelligence.md`)
- Context Manifest v1 template (`templates/context-manifest.yml`)

Updated:

- `docs/context-loading.md` to enforce manifest-driven loading

## [1.0.0] - 2026-09-28

Initial AI Engineering Kit foundation.

Added:

- Global AI instructions
- Core agent contracts
- Agent roles
- Engineering memories
- Development workflows
- Reusable prompts
- MCP documentation structure
- Harness integration layer (Harness Adapter, Capability Discovery, and OpenCode adapter)
