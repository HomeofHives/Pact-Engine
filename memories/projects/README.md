# Project Memory Contract v1

Defines how project-specific engineering memory is structured, created,
updated, referenced, validated, and retired over a project's lifetime.
Applies to any project stored under `memories/projects/<project-id>/`.

Authority: `AGENTS.md` is the highest contract. This file operates under
it and must not contradict it. Related contracts own their concerns and
are referenced, not duplicated, here:

- `docs/context-loading.md` — loading order and hierarchy.
- `templates/project-context.md` — project-context schema (stable vs.
  current vs. future index of the project).
- `templates/decision-record.md` — decision-record schema.
- `docs/agent-execution.md` — execution lifecycle that consumes memory.
- `agents/registry.md` — role selection.

This contract is provider-independent and human-readable Markdown only.
Out of scope: memory resolver, scripts, MCP configuration, model or
provider behavior, automation.

## 1. Purpose

Project memory MUST preserve useful engineering knowledge that would
otherwise be expensive to rediscover: durable constraints, proven
patterns, gotchas, and the reasoning behind non-obvious states of the
project. It MUST NOT become a second documentation system; authoritative
project documentation remains where it lives, and memory points to it.

## 2. What belongs in project memory

A memory entry MUST be stable, reusable, and important to future
engineering work. Belongs:

- Durable constraints and non-obvious rules (e.g. "API v1 is frozen").
- Proven patterns and where they apply.
- Gotchas that previously cost significant debugging effort.
- Links to the authoritative source or decision record behind a fact.

## 3. What does NOT belong in project memory

MUST NOT store:

- Temporary task state (branches, PRs, sprint boards, to-do lists).
- Agent assumptions or unverified speculation.
- Secrets, credentials, API keys, tokens, or sensitive data.
- Full copies of architecture docs, ADRs, contracts, or runbooks.
- Provider- or model-specific instructions.

## 4. Stable knowledge vs. temporary task state

- Stable knowledge lives in memory until superseded or retired.
- Temporary task state MUST stay in the working trace or tracker, never
  in memory. When a task ends, its transient state MUST NOT be persisted
  as memory; only durable lessons MAY be, per section 15.

## 5. Relationship between layers

| Layer | Owns | Memory's relation |
|---|---|---|
| Project context (`templates/project-context.md` schema) | Concise index of the project: identity, status, pointers | Memory MUST be consistent with it; the context file is the entry point, memory files are detail behind it |
| Decision records (`templates/decision-record.md` schema) | Full rationale for a decision | Memory MUST link to the record, never paste its contents |
| Project memories (this contract) | Durable lessons and pointers | Index + lesson store, not documentation |
| Authoritative project docs and source code | Ground truth | Always more authoritative than memory (see sections 10–11) |

## 6. Recommended project memory structure

```text
memories/projects/<project-id>/
  project-context.md   # instance of the project-context schema (index)
  decisions/           # decision records (ADR schema), if kept with memory
  notes/               # durable lesson entries, one topic per file
```

SHOULD keep entries small and topical: one file per lesson or constraint
area. MAY omit `decisions/` when the project keeps records elsewhere; the
project-context file MUST then point to their real location.

## 7. Naming conventions

- `<project-id>` MUST be lowercase kebab-case, stable for the project's
  lifetime (e.g. `finance-os`, `flowpilot`).
- Memory files MUST use lowercase kebab-case ending in `.md`
  (e.g. `api-versioning-freeze.md`).
- Decision records MUST follow the project's ADR numbering
  (e.g. `adr-003-postgres-rls.md`).
- MUST NOT rename a `<project-id>` or published file without updating all
  references to it in the same change.

## 8. Memory lifecycle

- Create: MAY create an entry only when it meets section 2 and section 15.
  Each entry MUST state its source (link to code, doc, ADR, or issue).
- Update: MUST update the entry in place for corrections or refinements;
  MUST keep the source link current.
- Supersede: WHEN a newer entry replaces an older one, the old entry MUST
  be marked `Superseded by: <path>` at the top rather than silently
  edited, and the project-context index MUST point to the new entry.
- Retire: WHEN knowledge no longer applies, the entry MUST be deleted or
  moved to a `retired/` folder with a one-line reason; references to it
  MUST be removed or repointed in the same change.

## 9. Staleness rules

- Every entry SHOULD carry a `Last verified (YYYY-MM-DD)` line.
- Entries older than 90 days without verification SHOULD be treated as
  suspect: verify against the authoritative source before relying on them.
- The project-context `Last reviewed` date SHOULD trigger a memory pass:
  confirm, update, supersede, or retire entries as needed.
- Stale memory MUST NEVER override current project state or source files.

## 10. Authority rules

In descending authority: explicit user/task requirements > project-local
instructions and authoritative project sources (code, docs, schemas) >
project architecture and decision records > relevant project memory >
global engineering memory. Memory MUST NOT contradict a higher authority;
if it does, the higher authority wins until memory is corrected.

## 11. Conflict resolution

WHEN a memory disagrees with source code or authoritative documentation:

1. MUST trust the source, not the memory.
2. MUST flag the conflict in the final report.
3. MUST update, supersede, or retire the memory in the same change when
   the correction is within scope; otherwise MUST record it as follow-up.
4. MUST NOT edit the authoritative source to match a stale memory.

## 12. Preventing duplication

- MUST link to the authoritative source or decision record instead of
  copying its content.
- MUST search existing entries before creating a new one; if an entry
  covers the topic, update it instead.
- One fact SHOULD live in one entry; cross-reference rather than repeat.
- The project-context file MUST remain the single index; MUST NOT create
  competing indexes.

## 13. Sensitive information and secrets

MUST NEVER store secrets, credentials, API keys, tokens, personal data,
or other sensitive information in memory. If such data is encountered,
MUST redact it, MUST NOT propagate it, and SHOULD note only the safe
pointer (e.g. "see vault entry" without naming the secret's value).

## 14. How agents should reference project memories

- MUST load memory progressively per `docs/context-loading.md`: project
  context first, then only entries relevant to the task.
- MUST cite the memory file path when relying on it in a plan or report.
- MUST verify security-relevant or load-bearing memories against their
  linked authoritative source before acting on them.
- MUST NEVER assume all available memory is relevant.

## 15. When to create or update memory

An agent SHOULD create or update memory only when ALL of these hold:

1. The knowledge is stable and likely to recur.
2. It is not already recorded (or the existing entry is wrong).
3. Rediscovering it later would be expensive.
4. It contains no secrets or transient state.

Routine task progress, completed checklists, and per-task observations
MUST NOT become memory entries.

## 16. Version / evolution strategy

- This contract carries a version (`v1`). Changes MUST be additive and
  backward-compatible within a major version: existing project layouts
  MUST keep working.
- Breaking layout or schema changes REQUIRE a new major version and a
  migration note describing how existing projects move over.
- Existing projects MUST NOT be silently rewritten to a new version;
  migration is explicit and per-project.
