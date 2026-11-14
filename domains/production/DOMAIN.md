# Domain: Production Readiness & Cloud Infrastructure

## Purpose & Scope

The Production Domain governs pre-launch operational readiness, health and liveness probes (`/healthz`, `/readyz`), graceful shutdown, connection pooling, timeout budgets, cloud edge deployments (Cloudflare Workers/Pages/DNS), error triage telemetry (Sentry), and rollback runbooks.

## Assigned Roles (`agents/registry.md`)

- **Primary:** `architect`
- **Supporting:** `developer`, `security`

## Skills in this Domain

| Skill | Description | Location |
| :--- | :--- | :--- |
| `production-readiness` | Operational readiness audit: health probes, shutdown, pooling, timeouts, rollback | `skills/production-readiness/SKILL.md` |
| `cloudflare` | Cloudflare Workers, Pages, DNS records, WAF, CDN caching, rate limiting | `skills/cloudflare/SKILL.md` |
| `pr-description` | Automated PR title and description drafting from validated git diff | `skills/pr-description/SKILL.md` |

## MCP Plugins & Servers

- **`cloudflare`** (`plugins/cloudflare/plugin.json`): Official Cloudflare hosted Streamable HTTP endpoint (`https://mcp.cloudflare.com/mcp`).
- **`sentry`** (`plugins/sentry/plugin.json`): Official Sentry hosted Streamable HTTP endpoint (`https://mcp.sentry.dev/sse`).
- **`vercel`** (`plugins/vercel/plugin.json`): Vercel deployments, build logs, and environment variables.
- **`github`** (`plugins/github/plugin.json`): GitHub PR, issue, and repository lifecycle management.

## Compilation Profile

```bash
node bin/pact.js sync --profile production --targets all
```
