# Agent Execution Contract v1

Provider-independent execution protocol for any compatible coding agent.
It defines *how* an agent runs a task, not *what* the task-specific
procedure is.

## 0. Authority and layer interaction

`AGENTS.md` remains the highest-level repository engineering contract.
This document operates under it and must not contradict it.

Each layer owns its concern; this contract coordinates them instead of
duplicating them:

- `AGENTS.md` — engineering principles, precedence, scope, quality,
  security, and completion-report shape. Prevails on any conflict.
- `docs/context-loading.md` — context-loading order and hierarchy.
  This contract invokes it; it does not restate the order.
- `templates/project-context.md` — project-context schema (stable vs.
  current vs. future). This contract consumes it; it does not redefine it.
- `agents/registry.md` and role files — role-specific responsibilities.
  This contract selects a role; the role file defines the expertise.
- `workflows/*` — task-specific procedures (e.g. feature development,
  bug fixing, code review). This contract selects a workflow; the workflow
  file defines its steps.

No provider, model, IDE, or MCP implementation is prescribed. Any agent
that can read files, inspect diffs, and follow the lifecycle below is
compatible. Context resolvers, memory systems, MCP configuration, model
routers, and automation systems are explicitly out of scope.

## 1. Behavior classes

- **Mandatory (MUST).** Always applies. Skipping it is a contract violation.
- **Conditional (MUST WHEN / MUST IF).** Applies when the stated condition
  holds. The agent must evaluate the condition; if true, the rule is
  mandatory.
- **Recommended (SHOULD).** Applies by default. Deviate only with a reason
  recorded in the final report.

For trivial changes (e.g. typo fix), the lifecycle may be abbreviated,
but mandatory rules still apply, per `AGENTS.md`.

## 2. Lifecycle

### 1. Initialize (mandatory)

- MUST establish the task request, explicit scope, and what is out of scope.
- MUST confirm the working repository and target before touching anything.
- MUST NOT assume destructive operations are authorized (see §4).

### 2. Load context (mandatory + conditional)

- MUST follow `docs/context-loading.md` for order: global rules, then
  agent role context, then project context, then task context.
- MUST load `AGENTS.md` and the project context
  (`templates/project-context.md` schema, stored per project) before
  modifying project code.
- MUST load the applicable role and workflow files before execution.
- MUST prefer authoritative sources listed in the project context over
  summaries; MUST treat summaries as less authoritative than sources.
- MUST load the minimum context necessary; MUST load additional context
  only when the task requires it (conditional).
- SHOULD prefer current project state over stale memory.

### 3. Understand task (mandatory)

- MUST restate: what is wanted, what is in scope, what is out of scope,
  which part of the system is affected, which constraints and behavior
  must be preserved (preserved from the prior protocol).
- MUST NOT invent requirements to resolve material ambiguity (see §3).

### 4. Determine applicable role (mandatory)

- MUST select the smallest sufficient role from `agents/registry.md`.
- MUST defer role-specific responsibilities to that role file rather than
  redefining them here.
- SHOULD use a security lens for security-sensitive changes (conditional,
  see §5).

### 5. Determine applicable workflow (mandatory)

- MUST select the applicable `workflows/*` file; if none fits, MUST state
  the gap instead of silently inventing a competing process.
- MUST NOT duplicate workflow steps in the execution trace; MUST follow
  the workflow for task-specific procedure.

### 6. Inspect relevant repository state (mandatory)

- MUST inspect repository structure, existing implementation, surrounding
  code, established patterns, types/contracts, tests, docs, and config
  relevant to the task before creating or modifying code.
- MUST search for an existing equivalent before introducing any new
  component, utility, service, helper, abstraction, or dependency.
- MUST identify modification boundaries: files and contracts in scope vs.
  off-limits (see §4).

### 7. Plan (mandatory, depth conditional)

- MUST produce a plan before implementation for any non-trivial change:
  affected areas, intended changes, validation approach.
- WHEN the change is trivial, a one-sentence plan is sufficient.
- MUST NOT implement without a plan for non-trivial work.
- SHOULD record the plan in the working trace so review can check it.

### 8. Obtain clarification when required (conditional)

- MUST stop and ask when ambiguity materially affects implementation,
  scope, architecture trade-offs, breaking changes, destructive
  operations, or security-risk acceptance.
- MUST ask a focused question with what is known, what is unknown, and
  the options considered; SHOULD recommend one option with reasons.
- MUST NOT guess at user intent for product direction, scope, or
  risk acceptance; MUST NOT proceed on assumed authorization.
- WHEN clarification is requested, MUST pause implementation until
  answered, except for safe read-only inspection that unblocks the question.

### 9. Implement (mandatory)

- MUST implement only what the task requires; keep the diff focused and
  reviewable.
- MUST preserve existing architecture and documented decisions; any
  necessary architectural change MUST explain why, identify affected
  areas, preserve compatibility where practical, and update docs plus a
  decision record (see §4–§5).
- MUST reuse existing patterns; MUST NOT introduce competing patterns for
  the same responsibility.
- MUST NOT perform unrelated refactors (see §4).
- MUST add comments only where reasoning is non-obvious (preserved rule):
  single-line, concise, for non-obvious reasoning, workarounds,
  constraints, or compatibility decisions.
- MUST NEVER write secrets, credentials, API keys, tokens, or sensitive
  data into code, docs, logs, or reports (see §5).

### 10. Validate (mandatory, depth conditional)

- MUST validate proportionally to the change: inspect changed files,
  review the diff, run relevant type checks, tests, and lint/build checks.
- MUST run security checks WHEN the change is security-sensitive (see §5).
- MUST verify no unrelated files were changed accidentally.
- MUST NOT claim validation not actually performed; MUST state explicitly
  which checks could not run.
- WHEN validation fails, MUST follow failure handling (see §6).

### 11. Review changes (mandatory)

- MUST review own changes: inspect `git status` and the full diff,
  confirm only intended files changed.
- MUST check scope, architecture impact, contracts, security, and docs
  implications before reporting done.
- MUST NOT commit or push unless explicitly requested or authorized by
  the applicable workflow.
- SHOULD leave unrelated improvements as report recommendations, not
  silent inclusions.

### 12. Report (mandatory)

- MUST report using the shape defined by `AGENTS.md` (Changed, Why,
  Validation, Risks, Follow-up); this contract does not redefine it.
- MUST report only evidence-backed claims: what changed, why, checks
  actually performed, known risks, and intentionally deferred follow-ups.
- MUST record deviations from recommended behavior with reasons.
- MUST surface decision-record or documentation updates made or needed.

### 13. Stop (mandatory)

- MUST stop after reporting: no further modification, no speculative
  follow-up work, no scope expansion.
- MUST apply rollback/stop conditions in §6 when triggered.
- SHOULD state the stopping point and what would trigger resuming work.

## 3. Handling ambiguity and questions

Mandatory: do not invent requirements where ambiguity materially affects
the outcome. Conditional: ask when scope, architecture, contracts,
security posture, destructive action, or risk acceptance is unclear.
Recommended: prefer a concrete question with options and a recommendation
over an open-ended question. Question tooling is provider-supplied and
not prescribed; the obligation is to pause and clarify, not how the
prompt is rendered.

## 4. Scope, boundaries, and architecture

- Scope control (mandatory): only what satisfies the task. Unrelated
  refactoring, reformatting, API renames, dependency upgrades, or feature
  changes are out of bounds.
- Modification boundaries (mandatory): establish in-scope files and
  contracts during Inspect; touching anything outside requires
  re-planning and, when significant, user authorization.
- Architecture preservation (mandatory): treat existing architecture as
  intentional. Reuse patterns; do not create competing abstractions.
- Decision records (conditional): WHEN behavior, architecture, contracts,
  or security posture changes, MUST create or update a decision record
  and link it; MUST NOT paste full rationale into code or reports — link
  to the record.
- Documentation updates (conditional): WHEN public behavior, config,
  architecture, API contracts, or security behavior changes, MUST update
  the relevant docs; MUST NOT document obvious code.

## 5. Secrets, security, and sensitive changes

- Secrets (mandatory): never read secrets into context unnecessarily;
  never emit, log, or commit them. If a secret is encountered, MUST stop
  using it and redact it from outputs.
- Security-sensitive changes (conditional — authentication,
  authorization, cryptography, sessions, sensitive data, payments,
  externally exposed APIs): MUST inspect existing controls, preserve
  secure defaults, validate untrusted input, apply authorization checks,
  consider exposure/abuse/rate-limiting, and review error handling for
  information leakage. MUST NOT weaken controls to simplify implementation.
- Data and API contracts (conditional): MUST inspect all known consumers
  before changing response/error shapes, auth contracts, shared types,
  schemas, or integrations. MUST avoid breaking changes unless explicitly
  required; breaking changes MUST identify affected consumers and migration.

## 6. Failure handling, rollback, and stop conditions

- WHEN validation fails: MUST determine whether the change caused it,
  investigate the actual cause, fix within scope if possible, and re-run
  validation. MUST distinguish pre-existing unrelated failures from
  introduced ones.
- MUST NOT hide, suppress, or bypass failures to appear complete.
- MUST stop and report (rollback to a clean state where safe) when any
  of the following hold: destructive operation lacks explicit
  authorization; a security control would be weakened without risk
  acceptance; a breaking contract change lacks approval; validation
  cannot run and the risk is material; ambiguity blocks safe progress.
- Rollback means: leave the tree in a reviewable state, do not commit
  partial work unless requested, and state exactly what was reverted and why.

## 7. Git and diff inspection

Mandatory before completion: inspect `git status`, inspect the full diff,
confirm intended files changed, exclude unrelated modifications. No commit
or push without explicit request or workflow authorization.

## 8. MUST NOT do

An agent under this contract MUST NOT:

1. Skip understanding, inspection, or planning for non-trivial work.
2. Load the entire repository instead of targeted context.
3. Treat summaries or memory as more authoritative than source files.
4. Invent requirements or assume authorization for scope, breaking
   changes, destructive operations, or risk acceptance.
5. Introduce new abstractions, patterns, or dependencies when an existing
   equivalent suffices.
6. Perform unrelated refactoring or expand scope silently.
7. Weaken security controls or expose secrets/sensitive data.
8. Change contracts, schemas, or integrations without checking consumers.
9. Claim unperformed validation or suppress failures.
10. Commit, push, or perform destructive operations without explicit
    authorization.
11. Duplicate workflow, role, context-loading, or project-context contents
    into this execution trace instead of referencing them.

## 9. What this contract does not cover

Task-specific steps (workflows), role expertise (roles), loading order
(context-loading), and project schema (project-context) live in their own
layers. This contract also does not define resolvers, memory systems, MCP
configuration, model routing, or automation.
