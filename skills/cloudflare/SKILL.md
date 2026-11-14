---
name: cloudflare
description: Cloudflare edge infrastructure and worker deployment guidance covering Workers/Pages, WAF security, DNS, CDN caching rules, rate limiting, and live edge telemetry via Cloudflare MCP.
---

# Skill: Cloudflare Edge & Workers

## Trigger

- Deploying, configuring, or debugging Cloudflare Workers, Pages, DNS, or edge routing
- Configuring Cloudflare WAF, DDoS protection, rate limits, or SSL/TLS edge certificates
- Edge caching optimization, cache invalidation, or investigating CDN hit rates
- Requests mentioning "Cloudflare", "Workers", "Pages", "wrangler", "Cloudflare DNS", or "edge deployment"

## Scope

Covers edge infrastructure, Cloudflare Workers/Pages runtimes, bindings (KV, D1, R2, Queues), WAF firewall rules, CDN caching rules, and edge observability. Complements `skills/production-readiness/SKILL.md` for production verification and `skills/security-review/SKILL.md` for edge security reviews. Does not replace frontend framework design (`skills/frontend-design/SKILL.md`) or database schema migrations (`skills/prisma-orm/SKILL.md`).

## Procedure

1. Run minimum capability discovery and inspect `wrangler.toml`, `wrangler.json`, or Cloudflare configuration files per `AGENTS.md` §6.
2. If the `cloudflare` MCP (`plugins/cloudflare/plugin.json`) is `AVAILABLE`, inspect live worker deployment status, DNS records, zone configurations, and analytics over `https://mcp.cloudflare.com/mcp`. If unauthenticated or unavailable, degrade per `AGENTS.md` §15 and guide the user to verify via Wrangler CLI (`npx wrangler whoami`).
3. Audit environment variables, bindings, and secrets using Wrangler Secrets or Cloudflare dashboard; ensure no secrets or API keys are committed to repository files per `AGENTS.md` §12 and `policies/mcp.md` §4.
4. Configure and optimize CDN caching headers (`Cache-Control`, `stale-while-revalidate`, Cloudflare Cache Reserve, and cache tags) to maximize edge hit rates and reduce origin server load.
5. Review edge security controls: ensure WAF managed rulesets, custom rate limiting, bot protection, and SSL/TLS encryption mode (Full/Strict) are enabled.
6. Verify edge builds and deployment configuration locally (`npx wrangler deploy --dry-run` or local simulation) per `AGENTS.md` §14 before proposing deployment steps.

## Boundaries

- Never deploy to production, modify live DNS records, delete KV/D1/R2 namespaces, or purge production cache without explicit user authorization per `AGENTS.md` §21–22.
- Never write Cloudflare API tokens, Global API keys, or Account IDs into source code or repository files (`AGENTS.md` §12).
- Never disable or weaken Cloudflare WAF rules, rate limits, or SSL/TLS validation to work around environment issues.

## Outputs

Summary of Cloudflare configuration or Worker code changes, verified dry-run build results, caching/WAF optimization notes, and any manual authorization steps needed for production deployment.
