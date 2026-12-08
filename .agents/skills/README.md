# Skills

Packaged, invocable procedures governed by `policies/skills.md`. Each
subdirectory is one skill: a `SKILL.md` plus any reference material or
scripts it needs.

## Installed Pact Core Skills

| Skill | Trigger | MCP Dependency |
| --- | --- | --- |
| `repo-audit/` | "audit this repo", onboarding to an unfamiliar codebase, pre-bootstrap review | `semgrep`, optional `github` |
| `security-review/` | task flagged Security per `agents/registry.md`, "security review", pre-merge check on a sensitive-surface change | `semgrep` |
| `pr-description/` | a scoped diff is complete and ready to open or update a pull request | `github` |
| `vercel-frontend/` | React/Vite/Next.js frontend work & Vercel deployment inspection | `vercel`, `context7`, optional `chrome-devtools` |
| `fastify-backend/` | Fastify routes, JSON Schema validation, plugin encapsulation | `context7` |
| `prisma-orm/` | Prisma schema modeling, migration safety, query optimization | `prisma`, `context7` |
| `token-efficiency/` | Input/output token reduction via `pact resolve`, `codegraph`, `context-mode`, profile pruning, and terse outputs | `codegraph`, `context-mode` |
| `cloudflare/` | Cloudflare edge deployment, Workers/Pages, DNS, WAF security, CDN caching, rate limiting | `cloudflare` |
| `production-readiness/` | Comprehensive operational audit: health checks, graceful shutdown, timeouts, pooling, logging, error boundaries, rollback | `sentry`, optional `cloudflare` |
| `web-animation/` | Living UI motion, micro-interactions, magnetic buttons, spring transitions, exit animations | `chrome-devtools`, optional `context7` |
| `rederive/` | Socratic learning & architecture derivation from first principles, `/rederive`, AI codebase comprehension | `codegraph`, `context-mode` |
| `redrive/` | Alias for `rederive`: Socratic learning & architecture derivation from first principles, `/redrive` | `codegraph`, `context-mode` |

## Imported Generalized Skills (`skills-lock.json`)

| Skill | Domain | Source |
| --- | --- | --- |
| `agent-browser/` | Browser automation & verification | `vercel-labs/agent-browser` |
| `banner-design/` | Hero, social, and marketing banner design | `skills-lock.json` |
| `brand/` | Brand voice, visual identity, tokens | `skills-lock.json` |
| `design/` | Brand identity, tokens, UI styling, logos | `skills-lock.json` |
| `design-system/` | Token architecture & component specs | `skills-lock.json` |
| `egm-bootstrap/` | EGM directory README documentation & audit | `google/elephant-goldfish-model` |
| `egm-brainstorm/` | EGM interactive multi-lens ideation | `google/elephant-goldfish-model` |
| `egm-draft/` | EGM structured design document drafting | `google/elephant-goldfish-model` |
| `egm-drift-report/` | EGM design-to-code drift detection | `google/elephant-goldfish-model` |
| `egm-resolve/` | EGM automated review finding resolution | `google/elephant-goldfish-model` |
| `egm-review/` | EGM 5-phase Goldfish peer review protocol | `google/elephant-goldfish-model` |
| `egm-review-loop/` | EGM iterative review & remediation loop | `google/elephant-goldfish-model` |
| `fastify-best-practices/` | Fastify Node.js API best practices | `mcollina/skills` |
| `frontend-design/` | Intentional frontend UI engineering | `anthropics/skills` |
| `prisma-cli/` | Prisma ORM CLI command reference | `prisma/skills` |
| `prisma-client-api/` | Prisma Client query & filter API | `prisma/skills` |
| `prisma-compute/` | Prisma Compute hosting & deployment | `prisma/skills` |
| `prisma-database-setup/` | Prisma database provider setup | `prisma/skills` |
| `prisma-driver-adapter-implementation/` | Prisma 7 SQL driver adapters | `prisma/skills` |
| `prisma-mongodb-upgrade/` | Prisma MongoDB migration decision guide | `prisma/skills` |
| `prisma-postgres/` | Prisma Postgres operations | `prisma/skills` |
| `prisma-postgres-setup/` | New Prisma Postgres connection setup | `prisma/skills` |
| `prisma-upgrade-v7/` | Prisma ORM v6 to v7 migration guide | `prisma/skills` |
| `redesign-existing-projects/` | Auditing and upgrading existing UIs | `leonxlnx/taste-skill` |
| `rederive/` | Socratic codebase learning & reverse engineering | `EricJujianZou/rederive` |
| `redrive/` | Socratic codebase learning alias for rederive | `EricJujianZou/rederive` |
| `shadcn/` | shadcn/ui component management | `shadcn-ui/ui` |
| `slides/` | HTML presentation generation | `skills-lock.json` |
| `ui-styling/` | Accessible shadcn/ui + Tailwind styling | `skills-lock.json` |
| `ui-ux-pro-max/` | Cross-platform UI/UX design intelligence | `skills-lock.json` |
| `vercel-react-best-practices/` | React & Next.js performance rules | `vercel-labs/agent-skills` |

## Imported aitmpl.com Skills (`davila7/claude-code-templates`, MIT)

| Skill | Category | Source |
| --- | --- | --- |
| `accessibility/` | development | `davila7/claude-code-templates` |
| `agent-development/` | development | `davila7/claude-code-templates` |
| `agent-md-refactor/` | development | `davila7/claude-code-templates` |
| `agirails-agent-payments/` | development | `davila7/claude-code-templates` |
| `algolia-search/` | development | `davila7/claude-code-templates` |
| `android-cicd/` | development | `davila7/claude-code-templates` |
| `angular/` | development | `davila7/claude-code-templates` |
| `api-design-principles/` | development | `davila7/claude-code-templates` |
| `api-documentation-generator/` | development | `davila7/claude-code-templates` |
| `api-integration-specialist/` | development | `davila7/claude-code-templates` |
| `api-patterns/` | development | `davila7/claude-code-templates` |
| `architecture/` | development | `davila7/claude-code-templates` |
| `architecture-decision-records/` | development | `davila7/claude-code-templates` |
| `architecture-patterns/` | development | `davila7/claude-code-templates` |
| `artifacts-builder/` | development | `davila7/claude-code-templates` |
| `async-python-patterns/` | development | `davila7/claude-code-templates` |
| `avalonia-layout-zafiro/` | development | `davila7/claude-code-templates` |
| `avalonia-viewmodels-zafiro/` | development | `davila7/claude-code-templates` |
| `avalonia-zafiro-development/` | development | `davila7/claude-code-templates` |
| `aws-serverless/` | development | `davila7/claude-code-templates` |
| `azure-functions/` | development | `davila7/claude-code-templates` |
| `backend-architect/` | development | `davila7/claude-code-templates` |
| `backend-dev-guidelines/` | development | `davila7/claude-code-templates` |
| `bash-linux/` | development | `davila7/claude-code-templates` |
| `bash-pro/` | development | `davila7/claude-code-templates` |
| `best-practices/` | development | `davila7/claude-code-templates` |
| `bleu/` | development | `davila7/claude-code-templates` |
| `brainstorming/` | development | `davila7/claude-code-templates` |
| `brightdata-local-search/` | development | `davila7/claude-code-templates` |
| `bullmq-specialist/` | development | `davila7/claude-code-templates` |
| `bun-development/` | development | `davila7/claude-code-templates` |
| `c-pro/` | development | `davila7/claude-code-templates` |
| `cc-skill-backend-patterns/` | development | `davila7/claude-code-templates` |
| `cc-skill-clickhouse-io/` | development | `davila7/claude-code-templates` |
| `cc-skill-coding-standards/` | development | `davila7/claude-code-templates` |
| `cc-skill-continuous-learning/` | development | `davila7/claude-code-templates` |
| `cc-skill-frontend-patterns/` | development | `davila7/claude-code-templates` |
| `cc-skill-project-guidelines-example/` | development | `davila7/claude-code-templates` |
| `cc-skill-security-review/` | development | `davila7/claude-code-templates` |
| `cc-skill-strategic-compact/` | development | `davila7/claude-code-templates` |
| `changelog-generator/` | development | `davila7/claude-code-templates` |
| `claude-api/` | development | `davila7/claude-code-templates` |
| `claude-opus-4-5-migration/` | development | `davila7/claude-code-templates` |
| `clean-code/` | development | `davila7/claude-code-templates` |
| `clerk-auth/` | development | `davila7/claude-code-templates` |
| `cloud-architect/` | development | `davila7/claude-code-templates` |
| `cloud-devops/` | development | `davila7/claude-code-templates` |
| `cloud-run-basics/` | development | `davila7/claude-code-templates` |
| `cloudflare-deploy/` | development | `davila7/claude-code-templates` |
| `cocoindex/` | development | `davila7/claude-code-templates` |
| `code-review-checklist/` | development | `davila7/claude-code-templates` |
| `code-reviewer/` | development | `davila7/claude-code-templates` |
| `codex/` | development | `davila7/claude-code-templates` |
| `codex-review/` | development | `davila7/claude-code-templates` |
| `command-creator/` | development | `davila7/claude-code-templates` |
| `command-development/` | development | `davila7/claude-code-templates` |
| `context-architecture/` | development | `davila7/claude-code-templates` |
| `convex/` | development | `davila7/claude-code-templates` |
| `core-components/` | development | `davila7/claude-code-templates` |
| `core-web-vitals/` | development | `davila7/claude-code-templates` |
| `cpp-pro/` | development | `davila7/claude-code-templates` |
| `create-plan/` | development | `davila7/claude-code-templates` |
| `csharp-pro/` | development | `davila7/claude-code-templates` |
| `database-design/` | development | `davila7/claude-code-templates` |
| `database-schema-designer/` | development | `davila7/claude-code-templates` |
| `dependency-updater/` | development | `davila7/claude-code-templates` |
| `deployment-procedures/` | development | `davila7/claude-code-templates` |
| `design-system-starter/` | development | `davila7/claude-code-templates` |
| `developer-growth-analysis/` | development | `davila7/claude-code-templates` |
| `devops-iac-engineer/` | development | `davila7/claude-code-templates` |
| `dispatching-parallel-agents/` | development | `davila7/claude-code-templates` |
| `django-pro/` | development | `davila7/claude-code-templates` |
| `docker-expert/` | development | `davila7/claude-code-templates` |
| `domain-driven-design/` | development | `davila7/claude-code-templates` |
| `dotnet-backend/` | development | `davila7/claude-code-templates` |
| `e2e-testing-patterns/` | development | `davila7/claude-code-templates` |
| `elixir-pro/` | development | `davila7/claude-code-templates` |
| `environment-setup-guide/` | development | `davila7/claude-code-templates` |
| `error-resolver/` | development | `davila7/claude-code-templates` |
| `eval-genius/` | development | `davila7/claude-code-templates` |
| `event-sourcing-architect/` | development | `davila7/claude-code-templates` |
| `executing-plans/` | development | `davila7/claude-code-templates` |
| `fastapi-pro/` | development | `davila7/claude-code-templates` |
| `fastmcp-server/` | development | `davila7/claude-code-templates` |
| `feature-design-assistant/` | development | `davila7/claude-code-templates` |
| `finishing-a-development-branch/` | development | `davila7/claude-code-templates` |
| `firebase/` | development | `davila7/claude-code-templates` |
| `firebase-basics/` | development | `davila7/claude-code-templates` |
| `flutter-expert/` | development | `davila7/claude-code-templates` |
| `frontend-dev-guidelines/` | development | `davila7/claude-code-templates` |
| `gcp-cloud-run/` | development | `davila7/claude-code-templates` |
| `gh-address-comments/` | development | `davila7/claude-code-templates` |
| `gh-fix-ci/` | development | `davila7/claude-code-templates` |
| `git-commit-helper/` | development | `davila7/claude-code-templates` |
| `git-pushing/` | development | `davila7/claude-code-templates` |
| `github-actions-creator/` | development | `davila7/claude-code-templates` |
| `github-workflow-automation/` | development | `davila7/claude-code-templates` |
| `gke-basics/` | development | `davila7/claude-code-templates` |
| `golang-pro/` | development | `davila7/claude-code-templates` |
| `google-cloud-networking-observability/` | development | `davila7/claude-code-templates` |
| `google-cloud-onboarding/` | development | `davila7/claude-code-templates` |
| `google-cloud-waf-cost-optimization/` | development | `davila7/claude-code-templates` |
| `google-cloud-waf-reliability/` | development | `davila7/claude-code-templates` |
| `grafana-dashboards/` | development | `davila7/claude-code-templates` |
| `graphql/` | development | `davila7/claude-code-templates` |
| `graphql-architect/` | development | `davila7/claude-code-templates` |
| `haskell-pro/` | development | `davila7/claude-code-templates` |
| `helm-chart-scaffolding/` | development | `davila7/claude-code-templates` |
| `heygen-best-practices/` | development | `davila7/claude-code-templates` |
| `hook-development/` | development | `davila7/claude-code-templates` |
| `hubspot-integration/` | development | `davila7/claude-code-templates` |
| `i18n-localization/` | development | `davila7/claude-code-templates` |
| `incident-responder/` | development | `davila7/claude-code-templates` |
| `internet-court/` | development | `davila7/claude-code-templates` |
| `it-operations/` | development | `davila7/claude-code-templates` |
| `java-pro/` | development | `davila7/claude-code-templates` |
| `javascript-mastery/` | development | `davila7/claude-code-templates` |
| `javascript-pro/` | development | `davila7/claude-code-templates` |
| `javascript-testing-patterns/` | development | `davila7/claude-code-templates` |
| `jupyter-notebook/` | development | `davila7/claude-code-templates` |
| `k6-load-testing/` | development | `davila7/claude-code-templates` |
| `kotlin-coroutines-expert/` | development | `davila7/claude-code-templates` |
| `kubernetes-architect/` | development | `davila7/claude-code-templates` |
| `laravel-expert/` | development | `davila7/claude-code-templates` |
| `lint-and-validate/` | development | `davila7/claude-code-templates` |
| `linux-shell-scripting/` | development | `davila7/claude-code-templates` |
| `manifest/` | development | `davila7/claude-code-templates` |
| `mcp-builder/` | development | `davila7/claude-code-templates` |
| `mcp-integration/` | development | `davila7/claude-code-templates` |
| `mermaid-diagram-specialist/` | development | `davila7/claude-code-templates` |
| `microservices-patterns/` | development | `davila7/claude-code-templates` |
| `monorepo-architect/` | development | `davila7/claude-code-templates` |
| `moodle-external-api-development/` | development | `davila7/claude-code-templates` |
| `move-code-quality/` | development | `davila7/claude-code-templates` |
| `mui/` | development | `davila7/claude-code-templates` |
| `neon-postgres/` | development | `davila7/claude-code-templates` |
| `nestjs-expert/` | development | `davila7/claude-code-templates` |
| `netlify-deploy/` | development | `davila7/claude-code-templates` |
| `nextjs-best-practices/` | development | `davila7/claude-code-templates` |
| `nextjs-supabase-auth/` | development | `davila7/claude-code-templates` |
| `nodejs-backend-patterns/` | development | `davila7/claude-code-templates` |
| `nodejs-best-practices/` | development | `davila7/claude-code-templates` |
| `nosql-expert/` | development | `davila7/claude-code-templates` |
| `observability-engineer/` | development | `davila7/claude-code-templates` |
| `openapi-to-typescript/` | development | `davila7/claude-code-templates` |
| `performance/` | development | `davila7/claude-code-templates` |
| `performance-profiling/` | development | `davila7/claude-code-templates` |
| `php-pro/` | development | `davila7/claude-code-templates` |
| `plaid-fintech/` | development | `davila7/claude-code-templates` |
| `platform-oauth-linked-billing/` | development | `davila7/claude-code-templates` |
| `playwright/` | development | `davila7/claude-code-templates` |
| `playwright-e2e-builder/` | development | `davila7/claude-code-templates` |
| `playwright-java/` | development | `davila7/claude-code-templates` |
| `plugin-forge/` | development | `davila7/claude-code-templates` |
| `plugin-settings/` | development | `davila7/claude-code-templates` |
| `plugin-structure/` | development | `davila7/claude-code-templates` |
| `postgres-best-practices/` | development | `davila7/claude-code-templates` |
| `powershell-windows/` | development | `davila7/claude-code-templates` |
| `prisma-expert/` | development | `davila7/claude-code-templates` |
| `production-code-audit/` | development | `davila7/claude-code-templates` |
| `prometheus-configuration/` | development | `davila7/claude-code-templates` |
| `pudu-task-telemetry/` | development | `davila7/claude-code-templates` |
| `python-patterns/` | development | `davila7/claude-code-templates` |
| `python-pro/` | development | `davila7/claude-code-templates` |
| `python-testing-patterns/` | development | `davila7/claude-code-templates` |
| `react-best-practices/` | development | `davila7/claude-code-templates` |
| `react-dev/` | development | `davila7/claude-code-templates` |
| `react-patterns/` | development | `davila7/claude-code-templates` |
| `react-ui-patterns/` | development | `davila7/claude-code-templates` |
| `react-useeffect/` | development | `davila7/claude-code-templates` |
| `receiving-code-review/` | development | `davila7/claude-code-templates` |
| `render-deploy/` | development | `davila7/claude-code-templates` |
| `requesting-code-review/` | development | `davila7/claude-code-templates` |
| `ruby-pro/` | development | `davila7/claude-code-templates` |
| `rust-cli-builder/` | development | `davila7/claude-code-templates` |
| `rust-pro/` | development | `davila7/claude-code-templates` |
| `saas-multi-tenant/` | development | `davila7/claude-code-templates` |
| `salesforce-development/` | development | `davila7/claude-code-templates` |
| `scala-pro/` | development | `davila7/claude-code-templates` |
| `screenshot-feature-extractor/` | development | `davila7/claude-code-templates` |
| `security-compliance/` | development | `davila7/claude-code-templates` |
| `senior-architect/` | development | `davila7/claude-code-templates` |
| `senior-backend/` | development | `davila7/claude-code-templates` |
| `senior-computer-vision/` | development | `davila7/claude-code-templates` |
| `senior-data-engineer/` | development | `davila7/claude-code-templates` |
| `senior-data-scientist/` | development | `davila7/claude-code-templates` |
| `senior-devops/` | development | `davila7/claude-code-templates` |
| `senior-frontend/` | development | `davila7/claude-code-templates` |
| `senior-fullstack/` | development | `davila7/claude-code-templates` |
| `senior-ml-engineer/` | development | `davila7/claude-code-templates` |
| `senior-prompt-engineer/` | development | `davila7/claude-code-templates` |
| `senior-qa/` | development | `davila7/claude-code-templates` |
| `senior-secops/` | development | `davila7/claude-code-templates` |
| `senior-security/` | development | `davila7/claude-code-templates` |
| `seo/` | development | `davila7/claude-code-templates` |
| `server-management/` | development | `davila7/claude-code-templates` |
| `skill-creation-guide/` | development | `davila7/claude-code-templates` |
| `skill-creator/` | development | `davila7/claude-code-templates` |
| `skill-development/` | development | `davila7/claude-code-templates` |
| `skill-installer/` | development | `davila7/claude-code-templates` |
| `software-architecture/` | development | `davila7/claude-code-templates` |
| `stripe-integration/` | development | `davila7/claude-code-templates` |
| `subagent-driven-development/` | development | `davila7/claude-code-templates` |
| `swarmvault/` | development | `davila7/claude-code-templates` |
| `swift-concurrency-expert/` | development | `davila7/claude-code-templates` |
| `systematic-debugging/` | development | `davila7/claude-code-templates` |
| `task-execution-engine/` | development | `davila7/claude-code-templates` |
| `tdd-orchestrator/` | development | `davila7/claude-code-templates` |
| `tdd-workflow/` | development | `davila7/claude-code-templates` |
| `technical-debt-auditor/` | development | `davila7/claude-code-templates` |
| `telegram-bot-builder/` | development | `davila7/claude-code-templates` |
| `terraform-specialist/` | development | `davila7/claude-code-templates` |
| `test-detect/` | development | `davila7/claude-code-templates` |
| `test-driven-development/` | development | `davila7/claude-code-templates` |
| `test-fixing/` | development | `davila7/claude-code-templates` |
| `testing-patterns/` | development | `davila7/claude-code-templates` |
| `typescript-expert/` | development | `davila7/claude-code-templates` |
| `typescript-pro/` | development | `davila7/claude-code-templates` |
| `using-git-worktrees/` | development | `davila7/claude-code-templates` |
| `using-superpowers/` | development | `davila7/claude-code-templates` |
| `vercel-deploy/` | development | `davila7/claude-code-templates` |
| `vercel-deployment/` | development | `davila7/claude-code-templates` |
| `verification-before-completion/` | development | `davila7/claude-code-templates` |
| `web-artifacts-builder/` | development | `davila7/claude-code-templates` |
| `web-quality-audit/` | development | `davila7/claude-code-templates` |
| `web-to-markdown/` | development | `davila7/claude-code-templates` |
| `webapp-testing/` | development | `davila7/claude-code-templates` |
| `witness/` | development | `davila7/claude-code-templates` |
| `workspace-orchestration/` | development | `davila7/claude-code-templates` |
| `worktree-guide/` | development | `davila7/claude-code-templates` |
| `writing-plans/` | development | `davila7/claude-code-templates` |
| `writing-skills/` | development | `davila7/claude-code-templates` |
| `zapier-workflows/` | development | `davila7/claude-code-templates` |
| `astro/` | web-development | `davila7/claude-code-templates` |
| `blockrun/` | web-development | `davila7/claude-code-templates` |
| `building-blog/` | web-development | `davila7/claude-code-templates` |
| `chrome-extension-developer/` | web-development | `davila7/claude-code-templates` |
| `drizzle-orm-expert/` | web-development | `davila7/claude-code-templates` |
| `electron-development/` | web-development | `davila7/claude-code-templates` |
| `exa-search/` | web-development | `davila7/claude-code-templates` |
| `expo-deployment/` | web-development | `davila7/claude-code-templates` |
| `fastapi-endpoint/` | web-development | `davila7/claude-code-templates` |
| `firecrawl-scraper/` | web-development | `davila7/claude-code-templates` |
| `hono/` | web-development | `davila7/claude-code-templates` |
| `keenable-search/` | web-development | `davila7/claude-code-templates` |
| `nextjs-app-router-patterns/` | web-development | `davila7/claude-code-templates` |
| `progressive-web-app/` | web-development | `davila7/claude-code-templates` |
| `react-component-performance/` | web-development | `davila7/claude-code-templates` |
| `react-native-architecture/` | web-development | `davila7/claude-code-templates` |
| `react-state-management/` | web-development | `davila7/claude-code-templates` |
| `roier-seo/` | web-development | `davila7/claude-code-templates` |
| `segment-cdp/` | web-development | `davila7/claude-code-templates` |
| `shopify-apps/` | web-development | `davila7/claude-code-templates` |
| `shopify-development/` | web-development | `davila7/claude-code-templates` |
| `sveltekit/` | web-development | `davila7/claude-code-templates` |
| `tailwind-design-system/` | web-development | `davila7/claude-code-templates` |
| `tanstack-query-expert/` | web-development | `davila7/claude-code-templates` |
| `tavily-web/` | web-development | `davila7/claude-code-templates` |
| `upstash-qstash/` | web-development | `davila7/claude-code-templates` |
| `web-performance-optimization/` | web-development | `davila7/claude-code-templates` |
| `zod-validation-expert/` | web-development | `davila7/claude-code-templates` |
| `zustand-store-ts/` | web-development | `davila7/claude-code-templates` |
| `alloydb-basics/` | database | `davila7/claude-code-templates` |
| `bigquery-basics/` | database | `davila7/claude-code-templates` |
| `cloud-sql-basics/` | database | `davila7/claude-code-templates` |
| `database-architect/` | database | `davila7/claude-code-templates` |
| `database-migration/` | database | `davila7/claude-code-templates` |
| `database-optimizer/` | database | `davila7/claude-code-templates` |
| `neon-instagres/` | database | `davila7/claude-code-templates` |
| `postgres-schema-design/` | database | `davila7/claude-code-templates` |
| `postgresql/` | database | `davila7/claude-code-templates` |
| `postgresql-optimization/` | database | `davila7/claude-code-templates` |
| `readonly-sql-guard/` | database | `davila7/claude-code-templates` |
| `sql-pro/` | database | `davila7/claude-code-templates` |
| `supabase-postgres-best-practices/` | database | `davila7/claude-code-templates` |
| `using-neon/` | database | `davila7/claude-code-templates` |

## Imported Design, Motion & UI Skills (Impeccable, Knowns UI, Transitions, Mobbin)

| Skill | Domain | Source |
| --- | --- | --- |
| `impeccable/` | design | `pbakaus/impeccable` |
| `knowns-ui/` | design | `knowns-dev/knowns-ui` |
| `transitions-dev/` | design | `Jakubantalik/transitions.dev` |
| `transitions-polish/` | design | `Jakubantalik/transitions.dev` |
| `transitions-ui-generation/` | design | `Jakubantalik/transitions.dev` |
| `mobbin-best-practices/` | design | `mobbin/skills` |
| `plain-writing/` | design | `mobbin/skills` |
| `redesign-screen/` | design | `mobbin/skills` |
| `search/` | design | `mobbin/skills` |

## Imported Spec Kit Skills (`github/spec-kit`, MIT)

| Skill | Domain | Source |
| --- | --- | --- |
| `speckit-analyze/` | development | `github/spec-kit` |
| `speckit-checklist/` | development | `github/spec-kit` |
| `speckit-clarify/` | development | `github/spec-kit` |
| `speckit-constitution/` | development | `github/spec-kit` |
| `speckit-converge/` | development | `github/spec-kit` |
| `speckit-implement/` | development | `github/spec-kit` |
| `speckit-plan/` | development | `github/spec-kit` |
| `speckit-specify/` | development | `github/spec-kit` |
| `speckit-tasks/` | development | `github/spec-kit` |

## Imported UIZZE & Taste Skills (`uizze/uizze`, `Leonxlnx/taste-skill`, MIT)

| Skill | Domain | Source |
| --- | --- | --- |
| `anti-ui-slop/` | design | `uizze/uizze` |
| `image-to-ui/` | design | `uizze/uizze` |
| `ui-design/` | design | `uizze/uizze` |
| `ui-radar/` | design | `uizze/uizze` |
| `uizze-ui/` | design | `uizze/uizze` |
| `taste-skill/` | design | `Leonxlnx/taste-skill` |

## Placement Per Harness

A skill here is the canonical source. Run `pact sync` (`npm run sync`) to
compile into target harnesses (`--targets all` for Antigravity, Claude Code,
Codex CLI, and OpenCode) or serve via `pact mcp` (`pact_list_skills`,
`pact_load_skill`):

- Antigravity CLI: project-local `.agents/skills/<name>/` (synced from
  `skills/` via `npm run sync`), `~/.gemini/antigravity-cli/skills/<name>/`
  (CLI-only), or `~/.gemini/skills/<name>/` (shared across Antigravity
  tools).
- Claude Code: `.claude/skills/<name>/` at the project root, or a
  user-level skills directory for cross-project use.
- Codex CLI: `.agents/skills/<name>/`, `.codex/skills.md`, and
  `pact_load_skill` over `pact mcp` (`harnesses/codex.md` §1, §4).
- OpenCode: `pact_load_skill` via `pact mcp` alongside `harnesses/opencode.md`.

Do not add a skill directory here without recording it above and in
`skills-lock.json` (for external imports), per `policies/skills.md` §6–7.
