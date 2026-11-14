---
name: production-readiness
description: Comprehensive production readiness audit and operational verification covering health checks, graceful shutdown, timeouts, connection pooling, structured logging, error boundaries, rate limiting, and rollback plans.
---

# Skill: Production Readiness

## Trigger

- Tasks requesting "production readiness", "production audit", "is this ready for production", "readiness checklist", or "pre-launch review"
- Preparing an application, API, microservice, or serverless function for production deployment
- Implementing or verifying operational resilience: health probes (`/healthz`, `/readyz`), graceful shutdown, structured logging, error tracking (Sentry), circuit breaking, or connection pooling

## Scope

Covers operational reliability, fault tolerance, telemetry, graceful degradation, and production governance across backend APIs, serverless functions, and cloud infrastructure. Complements `skills/security-review/SKILL.md` for diff-scoped vulnerabilities and `skills/cloudflare/SKILL.md` for edge CDN and worker deployments. Does not replace repo-wide static audits (`skills/repo-audit/SKILL.md`) or database modeling (`skills/prisma-orm/SKILL.md`).

## Procedure

1. **System & Dependency Inspection:** Inspect application runtime, environment configuration (`.env.example`), package dependencies, and database connection settings per `AGENTS.md` §6.
2. **Health Checks & Probes:** Verify that the service implements dual health endpoints:
   - Shallow liveness probe (`/healthz` or `/livez`): returns HTTP 200 if the process event loop is responsive.
   - Deep readiness probe (`/readyz`): validates critical upstream dependencies (database connectivity, cache ping, storage access) before accepting live traffic.
3. **Graceful Shutdown & Lifecycle:** Verify that process termination signals (`SIGTERM`, `SIGINT`) are handled properly:
   - Stop accepting new connections.
   - Drain active, in-flight HTTP requests within a defined timeout (e.g., 15–30 seconds).
   - Close database pools, message queues, and cache connections cleanly before process exit.
4. **Fault Tolerance & Resilience:** Audit all outgoing external requests and database queries:
   - Enforce explicit timeout budgets on all network I/O operations (no hanging unbounded promises).
   - Implement retry logic with exponential backoff and randomized jitter for idempotent calls.
   - Configure circuit breakers or fallback responses for non-critical third-party dependencies.
5. **Connection Pooling & Resource Limits:** Verify that database and cache clients configure explicit connection pool minimums, maximums, and idle connection timeouts. Check that memory and process restart limits (e.g., PM2, Docker, or Kubernetes resource limits) are defined.
6. **Structured Telemetry & Error Tracking:** Ensure application logs emit structured JSON with timestamps, log levels, error stack traces, and distributed request/correlation IDs (e.g., using Pino or Winston). If the `sentry` MCP (`plugins/sentry/plugin.json`) is `AVAILABLE`, verify error tracking configuration and inspect recent release crash reports over `https://mcp.sentry.dev/sse`.
7. **Security & Secrets Hygiene:** Confirm strict separation of config from code (12-factor principles). Verify that sensitive headers are applied (HSTS, CSP, CORS, X-Content-Type-Options), rate limiting is enforced on public endpoints, and no credentials or secrets exist in repository files per `AGENTS.md` §12.
8. **Safe Migrations & Rollback Runbook:** Verify that database schema changes follow the expand-contract pattern to support zero-downtime rolling deploys. Document concrete rollback steps and operational health verification commands per `AGENTS.md` §14.

## Boundaries

- Never execute production deployments, database migrations, DNS shifts, or infrastructure deletions without explicit human approval per `AGENTS.md` §21–22.
- Never hardcode API keys, database credentials, or secret tokens into repository files (`AGENTS.md` §12).
- Never disable timeouts, bypass circuit breakers, or suppress errors to simulate healthy status.

## Outputs

A structured Production Readiness Audit Report containing:
- **Readiness Scorecard:** Status (Pass / Warning / Fail) across Health Checks, Graceful Shutdown, Timeouts, Pooling, Telemetry, Security, and Rollback.
- **Critical Findings & Blockers:** High-risk operational gaps that must be resolved prior to launch.
- **Remediation Plan:** Minimal, surgical code updates or configuration fixes tracing directly to identified gaps.
- **Verification Evidence:** Executed tests, typechecks, and build outputs per `AGENTS.md` §14.
