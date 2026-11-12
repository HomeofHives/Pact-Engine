# Filesystem MCP Server Notes

Active filesystem MCP integration is defined in:

- Local governance server: `mcp/server.js` (`pact-governance`, documented in `mcp/README.md`)
- External fallback server: `plugins/filesystem/plugin.json` (`filesystem` in `harnesses/mcp_servers.json`, scoped to `.`)

Only enable the external `filesystem` server when `docs/capability-discovery.md` marks native file tools `UNAVAILABLE` or `RESTRICTED`.
