# Database MCP Server Notes

No database MCP server is active in `plugins/registry.md` or `harnesses/mcp_servers.json` by default.

Before adding a database server:

1. Verify provenance and read-only default scopes per `plugins/registry.md` and `policies/mcp.md`.
2. Add `plugins/<id>/plugin.json`, update `plugins/registry.md`, and declare it in `harnesses/mcp_servers.json` without literal credentials (`docs/harness-adapter.md` §9).
