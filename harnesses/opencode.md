# OpenCode Harness Adapter

**Adapter Version:** v1
**Target Harness:** OpenCode / Muse Spark

This adapter maps OpenCode's native capabilities to the requirements defined in `docs/harness-adapter.md` and `docs/capability-discovery.md`. It describes how OpenCode executes the kit's protocol, not what the protocol is. Core kit contracts in `AGENTS.md` remain authoritative.

## 1. Capability Mapping

| Capability Category | Kit Requirement | OpenCode Status | Notes |
| --- | --- | --- | --- |
| File Read | MUST | AVAILABLE | Native read tool for files and directory inspection; supports scoped reads per task. |
| File Write | MUST | AVAILABLE | Native write/edit tools; creates and modifies files in scope. Respects `AGENTS.md` scope control. |
| Repo Search | MUST | AVAILABLE | Native glob and grep tools for fast pattern matching; use for existing utilities before creating new abstractions. |
| Git Inspection | MUST | AVAILABLE via shell | `git status --short`, `git diff`, `git log` via bash tool; no dedicated git UI, shell is authoritative. |
| Command Execution | MUST | AVAILABLE | Bash tool with PowerShell support; runs type checks, tests, lint/build per `AGENTS.md` validation. |
| MCP Integration | MAY | AVAILABLE WITH CONFIG | Supported via `opencode.json` MCP servers; if unconfigured, treat as `UNAVAILABLE` and degrade per Section 4. |
| Browser Access | MAY | LIMITED | Web fetch/search available when configured; no full interactive browser. Do not depend on it for core engineering tasks. |

All MUST capabilities are satisfied, so OpenCode is compatible per `docs/harness-adapter.md` §3 and §7.

## 2. Initialization Flow

Invoke OpenCode from the repository root so `AGENTS.md` and project context load first.

Exact CLI invocation:

```powershell
opencode "Read AGENTS.md and project context first, then perform capability discovery per docs/capability-discovery.md before implementing. Follow AGENTS.md scope, validation, and completion-report rules."
```

Prompt prefix for interactive sessions:

```text
Read AGENTS.md and project context first, then perform capability discovery per docs/capability-discovery.md before implementing.
```

Behavioral requirements on start:
1. Confirm repository root.
2. Load `AGENTS.md` contract for every task.
3. Load kit-owned contracts, roles, workflows, and memory as directed without substitution.
4. Establish task-relevant capabilities per `docs/capability-discovery.md` §5-§6 before relying on them.

## 3. Enforcement & Boundaries

- Scope control: OpenCode tends to implement broadly and may over-refactor if prompted vaguely. Rein it in by stating explicit in-scope/out-of-scope paths, citing `AGENTS.md` §7, and requiring reuse of existing utilities per §6. Record extra improvements as follow-ups instead of implementing them.
- Clarification: OpenCode provides a question tool but under default pressure may guess rather than stop. Require explicit clarification when ambiguity materially affects implementation per `AGENTS.md` §5. Do not invent requirements to resolve important ambiguity.
- Destructive operations: OpenCode permission controls are config-dependent and must not be assumed. Require human approval before deleting files, dropping data, rewriting history, removing dependencies, migrating irreversible data, or changing production configuration per `AGENTS.md` §22. Verify target and intent first; never perform destructive operations on assumptions.

## 4. Known Limitations & Graceful Degradation

Optional capabilities from `docs/harness-adapter.md` §4 that are limited or config-dependent in typical OpenCode setups:

- Browser access: limited to fetch/search; no interactive DOM control. Degrade by asking the user to perform manual browser verification and recording it as unverified in the completion report.
- Persistent memory: session-scoped by default. Degrade by relying on repository `memories/` and explicit context loading rather than assumed recall.
- Sandboxing: limited unless externally configured. Degrade by avoiding destructive or untrusted operations, requiring approval, and stating reduced confidence per `docs/harness-adapter.md` §8.
- Human approval controls: config-dependent. Degrade by treating all destructive actions as requiring explicit user confirmation regardless of tooling.
- GitHub integration / Parallel agents: config-dependent. Degrade by performing sequential scoped work and requesting manual `gh` execution by the user when unavailable.

Per `docs/harness-adapter.md` §8 and `docs/capability-discovery.md` §7: missing optional capabilities are not errors by default. State what is missing, what cannot be verified, and what follow-up is needed. Never invent a missing capability or silently substitute an unverified alternative.

## 5. Context Compaction & Recovery

- **Proactive compaction:** Run `/compact` in the OpenCode TUI/CLI before hitting the model's context ceiling.
- **Threshold configuration:** In `opencode.json` (project or `~/.config/opencode/opencode.json`, preserved outside Pact's managed `mcp` block), configure `compaction` (`auto: true`, `prune: true` to trim older tool outputs, `reserved` buffer tokens so compaction calls do not themselves overflow, and `keep.tokens` for verbatim recent turns).
- **Overflow recovery & continuity:** If compaction fails or recall degrades, start a clean session anchored on `AGENTS.md`, `memories/`, and `git status`, and pair with `skills/token-efficiency/SKILL.md` so large reads and tool outputs stay bounded (`docs/context-loading.md`).
