# ADR-002: In-Process MCP Dispatch & Server-Side Containment

## Context

The initial `mcp/server.js` spawned `safe-reader.js` and `safe-writer.js` synchronously via `spawnSync` and passed the full JSON-RPC request (including file contents) in `process.argv[2]`. On Windows, passing large file payloads on the command line hits `CreateProcess` length limits (~32 KB). Additionally, `path.resolve()` containment checks did not follow symlinks or enforce case-insensitive path matching on Windows, and `safe-writer.js` trusted caller-supplied `excluded_areas` alone.

## Options Considered

Option 1: Keep per-call `spawnSync` subprocesses and switch payload transport to child `stdin`.

Option 2: Refactor `safe-reader.js` and `safe-writer.js` into pure in-process handlers backed by a shared `mcp/lib/containment.js` module, while keeping standalone CLI entrypoints (`require.main === module`) and enforcing server-side protected paths plus symlink/case containment.

## Decision

Chosen approach: Option 2 — in-process handlers with unified `mcp/lib/containment.js` and server-side protected boundaries.

## Tradeoffs

- Pros: Eliminates Windows `argv` payload ceiling; avoids per-call Node startup latency; shares deterministic containment, `.env` blocking, and manifest `excluded_areas` loading across tools; enables fast `node --test` unit testing.
- Cons: Removes subprocess isolation per tool call (acceptable because child processes previously ran under the exact same OS user and privileges).

## Consequences

- `mcp/lib/containment.js` enforces `realpathSync` segment checks (rejecting escaping and dangling symlinks), Windows case-insensitive area comparisons, `.git`/`.ai/backups`/`.env*` defaults, and `.ai/context-manifest.{json,yml}` loading.
- `mcp/server.js` suppresses all JSON-RPC 2.0 notifications lacking an `id` and reports tool-level failures via MCP `result.isError: true` on `tools/call`.
