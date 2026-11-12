# ADR-001: Dual-Server MCP Plugin Architecture

## Context

The kit needs both local repository governance tools (`read_file`, `write_file` with boundary enforcement and backup snapshots) and external vendor capabilities (GitHub, browser automation, static analysis, live library documentation). Mixing third-party vendor APIs and auth tokens into the local `mcp/server.js` creates credential exposure risks, couples release lifecycles, and violates provider neutrality.

## Options Considered

Option 1: Bundle third-party integrations directly into `mcp/server.js` as custom handlers.

Option 2: Keep `pact-governance` (`mcp/server.js`) strictly scoped to local repository governance and launch vendor-maintained MCP servers as isolated external processes declared in `harnesses/mcp_servers.json` and documented under `plugins/`.

## Decision

Chosen approach: Option 2 — dual-server separation (`pact-governance` in-repo + external vendor servers via `harnesses/mcp_servers.json`).

## Tradeoffs

- Pros: Clear security and credential boundary; vendor servers update independently; zero third-party npm dependencies in `mcp/`.
- Cons: Harnesses must load multiple MCP server entries and verify runtime availability via `docs/capability-discovery.md`.

## Consequences

- `plugins/github/plugin.json` and `plugins/registry.md` forbid merging external tools into `mcp/server.js`.
- All external server secrets must be passed via environment variable references rather than literal values in repository files (`docs/harness-adapter.md` §9).
