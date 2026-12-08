# Claude Code Guidelines — Pact Engine

## Overview
Pact is a contract-driven context scoping, runtime guardrails, and multi-harness governance engine for AI coding agents.

## Core Protocols & Instruction Precedence
1. Strict adherence to `AGENTS.md` (universal engineering agent contract).
2. Before modifying code, inspect relevant architecture and load minimal targeted context per `AGENTS.md` §3.
3. Validate all changes with `npm test` and `npm run check` before reporting completion.

## Custom Commands & Skills
- `/rederive` or `/redrive`: Socratic codebase tutor for learning and understanding AI-generated projects or unfamiliar repositories from first principles (`.claude/skills/rederive/SKILL.md`).
- `/token-efficiency`: Context token minimization and AST indexing (`.claude/skills/token-efficiency/SKILL.md`).
- `/web-animation`: Living UI motion, micro-interactions, spring physics, and GSAP transitions (`.claude/skills/web-animation/SKILL.md`).
- `/production-readiness`: 8-point operational audit (health checks, timeouts, pooling, Sentry) (`.claude/skills/production-readiness/SKILL.md`).
- `/cloudflare`: Cloudflare Workers, Pages, DNS, and WAF security (`.claude/skills/cloudflare/SKILL.md`).
- `/fastify-backend`: Fastify routes, schema validation, and plugin encapsulation (`.claude/skills/fastify-backend/SKILL.md`).
- `/prisma-orm`: Prisma ORM schema modeling, migrations, and query optimization (`.claude/skills/prisma-orm/SKILL.md`).
- `/security-review`: Scoped security review and OWASP vulnerability analysis (`.claude/skills/security-review/SKILL.md`).
- `/repo-audit`: Whole-repository architecture and code quality audit (`.claude/skills/repo-audit/SKILL.md`).
- `/pr-description`: Scoped PR title and description drafting (`.claude/skills/pr-description/SKILL.md`).
- `/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-review-loop`, `/egm-bootstrap`, `/egm-drift-report`, `/egm-resolve`: Elephant-Goldfish Model (EGM) ideation, drafting, drift detection, and 5-phase fresh-context Goldfish peer review (`.claude/skills/egm-*/SKILL.md`, standards in `plugins/egm/resources/document_standards/`).

## Specialized Sub-Agents (`.claude/agents/` and `~/.claude/agents/`)
All 88 specialist personas (78 Pact/ECC + 10 EGM Goldfish reviewers) are registered as custom subagents in `.claude/agents/` and `~/.claude/agents/`.
- **Discovery Note**: `/list-agents` in Claude Code only displays active running teammate daemon sessions. To inspect configured subagent templates, use `/agents` or ask Claude in chat.
- **Invocation**: Claude Code invokes these subagents dynamically via the built-in `Agent` tool (`subagent_type: "<name>"`) or upon user prompt (e.g. "Use planner to map out...", "Run security-reviewer on...").
- **Key Sub-Agents**:
  - `planner`: Phased implementation planning, requirements analysis, dependency mapping.
  - `architect` / `code-architect`: System design, modular boundaries, cross-cutting patterns.
  - `chief-of-staff`: High-level multi-agent orchestration and epic coordination.
  - `tdd-guide`: Test-first development coach (Red -> Green -> Refactor).
  - `build-error-resolver`: Surgical compiler, bundler, and TypeScript error resolution.
  - `code-reviewer`: Line-by-line quality review across P0/P1/P2 severity tiers.
  - `security-reviewer` / `security`: OWASP vulnerabilities, injection, secrets, and auth audits.
  - `silent-failure-hunter`: Unhandled rejections, empty catches, and silent error detection.
  - `e2e-runner`: End-to-end integration and automated workflow verification.
  - `doc-updater`: Synchronization of README, API, and architectural documentation.

## ReDerive / Redrive Execution Protocol
When the user requests to "learn", "understand", or "explain" this codebase (or an AI-generated project), or invokes `/rederive` or `/redrive`:
- Strictly follow `.claude/skills/rederive/SKILL.md`.
- Act as a Socratic tutor: do NOT dump code or explain architecture upfront.
- Deconstruct the repository into 5 to 10 progressive system-design problems in `.rederive/map.md`.
- Present Problem 1 first and prompt the user to derive the architecture from first principles.
- Record breakthroughs and study points in `.rederive/log.md`.
