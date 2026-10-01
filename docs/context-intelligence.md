# Context Intelligence Contract v1

Define a provider-independent protocol for resolving minimum sufficient
context, task classification, repository mapping, and context manifest
generation before code execution begins.

This contract complements, but does not duplicate:

- `AGENTS.md` — engineering principles, authorization, security, and
  completion-report shape. Prevails on any conflict.
- `docs/context-loading.md` — context-loading order and hierarchy.
- `docs/capability-discovery.md` — Capability Discovery Contract v1.
- `docs/agent-execution.md` — Agent Execution Contract v1.

Where those documents define requirements, this document defines how to
resolve *what* context is needed before relying on it.

## 1. Authority and scope

This contract operates under `AGENTS.md` and integrates with
`docs/context-loading.md`, `docs/capability-discovery.md`, and
`docs/agent-execution.md`.

- `AGENTS.md` defines engineering authority, precedence, scope control,
  security, and the completion-report shape. It prevails on any conflict.
- `docs/context-loading.md` defines the loading order and hierarchy.
  This contract resolves which items fill that order; it does not restate it.
- `docs/capability-discovery.md` (Capability Discovery Contract v1)
  establishes actual runtime capability state. This contract invokes it
  during Capability Assessment; it does not redefine states or evidence rules.
- `docs/agent-execution.md` (Agent Execution Contract v1) defines how a
  task runs. This contract produces the Context Manifest that execution
  consumes; it does not define execution procedure.

Context Intelligence is an analysis and selection layer only. It MUST NOT:

- modify source code
- perform workflow implementations
- execute migrations, refactors, or fixes
- commit, push, or perform destructive operations

Its only output is a resolved Context Manifest plus supporting rationale.
Execution begins only after resolution completes.

## 2. Core principles

- Minimum Sufficient Context: never load the entire repository when
  targeted subsets suffice. Prefer structural boundaries, entry points,
  and directly referenced symbols over full file ingestion.
- Deterministic Resolution: given the same task description and
  repository state, selection of project context, memories, and roles
  must follow predictable rules. Same inputs yield the same manifest
  shape; differences must be explainable by changed inputs.
- Separation of Resolution and Execution: the resolver selects *what*
  to load; the harness handles *how* it is loaded. No provider,
  model, IDE, or tool-specific loading mechanism is prescribed here.

Additional rules:

- Prefer authoritative sources over summaries; never treat memory or
  generated summaries as more authoritative than source files.
- Prefer current repository state over stale memory.
- Never assume unassessed memory is relevant.
- Resolution must be provider-neutral and proportional to the task.

## 3. Resolution pipeline

Resolution proceeds sequentially. Each stage constrains the next. Do not
skip a stage for non-trivial work; for trivial work, stages may be
abbreviated but must still be considered.

### Stage 1 — Task Classification

Classify the task into exactly one primary type:

- Architecture
- Feature
- Bug
- Review
- Security
- Bootstrap

Classification drives default roles, workflows, and mapping depth.
If no type fits, state the gap instead of inventing a competing type,
and select the closest type only as a provisional label with rationale.
Record ambiguity that materially affects classification.

### Stage 2 — Project Identification

Match the repository to its durable project record
(`memories/projects/<project-id>` or equivalent project-context store).

- Confirm repository root and identity before selecting memory.
- Load only the project record matching the current repository.
- If multiple candidates exist, select by explicit repository identity,
  not by name similarity alone.
- If no match exists, record the project as unidentified and proceed
  under graceful degradation (see §6).

### Stage 3 — Capability Assessment

Invoke Capability Discovery Contract v1 scoped to the classified task.

- Establish only task-relevant capabilities (e.g. file read, repository
  search, git status/diff, test/build execution where required).
- Do not exhaustively probe unrelated categories.
- An `UNKNOWN` or `UNAVAILABLE` capability that the task depends on
  must narrow scope or stop resolution per `AGENTS.md`.
- Record capability constraints in the manifest so execution does not
  plan against unverified access.

### Stage 4 — Repository Mapping

Identify structural boundaries, entry points, and symbols relevant to
the classified task (see §5 for strategy).

Output of this stage is a bounded set of candidate source files and
explicitly excluded areas — not file contents. Content loading remains
the responsibility of the execution layer under
`docs/context-loading.md` and `docs/agent-execution.md`.

### Stage 5 — Memory Selection

Select only durable memories relevant to the task:

- Gotchas and constraints that affect the mapped area.
- Architecture Decision Records (ADRs) that govern the mapped area.
- Security controls and contract decisions touching the mapped area.

Rules:

- Relevance is determined by overlap with task type and mapped files,
  not by recency or volume.
- Stale memory that conflicts with current repository state loses to
  current state; record the conflict.
- Unassessed or unrelated memory is excluded and must not be loaded.

### Stage 6 — Manifest Generation

Emit a standardized Context Manifest conforming to §4. The manifest is
the sole handoff from resolution to execution. It must be complete
enough that execution can load context without re-resolving scope.

## 4. Context Manifest specification

The manifest MUST specify the following fields. Additional advisory
fields are permitted only if clearly marked as extensions.

- `project_id`: matched project identifier, or `unidentified` with reason.
- `task_type`: one of Architecture, Feature, Bug, Review, Security,
  Bootstrap (plus provisional flag when applicable).
- `roles`: `primary` role and any `supporting` roles selected from the
  role registry. Smallest sufficient set only.
- `workflow`: applicable workflow file (e.g. `workflows/*`), or stated
  gap when none fits.
- `required_contracts`: contracts the task operates under (always
  includes `AGENTS.md`; plus relevant entries among context-loading,
  capability-discovery, agent-execution, and project-specific contracts).
- `project_context_path`: path to the authoritative project-context
  record for the identified project.
- `relevant_memories`: bounded list of selected memory identifiers
  (gotchas, ADRs) with one-line relevance rationale each.
- `relevant_source_files`: bounded list of mapped file or symbol paths
  in scope for loading. Must not expand to the whole repository for
  non-bootstrap tasks.
- `required_capabilities`: task-relevant capabilities with states
  established during Stage 3.
- `excluded_areas`: directories, subsystems, or categories explicitly
  out of scope, with brief reason.

Illustrative shape (YAML or JSON equivalent):

```yaml
project_id: example-project
task_type: Bug
roles:
  primary: debugger
  supporting: []
workflow: workflows/bug-fixing.md
required_contracts:
  - AGENTS.md
  - docs/context-loading.md
  - docs/capability-discovery.md
  - docs/agent-execution.md
project_context_path: memories/projects/example-project/context.md
relevant_memories:
  - id: adr-003-error-handling
    relevance: governs error shape in mapped area
relevant_source_files:
  - src/orders/validate.ts
  - src/orders/errors.ts
required_capabilities:
  - capability: file read
    state: AVAILABLE
  - capability: tests
    state: UNKNOWN
excluded_areas:
  - docs/archive/
  - src/billing/
```

Field semantics, not serialization, define conformance. Structural
changes to this schema require a major version bump (see §7).

## 5. Repository mapping strategy

Structural indexing resolves scope without full file ingestion.

- Build the map from hierarchy first: directory tree, module
  boundaries, entry points (mains, routers, public exports), and
  configuration that defines scope.
- Derive exported signatures next: public functions, classes,
  interfaces, and contract types at module boundaries.
- Derive dependency edges only as far as the task requires: direct
  imports of mapped files, known consumers of touched contracts, and
  test files covering mapped behavior.

Differentiate two depths:

- Shallow scan (file existence/tree): directory listing, file presence,
  naming conventions, and top-level module boundaries. Sufficient to
  establish scope and exclusions. Always performed first.
- Deep inspection (symbols/interfaces): exported signatures, type and
  contract definitions, and interface-level references within the
  shallow-bounded set. Performed only on files surviving the shallow
  filter, and only to the depth the task type requires (e.g. Review
  and Security typically require deeper interface inspection than a
  typo-level Bug).

Rules:

- Never ingest full file bodies during mapping; read only what is
  needed to establish boundaries and signatures.
- A Bootstrap task is the exception that permits repository-wide
  shallow scan; even then, deep inspection remains targeted.
- Record why each included path is relevant and why each excluded
  area is out of scope.

## 6. Graceful degradation and fallbacks

When project memory or repository maps are missing or incomplete:

- Missing project record: mark `project_id` as `unidentified`, proceed
  on repository state alone, and narrow memory selection to none.
  Do not invent project history.
- Incomplete repository map: proceed on the verified shallow scan,
  mark unmappable areas explicitly, and constrain execution to verified
  scope. Do not assume contents of unreadable areas.
- Missing or `UNKNOWN` capabilities: narrow scope, defer dependent
  validation, or stop per `AGENTS.md`. Never plan against assumed access.
- Stale or conflicting memory: prefer current repository state, record
  the conflict in the manifest rationale, and exclude the stale entry
  from `relevant_memories`.

All degradations, narrowed scope, and reduced confidence must be visible
in the manifest (via `excluded_areas`, capability states, or rationale
annotations) so execution and the final completion report reflect actual
limitations. Do not present degraded resolution as full resolution.

## 7. Versioning

- Contract version: v1
- Compatible additive changes remain v1. Additive includes
  clarifications, new optional manifest annotations, and new task-type
  guidance that does not invalidate existing manifests.
- Structural changes to the manifest schema in §4, redefinition of
  pipeline stages in §3, or changes to resolution rules in §2 and §5
  require v2 with migration guidance.

## 8. Provider neutrality

This contract is provider-neutral.

- No vendor-specific procedures, models, IDEs, or tooling are required.
- No resolver scripts or implementations are part of this contract.
- Harness-specific loading mechanics belong outside the core contract.
