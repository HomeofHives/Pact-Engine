# Pact Governance MCP Server

Local stdio MCP server (`pact-governance`) enforcing repository containment, secret protection, read sizing, and backup snapshots.

## Files

- `mcp/server.js` — JSON-RPC 2.0 / MCP stdio dispatcher (`initialize`, `ping`, `tools/list`, `tools/call`, plus direct `read_file`/`write_file` methods).
- `mcp/lib/containment.js` — `realpathSync` symlink checks, Windows case-aware path comparisons, `.env*`/`.git`/`.ai/backups` protection, and `.ai/context-manifest.{json,yml}` `excluded_areas` loader.
- `mcp/tools/safe-reader.js` — UTF-8 file reader with binary rejection, `start_line`/`end_line` slicing, and `max_bytes` capping (default 64 KB).
- `mcp/tools/safe-writer.js` — boundary-checked file writer creating collision-safe pre-write backups under `.ai/backups/`.

## Running & Testing

```bash
node mcp/server.js
npm test
```

## Architecture Note

Per `plugins/github/plugin.json` and `docs/decisions/adr-001-dual-server-mcp-architecture.md`, external integrations live in separate MCP servers declared in `harnesses/mcp_servers.json`, not inside `mcp/server.js`.
