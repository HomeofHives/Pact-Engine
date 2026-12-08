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
- **elephant-goldfish-model** (`egm`): `google/elephant-goldfish-model` (Apache-2.0). Architectural thinking and review system implementing the Elephant-Goldfish Model: structured drafting, drift detection, and 5-phase fresh-context Goldfish peer reviews.
- **impeccable**: `pbakaus/impeccable` (Apache-2.0). Frontend design fluency skill (`/impeccable`), curated anti-pattern detection, and 5 specialist design/motion/asset subagents.
- **knowns-ui**: `knowns-dev/knowns-ui` (MIT, Streamable HTTP `https://knowns-ui.com/mcp`). React/Tailwind v4 shadcn registry for AI products (agent views, traces, approvals, chat, and motion tokens) + `knowns-ui` skill.
- **transitions**: `Jakubantalik/transitions.dev` (Transitions.dev License / MIT tooling). Motion-token polish, production CSS transitions, and AI-generation UI effects (`transitions-dev`, `transitions-polish`, `transitions-ui-generation`).
- **21st**: `21st.dev/mcp` (`@21st-dev/cli`, MIT, Streamable HTTP `https://21st.dev/api/mcp`). React, Tailwind CSS, and shadcn/ui component search, theme retrieval, and SVG logos (requires `API_KEY_21ST`).
- **mobbin**: `mobbin/skills` (MIT, Streamable HTTP `https://api.mobbin.com/mcp`). Official Mobbin MCP server and design-research skills (`mobbin-best-practices`, `plain-writing`, `redesign-screen`, `search`).
- **spec-kit**: `github/spec-kit` (MIT). Specification-Driven Development (SDD) toolkit bundling 9 workflow skills (`speckit-constitution`, `speckit-specify`, `speckit-clarify`, `speckit-plan`, `speckit-tasks`, `speckit-checklist`, `speckit-analyze`, `speckit-implement`, `speckit-converge`) plus templates and scripts.
- **thinkui**: `thinkui.xyz/mcp` (Streamable HTTP `https://thinkui.xyz/mcp`). ThinkUI MCP server for UI/UX screen patterns, components, typography, and animated icons (requires `THINKUI_API_KEY`).
- **uizze**: `uizze/uizze` (MIT, Streamable HTTP `https://uizze.com/mcp`). UIZZE anti-slop design skills (`anti-ui-slop`, `image-to-ui`, `ui-design`, `ui-radar`, `uizze-ui`) and optional design-system MCP server.
- **outclass**: `outclass.design/mcp` (Streamable HTTP `https://outclass.design/mcp`). Outclass MCP server for generating UI screens and exporting editable Figma layers.
- **taste-skill**: `Leonxlnx/taste-skill` (MIT). Art direction, reference-driven UI design, anti-slop rules, and real browser verification (`taste-skill`, `redesign-existing-projects`).
- **betterstack**: `BetterStackHQ` (MIT, Streamable HTTP `https://mcp.betterstack.com`). Logs, metrics, traces/spans, exception triage, uptime monitors, and dashboards.
- **clerk**: `clerk/mcp-tools` (MIT, Streamable HTTP `https://mcp.clerk.com/mcp`). Clerk applications, users, organizations, domains, and SDK snippets (`clerk-auth`).
- **coderabbit**: `coderabbitai/skills` (Apache-2.0, Streamable HTTP `https://mcp.coderabbit.ai/`). CodeRabbit PR review threads, Deep Scan findings, and security triage (`code-reviewer`).
- **docusign**: `developers.docusign.com/platform/mcp-server` (Proprietary Hosted MCP, Streamable HTTP `https://mcp.docusign.com/mcp`). DocuSign templates, envelopes, and signing status.
- **firebase**: `firebase/firebase-tools` (`15.38.1`, MIT, npx). Firebase projects, Auth, Firestore, Hosting, and Security Rules (`firebase`, `firebase-basics`).
- **linear**: `linear.app/docs/mcp` (Proprietary Hosted MCP, Streamable HTTP `https://mcp.linear.app/mcp`). Linear issues, projects, cycles, and roadmaps.
- **mongodb-atlas**: `mongodb-js/mongodb-mcp-server` (`3.4.0`, Apache-2.0, npx). MongoDB databases and Atlas cluster operations.
- **parallel**: `parallel-web/search-mcp` (MIT, Streamable HTTP `https://search.parallel.ai/mcp`). Live web search and page content fetching.
- **qodo**: `qodo-ai/open-aware` (Apache-2.0, Streamable HTTP `https://open-aware.qodo.ai/mcp`). Qodo Context Engine for deep repository context and code review.
- **sonarqube**: `SonarSource/sonarqube-mcp-server` (`1.21.0.2975`, LGPL-3.0, Docker). SonarQube code quality issues, security hotspots, coverage, and SCA dependency risks.
- **supabase**: `supabase/mcp` (Apache-2.0, Streamable HTTP `https://mcp.supabase.com/mcp`). Supabase Postgres schema, migrations, SQL execution, Edge Functions, and logs (`supabase-postgres-best-practices`, `nextjs-supabase-auth`).
- **superpowers**: `obra/superpowers` (MIT). Engineering workflow skill catalog (`brainstorming`, `writing-plans`, `executing-plans`, `systematic-debugging`, `test-driven-development`, `using-superpowers`, etc.).
- **tavily**: `tavily-ai/tavily-mcp` (MIT, Streamable HTTP `https://mcp.tavily.com/mcp/`). Live web search, content extraction, and crawling (`tavily-web`).

## Provenance Policy

Every entry above is maintained by the tool's original vendor or by the
official `modelcontextprotocol` organization — never a third-party
re-publish of the same name. Before adding a new entry, confirm the
repository owner, read `policies/skills.md` §7 (provenance applies to MCP
servers as a tooling layer in the same spirit) and `policies/mcp.md` in
full, and pin a version or digest rather than tracking `@latest` for
anything beyond local experimentation.
