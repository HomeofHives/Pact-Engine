# Project Context Specification v2

This file is a stable contract between a project and any AI agent working on it.
It provides the minimum durable context an agent needs before loading
task-specific details, per `docs/context-loading.md`.

Rules for this file:

- Keep it concise. List facts; do not paste detailed documentation.
- Point to authoritative sources instead of duplicating them.
- Never include secrets, credentials, API keys, tokens, or sensitive data.
- No provider-specific instructions. This file must work identically for any agent.
- Compatible storage location: `memories/projects/<project-id>/`.
  A context resolver is out of scope for this specification.

Durability legend used below:

- `[STABLE]` — durable project knowledge. Changes rarely. Safe to rely on.
- `[CURRENT]` — current state. Update as the project evolves. Prefer live
  sources over this section when they conflict.
- `[FUTURE]` — plans and direction. Not a commitment. Do not implement
  from this section alone.

Per `docs/context-loading.md`: load this file first for project scope,
then load only the authoritative sources and task-specific context the
task requires. Never treat summaries here as more authoritative than
the sources listed in section 7.

---

## 1. Project Identity [STABLE]

What this project is, in one place.

Belongs: project name, one-line description, repository URL, project ID
matching `memories/projects/<project-id>/`, owner or team contact.

Does not belong: status, dates, roadmap, stack, architecture.

- Project:
- Description:
- Repository:
- Project ID (`memories/projects/<project-id>/`):
- Owner:

## 2. Purpose [STABLE]

Why this project exists and what it intentionally does not do.

Belongs: problem solved, primary users, primary goals, explicit non-goals.

Does not belong: implementation details, current tasks, future features.

- Problem:
- Users:
- Goals:
  -
- Non-goals:
  -

## 3. Lifecycle / Current Status [CURRENT]

Where the project stands right now.

Belongs: lifecycle phase (e.g. exploring, building, operating, maintaining),
maturity, last reviewed date.

Does not belong: durable identity, task lists, detailed plans.
Temporary task state (branches, PRs, sprint boards) does not belong here.

- Phase:
- Maturity:
- Last reviewed (YYYY-MM-DD):

## 4. Technology Stack [STABLE, updated only when the stack changes]

The established stack, as a list. Details live in code and config.

Belongs: languages, frameworks, data stores, infrastructure actually in use.

Does not belong: prescriptive subsections per domain (not every project has
a frontend/backend), version history, setup instructions, alternatives
considered (those belong in decision records).

- Languages:
- Frameworks / runtimes:
- Data stores:
- Infrastructure / hosting:

## 5. Architecture Summary [STABLE, updated only when architecture changes]

A pointer to the architecture, not a copy of it.

Belongs: 3-5 sentence summary plus paths to authoritative architecture docs.

Does not belong: component details, data-flow diagrams, layer descriptions.
Full documentation lives in the sources below.

- Summary:
- Authoritative architecture docs:
  -

## 6. Important Constraints [STABLE]

Durable rules the agent must not violate.

Belongs: technical, security, compliance, or product constraints that
persist across tasks (e.g. must remain self-hostable, must not break
a public API contract).

Does not belong: current bugs, temporary workarounds, task instructions.

-
-

## 7. Authoritative Sources [STABLE, paths kept current]

Single source of truth for each concern. Agents must prefer these over
any summary in this file, per `docs/context-loading.md`.

Belongs: relative paths to architecture docs, decision records,
contracts/schemas, security policy, runbooks, contribution guide.

Does not belong: duplicated content from those sources.

- Architecture:
- Decisions:
- API / data contracts:
- Security:
- Operations / runbooks:
- Contributing:

## 8. Important Decisions [STABLE]

Index of decisions already made. Summaries only.

Belongs: one line per decision (what was decided and why, in one sentence)
plus a link to the full decision record.

Does not belong: full rationale, options considered, tradeoffs.
Those live in the linked decision records.

- [ ] Decision — reason. See: `<path-to-record>`
- [ ] Decision — reason. See: `<path-to-record>`

## 9. Current Focus [CURRENT]

What matters now. Update or prune regularly; delete stale entries.

Belongs: active priorities (up to 3-5), each with a pointer to the
tracking issue, plan, or authoritative doc.

Does not belong: durable knowledge, full task breakdowns, completed work.
Do not move temporary task state into permanent memory.

- [ ] Focus — see: `<path-or-issue>`
- [ ] Focus — see: `<path-or-issue>`

## 10. Known Technical Debt [CURRENT]

Acknowledged problems an agent should not be surprised by or replicate.

Belongs: short entries (symptom, impact, scope) with a pointer to the
tracking issue or code location.

Does not belong: fix plans (those are future direction or task state),
general complaints, speculative refactoring.

- [ ] Debt — impact — scope/see: `<path-or-issue>`

## 11. Future Direction [FUTURE]

Where the project may go. Informative only.

Belongs: candidate next steps and longer-term intent.

Does not belong: commitments, designs, task assignments. Do not implement
from this section without an explicit task request.

- [ ] Candidate — why it matters.
