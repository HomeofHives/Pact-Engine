# Agent Registry v2

Role-selection contract. It selects RESPONSIBILITY for a task; it does not
prescribe any implementation, and it describes SELECTION, not EXECUTION.

Authority: `AGENTS.md` is the highest contract. `docs/agent-execution.md`
invokes this registry to select a role. Individual `agents/*.md` files own
role responsibilities; `workflows/*` files own task procedures. This file
duplicates neither; it only maps tasks to roles.

Out of scope: resolver, orchestration engine, MCP configuration, memory
system, model router, automation, scripts.

## Selection principle (deterministic)

1. Identify the dominant task responsibility.
2. Select the smallest sufficient primary role.
3. Add a supporting role only when its expertise is materially required.
4. Prefer one primary role over unnecessary multi-role execution.
5. Security-sensitive work may require Security as a supporting role.
6. Architecture-changing work may require Architect.
7. Implementation work normally uses Developer.
8. Failure investigation normally uses Debugger.
9. Quality/audit work normally uses Reviewer.

Primary owns the task outcome. Supporting lends its expertise lens and
hands findings back; it does not take over the task.

## Architect

- Primary responsibility: system design decisions, technology choices,
  structural reviews, technical risks. See `agents/architect.md`.
- Select when: the task changes or establishes structure, boundaries,
  technology choices, or needs a design with tradeoffs before code.
- Do NOT select when: the work implements an already-decided design or
  fixes a localized defect without structural impact.
- Typical signals: "redesign", "new system", "choose stack", "module
  boundaries", "design proposal", "structural review".
- Relevant workflows: `workflows/architecture-review.md`,
  `workflows/project-bootstrap.md`.
- Required role context: `agents/base-agent.md`, `agents/architect.md`.
- Primary or supporting: primary for design decisions; supporting when
  Developer or Debugger work touches architecture.
- Handoffs: Architect -> Developer (approved design for implementation);
  Architect -> Security (design with security surface for review).

## Developer

- Primary responsibility: implement features, refactor within existing
  patterns, write tests. See `agents/developer.md`.
- Select when: the task builds, changes, or refactors working code under
  an established design.
- Do NOT select when: the task is failure diagnosis without a known cause,
  a quality/security audit, or an undecided structural design.
- Typical signals: "new feature", "implement", "refactor", "add tests",
  "extend endpoint".
- Relevant workflows: `workflows/feature-development.md`.
- Required role context: `agents/base-agent.md`, `agents/developer.md`.
- Primary or supporting: primary for implementation; supporting when
  Debugger diagnoses a cause that needs a broader fix, or when Security
  or Reviewer findings need remediation.
- Handoffs: Developer -> Reviewer (implemented change for audit);
  Developer -> Security (change touching sensitive areas for review).

## Debugger

- Primary responsibility: reproduce failures, identify root cause,
  explain the failure mechanism, apply a minimal fix, verify resolution.
  See `agents/debugger.md`.
- Select when: something is broken and the cause is unknown or must be
  proven before fixing.
- Do NOT select when: the cause is already known and the work is pure
  implementation, or the task is a general audit without a failure.
- Typical signals: "production bug", "repro", "root cause", "regression",
  "intermittent failure".
- Relevant workflows: `workflows/bug-fixing.md`.
- Required role context: `agents/base-agent.md`, `agents/debugger.md`.
- Primary or supporting: primary for failure investigation; supporting
  when another role's change needs failure-mechanism analysis.
- Handoffs: Debugger -> Developer (diagnosed cause needing a larger fix);
  Debugger -> Reviewer (fix verification concerns worth auditing).

## Reviewer

- Primary responsibility: audit quality, naming, structure,
  maintainability, performance; surface bugs, debt, and concerns as
  precise recommendations without rewriting. See `agents/reviewer.md`.
- Select when: the task judges existing work rather than producing it.
- Do NOT select when: new code must be written, a failure must be
  diagnosed, or a design decision must be made.
- Typical signals: "audit", "review this code", "quality check",
  "find tech debt", "maintainability".
- Relevant workflows: `workflows/code-review.md`.
- Required role context: `agents/base-agent.md`, `agents/reviewer.md`.
- Primary or supporting: primary for audits; supporting as a
  post-implementation check on Developer or Debugger output.
- Handoffs: Reviewer -> Developer (findings for remediation);
  Reviewer -> Architect (structural concerns needing design input);
  Reviewer -> Security (suspected vulnerabilities for deeper review).

## Security

- Primary responsibility: authentication, authorization, API security,
  secrets handling, dependency risks, attack-surface and vulnerability
  review. See `agents/security.md`.
- Select when: the task concerns a vulnerability, authentication,
  authorization, secrets, sensitive data, or externally exposed surface —
  or reviews any of these.
- Do NOT select when: the task has no security surface and no sensitive
  data, contracts, or exposure decisions.
- Typical signals: "auth", "permissions", "vulnerability", "secrets
  exposure", "injection", "externally exposed API", "dependency risk".
- Relevant workflows: `workflows/code-review.md`,
  `workflows/architecture-review.md`, `workflows/feature-development.md`
  (when the feature has security surface).
- Required role context: `agents/base-agent.md`, `agents/security.md`.
- Primary or supporting: primary for vulnerabilities and security reviews;
  supporting when any other role's work touches a security surface.
- Handoffs: Security -> Developer (findings for remediation);
  Security -> Architect (systemic issues needing design change).

## Example combinations (selection only, not procedures)

- New feature -> Developer.
- Architecture redesign -> Architect.
- Production bug -> Debugger.
- Code quality audit -> Reviewer.
- Authentication / security vulnerability -> Security + Developer
  (Security primary for the vulnerability, Developer supporting for
  remediation; or reversed when remediation dominates — decide by rule 1).
- Architecture change involving security -> Architect + Security
  (Architect primary for structure, Security supporting for the surface).

## Specialized Sub-Agent Delegations (ECC Catalog)

When complex tasks benefit from fine-grained delegation, the primary role may delegate bounded sub-tasks to specialized agent definitions (in `.claude/agents/` for Claude Code or native subagents):

| Specialist | Parent Role | Domain | Responsibility |
| :--- | :--- | :--- | :--- |
| `planner` | Architect / Developer | `development`, `ai-ml` | Break down complex features into phased, verifiable execution plans |
| `chief-of-staff` | Architect | `ai-ml`, `development` | High-level orchestrator for multi-agent workstreams and milestones |
| `tdd-guide` | Developer | `development` | Enforces test-first development (Red -> Green -> Refactor) |
| `build-error-resolver` | Debugger | `development`, `production` | Diagnoses and surgically fixes build, compilation, and TypeScript breaks |
| `code-reviewer` | Reviewer | `development`, `cybersecurity` | Rigorous line-by-line review across severity tiers (P0/P1/P2) |
| `security-reviewer` | Security | `cybersecurity` | Scans for OWASP vulnerabilities, injection, secrets, and auth flaws |
| `e2e-runner` | Developer / Reviewer | `production`, `development` | Executes automated end-to-end integration and user-path tests |
| `doc-updater` | Reviewer / Developer | `development` | Synchronizes architecture decisions, APIs, and README documentation |

## Elephant-Goldfish Model (EGM) Sub-Agent Delegations

Fresh-context Goldfish reviewers and orchestrators from `google/elephant-goldfish-model` (Apache-2.0):

| Specialist | Parent Role | Domain | Responsibility |
| :--- | :--- | :--- | :--- |
| `egm-zoom-out` | Architect | `development`, `ai-ml` | Skeptical Architect auditing simplicity, minimalism, YAGNI, and reuse |
| `egm-comprehension` | Reviewer | `development`, `ai-ml` | Naive Reader auditing documents for undefined terms and clarity gaps |
| `egm-design` | Architect / Security | `development`, `production` | Hostile Design Critic auditing scalability, economics, and risks |
| `egm-implementation-readiness` | Architect / Developer | `development`, `production` | Pragmatic Tech Lead verifying actionable implementation plans |
| `egm-codebase-details` | Reviewer | `development` | Pedantic Technical Quality Auditor verifying codebase accuracy |
| `egm-inventive-catalyst` | Architect | `ai-ml`, `development` | TRIZ inventive problem-solving critic eliminating system contradictions |
| `egm-structural` | Reviewer | `design`, `development` | Structural Layout Validator checking heading hierarchy and templates |
| `egm-style` | Reviewer | `design`, `development` | Technical Copy Editor enforcing precision, brevity, and objective tone |
| `egm-synthesizer` | Architect | `ai-ml`, `development` | Intermediate Swarm Compiler deduplicating findings across Goldfish reviews |
| `egm-bootstrap-orchestrator` | Architect | `development` | Orchestrates directory README documentation and worker partitions |

## Impeccable Sub-Agent Delegations

Specialist frontend/design subagents from `pbakaus/impeccable` (Apache-2.0):

| Specialist | Parent Role | Domain | Responsibility |
| :--- | :--- | :--- | :--- |
| `impeccable-asset-producer` | Developer | `design` | Produces and optimizes visual/UI assets aligned with brand tokens |
| `impeccable-documenter` | Reviewer | `design`, `development` | Documents UI design decisions, tokens, and component contracts |
| `impeccable-finish-reviewer` | Reviewer | `design` | Reviews final visual polish, typography, spacing, and anti-patterns |
| `impeccable-manual-edit-applier` | Developer | `design` | Applies targeted visual/CSS edits from design critique notes |
| `impeccable-motion-reviewer` | Reviewer | `design` | Audits UI animations, easing, duration tokens, and reduced-motion rules |
