# GitHub MCP Server Notes

Active GitHub integration is defined in `plugins/github/plugin.json` (`github` in `harnesses/mcp_servers.json`) using `ghcr.io/github/github-mcp-server`.

- Default to read-only token scopes; write scopes require explicit task authorization (`AGENTS.md` §21–22).
- Never store `GITHUB_PERSONAL_ACCESS_TOKEN` as a literal value in repository files (`docs/harness-adapter.md` §9).
