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

# 2. Context Hierarchy

Context is organized into the following hierarchy:

```text
Global
  ↓
Agent
  ↓
Project
  ↓
Task
  ↓
Implementation