# Functional Domains Architecture

Pact organizes all installed skills, plugins, and MCP servers into purpose-driven functional domains. Each domain groups tools for a specific engineering discipline, allowing agents and users to activate focused capabilities without context saturation.

## Domain Overview

| Domain | Focus | Key Roles | Skills Included | MCP Plugins | Profile Name |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[development/](development/DOMAIN.md)** | APIs, Backend, Database, Frontend | `developer`, `architect` | `fastify-backend`, `fastify-best-practices`, `prisma-orm`, `prisma-cli`, `prisma-client-api`, `prisma-database-setup`, `prisma-driver-adapter-implementation`, `prisma-postgres`, `prisma-postgres-setup`, `prisma-upgrade-v7`, `prisma-mongodb-upgrade`, `prisma-compute`, `vercel-frontend`, `vercel-react-best-practices` | `prisma`, `context7`, `vercel` | `development` / `backend` / `frontend` |
| **[cybersecurity/](cybersecurity/DOMAIN.md)** | Security audits, OWASP, WAF, containment | `security`, `reviewer` | `security-review`, `repo-audit` | `semgrep`, `pact-governance`, `cloudflare` | `cybersecurity` / `security` |
| **[ai-ml/](ai-ml/DOMAIN.md)** | AST indexing, sandboxing, agent automation, Socratic derivation | `architect`, `developer` | `token-efficiency`, `agent-browser`, `rederive`, `redrive` | `codegraph`, `context-mode`, `playwright`, `firecrawl` | `ai-ml` / `core` |
| **[production/](production/DOMAIN.md)** | Readiness audits, health checks, edge & cloud infra, error tracking | `architect`, `developer`, `security` | `production-readiness`, `cloudflare`, `pr-description` | `cloudflare`, `sentry`, `vercel`, `github` | `production` / `cloud` |
| **[design/](design/DOMAIN.md)** | UI design, web animation, micro-interactions, tokens, slides | `designer`, `developer` | `web-animation`, `frontend-design`, `redesign-existing-projects`, `shadcn`, `ui-styling`, `ui-ux-pro-max`, `design-system`, `brand`, `design`, `banner-design`, `slides` | `chrome-devtools`, `context7` | `design` / `web` |

## Usage

### 1. Activating a Single Domain in Harnesses
To compile and restrict active MCP servers and skills to a specific functional domain across all harnesses:

```bash
# Development tools only
npm run dev        # or node bin/pact.js sync --profile development --targets all

# Cybersecurity tools only
npm run sec        # or node bin/pact.js sync --profile cybersecurity --targets all

# AI-ML & code comprehension tools only
npm run ai         # or node bin/pact.js sync --profile ai-ml --targets all

# Production readiness & monitoring only
npm run prod       # or node bin/pact.js sync --profile production --targets all

# Living UI & animation tools only
npm run design     # or node bin/pact.js sync --profile design --targets all

# Full stack (all domains enabled)
npm run full       # or node bin/pact.js sync --profile full --targets all
```

### 2. Instructing Agents via Natural Language
You can instruct agents to scope their context by domain name:
- *"Use the cybersecurity domain to audit our authentication flow"*
- *"Activate the development domain to build the new Fastify endpoint"*
- *"Use the design domain and web-animation skill to make the hero section lively"*
- *"Run a production domain review on our pre-deployment checklist"*
