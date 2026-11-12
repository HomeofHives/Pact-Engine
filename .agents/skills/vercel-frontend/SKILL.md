---
name: vercel-frontend
description: Frontend and Vercel deployment guidance for React, Vite, and Next.js apps covering bundle optimization, CDN caching, env safety, and deployment inspection via Vercel and Context7 MCPs.
---

# Skill: Vercel Frontend

## Trigger

- Building, optimizing, or deploying React, Vite, or Next.js frontend code hosted on Vercel
- Investigating frontend Core Web Vitals, build failures, or preview/production deployment status

## Scope

Covers frontend architecture, performance checks, Vercel config (`vercel.json`), and deployment log inspection. Does not replace full backend API design (`fastify-backend/`) or database migrations (`prisma-orm/`).

## Procedure

1. Run `docs/capability-discovery.md` §5 minimum discovery and inspect `package.json`, framework config, and existing components (`AGENTS.md` §6).
2. If `context7` MCP (`plugins/context7/plugin.json`) is `AVAILABLE`, fetch current React/Next.js/Vite APIs before writing new framework hooks or config.
3. If `vercel` MCP (`plugins/vercel/plugin.json`) is `AVAILABLE`, inspect deployment status/build logs read-only; if `UNAVAILABLE` (e.g., OAuth unauthenticated or gateway-only mode), degrade per `docs/harness-adapter.md` §8 and ask user to check Vercel CLI/dashboard.
4. If `chrome-devtools` MCP is `AVAILABLE`, inspect live DOM, network waterfalls, and console errors on local dev builds.
5. Verify build/typecheck/tests (`npm run build`, `tsc --noEmit`) per `AGENTS.md` §14.

## Boundaries

- Never promote to production, change production env vars, or delete deployments without explicit human approval (`AGENTS.md` §21–22).
- Never write Vercel tokens or secret env values into code or repository files (`docs/harness-adapter.md` §9).

## Outputs

Summary of frontend changes, verified build/test/bundle results, and any deployment/env caveats.
