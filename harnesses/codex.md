# Codex CLI Harness Adapter

**Adapter Version:** v1
**Target Harness:** OpenAI Codex CLI

This adapter maps Codex CLI's native capabilities to the requirements
defined in `docs/harness-adapter.md` and `docs/capability-discovery.md`. It
describes how Codex CLI executes the kit's protocol, not what the
protocol is. Core kit contracts in `AGENTS.md` remain authoritative.

## 1. Capability Mapping

| Capability Category | Kit Requirement | Codex CLI Status | Notes |
| --- | --- | --- | --- |
| File Read | MUST | AVAILABLE | Native file read and directory listing. |
| File Write | MUST | AVAILABLE | Native patch/apply tool; respects `AGENTS.md` scope control §7. |
| Repo Search | MUST | AVAILABLE | Native search over the working tree. |
| Git Inspection | MUST | AVAILABLE via shell | `git status`, `git diff`, `git log` via the sandboxed shell tool. |
| Command Execution | MUST | AVAILABLE, SANDBOXED | Runs project commands inside the configured sandbox/approval mode (`suggest`, `auto-edit`, or `full-auto`); network access is commonly restricted by default profile. |
| MCP Integration | MAY | AVAILABLE WITH CONFIG | Servers declared in project `.codex/config.toml` or global `~/.codex/config.toml` (generated via `pact sync --targets codex`); confirm reachability since sandboxed network policy can block external calls. |
| Skills | MAY | AVAILABLE VIA PACT BRIDGE | Synced index `.codex/skills.md` + `.agents/skills/` plus MCP skill bridge (`pact_list_skills`, `pact_load_skill`) when connected to `pact mcp` / `pact mcp --gateway`. |
| Approval / Sandbox controls | SHOULD | AVAILABLE | Native approval modes map directly onto `AGENTS.md` §22 destructive-operation gating. |
| Browser Access | MAY | AVAILABLE WITH CONFIG | Via an MCP browser-automation server only; sandbox network policy still applies on top of MCP configuration. |

All MUST capabilities are satisfied, so Codex CLI is compatible per
`docs/harness-adapter.md` §3 and §7.

## 2. Initialization Flow

Invoke Codex CLI from the repository root so `AGENTS.md` and project
context load first.

Exact CLI invocation:

```bash
codex exec "Read AGENTS.md and project context first, then perform \
capability discovery per docs/capability-discovery.md before implementing. \
Follow AGENTS.md scope, validation, and completion-report rules."
```

Prompt prefix for interactive sessions:

```text
Read AGENTS.md and project context first, then perform capability discovery
per docs/capability-discovery.md before implementing.
```

Behavioral requirements on start:

1. Confirm repository root.
2. Load `AGENTS.md` contract for every task — Codex's own
   `AGENTS.md`-reading convention is the same file this kit defines;
   no translation layer is needed, but confirm no competing
   `AGENTS.md` exists higher in the directory tree that could shadow
   this kit's contract.
3. Load kit-owned contracts, roles, workflows, and memory as directed
   without substitution.
4. Confirm the active sandbox and approval mode before planning any
   step that needs command execution or file writes outside the
   working tree; a mode of `suggest`-only makes File Write and Command
   Execution `RESTRICTED`, not `AVAILABLE`, for this session.
5. Establish task-relevant capabilities per
   `docs/capability-discovery.md` §5-§6 before relying on them.

## 3. Enforcement & Boundaries

- Sandbox as enforcement, not merely convenience: Codex's approval
  modes are the direct mechanism for `AGENTS.md` §22's
  human-approval requirement. Do not request or script around a
  higher-trust approval mode to avoid friction; select the mode that
  matches the task's actual risk.
- Network policy: a default Codex sandbox profile commonly denies
  outbound network access. An MCP server that depends on network
  reachability (e.g. a web-scraping or GitHub server) can be
  correctly configured and still `UNAVAILABLE` at runtime. Verify
  reachability, do not assume it from config presence.
- Clarification: require explicit clarification when ambiguity
  materially affects implementation per `AGENTS.md` §5.
- Destructive operations: require human approval before deleting
  files, dropping data, rewriting history, removing dependencies,
  migrating irreversible data, or changing production configuration
  per `AGENTS.md` §22.

## 4. Known Limitations & Graceful Degradation

- Skills: no first-party equivalent confirmed at adapter-writing
  time. Degrade by implementing the equivalent procedure directly
  from `workflows/*` and `prompts/*` rather than assuming a packaged
  skill will load.
- MCP integration: config presence does not guarantee runtime
  reachability under sandbox network policy (§1, §3). Degrade by
  stating which tool call failed and why, rather than silently
  retrying with elevated permissions.
- Persistent memory: session-scoped by default. Degrade by relying on
  repository `memories/` and explicit context loading rather than
  assumed recall across sessions.
- Parallel agents: not a first-party capability as of this adapter's
  writing. Degrade by performing sequential scoped work.
- Browser access: present only when an MCP browser server is
  configured, connected, and reachable under sandbox policy. Degrade
  by requesting manual verification.

Per `docs/harness-adapter.md` §8 and `docs/capability-discovery.md` §7:
missing optional capabilities are not errors by default. State what is
missing, what cannot be verified, and what follow-up is needed. Never
invent a missing capability or silently substitute an unverified
alternative.

## 5. Context Compaction & Recovery

- **Proactive compaction:** Run `/compact` inside interactive Codex CLI
  sessions to summarize older turns before approaching the model
  context threshold.
- **Threshold configuration:** In `~/.codex/config.toml` (or
  `.codex/config.toml` outside Pact's managed `# BEGIN PACT MANAGED MCP`
  block), set `model_auto_compact_token_limit` (or
  `model_post_turn_compact_threshold_percent`) to trigger compaction
  earlier when working under stricter model or proxy context budgets.
- **Overflow recovery & continuity:** Keep non-interactive `codex exec`
  runs bounded via `pact resolve` and `skills/token-efficiency/SKILL.md`.
  If context saturates or degrades, start a new session reloading
  `AGENTS.md`, `memories/`, and `git status`, and never treat a
  compacted summary as more authoritative than source files
  (`docs/context-loading.md`).
