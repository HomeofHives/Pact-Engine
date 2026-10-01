# Context Loading Specification

## Purpose

The Context Loading System determines what an AI agent should read before
planning or modifying a project.

The goal is:

- maximum relevant context
- minimum unnecessary context
- predictable agent behavior
- low token waste
- project continuity
- provider independence
- compatibility with future AI agents

Context must be loaded progressively rather than loading the entire
repository into the agent context.

---

# 1. Context Principles

The context system follows these principles:

1. Load the minimum context necessary to perform the task.
2. Prefer authoritative sources over duplicated summaries.
3. Load global rules before project-specific instructions.
4. Load project context before modifying project code.
5. Load task-specific workflows before execution.
6. Load additional context only when the task requires it.
7. Never assume that all available memory is relevant.
8. Never treat generated summaries as more authoritative than source files.
9. Prefer current project state over stale memory.
10. Context selection must be independent of the AI provider or model.

---

# 2. Authoritative Flow

The authoritative flow is:

```text
User Request
  ↓
Context Intelligence (Resolves Manifest)
  ↓
Agent Execution (Consumes Manifest)
```

- Context Intelligence resolves *what* to load and emits a Context
  Manifest conforming to `templates/context-manifest.yml`.
- Agent Execution strictly loads the files specified in that manifest.
  It does not guess additional scope.
- `docs/context-intelligence.md` is the authority on *what* gets
  selected. This document defines the order in which the selected
  items are loaded.

---

# 3. Context Hierarchy

Context is organized into the following hierarchy, resolved before
execution and consumed in order:

```text
Global (AGENTS.md)
  ↓
Context Manifest (resolved by Context Intelligence)
  ↓
Agent (role from manifest)
  ↓
Project (project context path from manifest)
  ↓
Task (memories, source files, capabilities from manifest)
  ↓
Implementation
```

The manifest is the sole handoff from resolution to execution. The
agent MUST load only the manifest plus the items the manifest references:
`required_contracts`, `project_context_path`, `relevant_memories`,
`relevant_source_files`, and `required_capabilities`. Anything listed
in `excluded_areas` MUST NOT be loaded unless the task is re-resolved
and a new manifest explicitly includes it.

---

# 4. Loading Order (Manifest-Driven)

1. Load global rules (`AGENTS.md`).
2. Load the resolved Context Manifest (`templates/context-manifest.yml`
   shape, per `docs/context-intelligence.md`).
3. Load the agent role context named in the manifest.
4. Load the project context at `project_context_path`.
5. Load task context strictly bounded by the manifest:
   `relevant_memories`, `relevant_source_files`, and
   `required_capabilities`.
6. Load the workflow named in the manifest before execution.
7. Load additional context only when the task requires it and the
   manifest is updated to include it. Never expand scope by guessing.

Minimum Sufficient Context applies end to end: never load the entire
repository when the targeted subsets in the manifest suffice. How items
are loaded is harness-specific and out of scope; this contract requires
only that the *order* above and the *bounds* in the manifest are honored,
independent of provider or model.