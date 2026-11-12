# Setup Guide

Configure and verify Pact (`2.0.0-alpha.0`) in a local workspace.

## Prerequisites

- **Git** (`git status`, `git diff`)
- **Node.js >= 20.0.0** (required for `mcp/server.js`, sync/check scripts, and `node --test`)
- Optional external MCP runtimes depending on enabled servers in `harnesses/mcp_servers.json`:
  - Docker (`github` MCP server)
  - `npx` (`context7`, `playwright`, `firecrawl`, `chrome-devtools`, `filesystem`)
  - `uvx` (`semgrep`)

## Quick Verification

Run the kit test suite and integrity check from the repository root:

```bash
npm test
npm run check
```

## Syncing Harness Files

Keep `skills/` and `harnesses/mcp_servers.json` as the single source of truth, then sync into `.agents/`:

```bash
npm run sync
```

## Harness Integration

Select the adapter matching your CLI/IDE:

- Antigravity CLI / IDE: `harnesses/antigravity.md`
- Claude Code: `harnesses/claude-code.md`
- Codex CLI: `harnesses/codex.md`
- OpenCode: `harnesses/opencode.md`

See `docs/tooling-layer.md` for how MCP servers, skills, and adapters compose, and `docs/harness-adapter.md` §9 for keeping secrets in shell environment variables rather than repository files.
