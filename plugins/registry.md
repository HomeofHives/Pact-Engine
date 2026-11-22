# Plugin Registry
Track active and installed plugins here. Each entry has a matching
`plugins/<id>/plugin.json` (Schema v2: `mcp`, `profiles`, `skills`, `auth`,
`enforcement`) controlled via `pact.config.json` and compiled into
`harnesses/mcp_servers.json` + harness configs via `pact sync`. See
`policies/mcp.md` for governance and `docs/harness-adapter.md` §9 for the
no-secrets-in-repo rule.

## Installed Plugins

- **pact-governance**: Built-in local stdio MCP server (`mcp/server.js`,
  MIT). Containment-verified `read_file`/`write_file`, `.env*` secret
  protection, backups, and MCP skill/plugin bridge (`pact_list_skills`,
  `pact_load_skill`, `pact_list_plugins`).

- **github**: Official `github/github-mcp-server` (GitHub-maintained, MIT,
  Docker). Repository, issue, PR, code search, and Actions access. Default
  read-only; write scopes require explicit task authorization. Replaces
  the archived `@modelcontextprotocol/server-github`.
- **context7**: `upstash/context7` (MIT, npx). Current, version-accurate
  library documentation lookup.
- **playwright**: `microsoft/playwright-mcp` (Apache-2.0, npx). Browser
  automation and E2E verification.
- **firecrawl**: `firecrawl/firecrawl-mcp-server` (MIT, npx or hosted).
  JavaScript-rendered web scraping and structured extraction.
- **chrome-devtools**: `ChromeDevTools/chrome-devtools-mcp` (Apache-2.0,
  npx). Live browser debugging — network, performance, console, DOM.
- **semgrep**: `semgrep/mcp` (LGPL-2.1, npx). Static security and
  code-quality analysis.
- **filesystem**: `modelcontextprotocol/servers` filesystem server (MIT,
  npx). Scoped filesystem fallback for harnesses with weaker native file
  tools.
- **prisma**: Official `prisma/prisma` CLI stdio MCP server (`prisma@7.10.1`,
  Apache-2.0, npx). Schema, migrations, and local DB operations.
- **vercel**: Official Vercel hosted MCP (`https://mcp.vercel.com`, OAuth
  Streamable HTTP). Project, deployment, log, and docs inspection.
- **context-mode**: `mksglu/context-mode` (`1.0.169`, Elastic-2.0, npx, free
  local). Sandboxed code/log execution and SQLite FTS5 indexing to slash
  context token usage.
- **codegraph**: `colbymchenry/codegraph` (`1.6.2`, MIT, npx, free local).
  Tree-sitter AST & call-graph indexing (`codegraph_explore`) for single-call
  structural retrieval.
- **cloudflare**: Official hosted Cloudflare MCP server (`https://mcp.cloudflare.com/mcp`,
  Apache-2.0, Streamable HTTP). Cloudflare Workers, Pages, DNS records, WAF rules,
  KV/D1/R2 storage, and edge analytics inspection.
- **sentry**: Official hosted Sentry MCP server (`https://mcp.sentry.dev/sse`,
  MIT, Streamable HTTP). Production crash reports, error breadcrumb tracing,
  issue triage, and release health monitoring.
- **ecc**: `affaan-m/everything-claude-code` (MIT). Universal Agent OS bundling 72 specialized subagents across planning, development, debugging, security, and architecture.

## Provenance Policy

Every entry above is maintained by the tool's original vendor or by the
official `modelcontextprotocol` organization — never a third-party
re-publish of the same name. Before adding a new entry, confirm the
repository owner, read `policies/skills.md` §7 (provenance applies to MCP
servers as a tooling layer in the same spirit) and `policies/mcp.md` in
full, and pin a version or digest rather than tracking `@latest` for
anything beyond local experimentation.
