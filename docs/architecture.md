# Architecture

AI Engineering Kit (now **Pact**) is a provider-neutral engineering operating system for AI coding agents.

It provides:

1. Rules (`AGENTS.md`, `policies/`)
2. Context (`docs/context-loading.md`, `docs/context-intelligence.md`)
3. Agent Roles (`agents/registry.md`, `agents/*.md`)
4. Workflows (`workflows/*.md`)
5. Memory (`memories/global/`, `memories/projects/`)
6. Tools & Harnesses (`mcp/`, `plugins/`, `skills/`, `harnesses/`)

The system is designed so that agents can work across multiple projects without requiring the user to repeatedly explain the same engineering context.

---

## Core Flow

```text
User Request
     │
     ▼
Understand Task
     │
     ▼
Identify Scope
     │
     ▼
Load Relevant Project Context
     │
     ▼
Load Relevant Memory
     │
     ▼
Select Agent Role
     │
     ▼
Select Workflow
     │
     ▼
Inspect Repository
     │
     ▼
Create Implementation Plan
     │
     ▼
Implement
     │
     ▼
Validate
     │
     ▼
Review
     │
     ▼
Report
```
