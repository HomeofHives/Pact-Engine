# Claude Code Harness Adapter

**Adapter Version:** v1
**Target Harness:** Claude Code (terminal, VS Code, and JetBrains variants)

This adapter maps Claude Code's native capabilities to the requirements
defined in `docs/harness-adapter.md` and `docs/capability-discovery.md`. It
describes how Claude Code executes the kit's protocol, not what the
protocol is. Core kit contracts in `AGENTS.md` remain authoritative.

## 1. Capability Mapping

| Capability Category | Kit Requirement | Claude Code Status | Notes |
| --- | --- | --- | --- |
| File Read | MUST | AVAILABLE | Native Read tool, including partial-file and directory listing. |
| File Write | MUST | AVAILABLE | Native Write/Edit tools; respects `AGENTS.md` scope control §7. |
| Repo Search | MUST | AVAILABLE | Native Grep/Glob tools. |
| Git Inspection | MUST | AVAILABLE via shell | `git status`, `git diff`, `git log` via the Bash tool. |
| Command Execution | MUST | AVAILABLE | Bash tool runs project commands, tests, lint/build per `AGENTS.md` §14. |
| MCP Integration | MAY | AVAILABLE WITH CONFIG | Project (`.mcp.json`), user, and enterprise-scoped MCP servers; confirm active servers in-session before relying on them. |
| Skills | MAY | AVAILABLE WITH CONFIG | Native Skills: `SKILL.md` packages under a project's `.claude/skills/` or a user-level skills directory, loaded automatically when the request matches a skill's description. |
| Subagents | MAY | AVAILABLE WITH CONFIG | Project-defined subagents in `.claude/agents/`; distinct from this kit's `agents/*.md` role documents — do not conflate the two (§3). |
| Persistent memory | MAY | AVAILABLE WITH CONFIG | `CLAUDE.md` project memory, separate from this kit's `memories/` contract. |
| Browser Access | MAY | AVAILABLE WITH CONFIG | Via an MCP browser-automation server; no capability without one configured. |

All MUST capabilities are satisfied, so Claude Code is compatible per
`docs/harness-adapter.md` §3 and §7.

## 2. Initialization Flow

Invoke Claude Code from the repository root so `AGENTS.md` and project
context load first.

Exact CLI invocation:

```bash
claude "Read AGENTS.md and project context first, then perform capability \
discovery per docs/capability-discovery.md before implementing. Follow \
AGENTS.md scope, validation, and completion-report rules."
```

Prompt prefix for interactive sessions:

```text
Read AGENTS.md and project context first, then perform capability discovery
per docs/capability-discovery.md before implementing.
```

Behavioral requirements on start:

1. Confirm repository root.
2. Load `AGENTS.md` contract for every task — Claude Code's own
   `CLAUDE.md`, if present, supplements this kit's contracts and must
   not contradict or substitute for them (`docs/harness-adapter.md`
   §5).
3. Load kit-owned contracts, roles, workflows, and memory as directed
   without substitution.
4. Run `/mcp` to confirm which configured servers are actually
   connected this session; an unconnected server is `UNAVAILABLE`.
5. Establish task-relevant capabilities per
   `docs/capability-discovery.md` §5-§6 before relying on them.

## 3. Enforcement & Boundaries

- Native subagents vs. kit roles: Claude Code's `.claude/agents/`
  subagents are a harness-level delegation mechanism, distinct from
  this kit's `agents/registry.md` role-selection contract. When both
  exist, `agents/registry.md` governs which expertise lens applies to
  the task; a native subagent may be the execution mechanism for that
  lens, but must still operate under `AGENTS.md`. Do not let a native
  subagent definition redefine a kit role's scope.
- Native skills vs. this kit's skills: a Claude Code Skill loaded from
  `.claude/skills/` is subject to `policies/skills.md` in full —
  trigger discipline, precedence below project-local instructions, and
  the provenance check in `policies/skills.md` §7 — exactly as if it
  were installed under this kit's own `skills/` directory.
- Clarification: require explicit clarification when ambiguity
  materially affects implementation per `AGENTS.md` §5.
- Destructive operations: require human approval before deleting
  files, dropping data, rewriting history, removing dependencies,
  migrating irreversible data, or changing production configuration
  per `AGENTS.md` §22, regardless of any auto-accept or
  permission-mode setting active in the session.

## 4. Known Limitations & Graceful Degradation

- MCP integration: connection is session-dependent; a server present
  in config can still fail to start. Verify with `/mcp` before relying
  on a tool's output.
- Subagents: context handoff between the main agent and a subagent is
  harness-managed; this kit's context-loading order
  (`docs/context-loading.md`) must still be honored inside each
  subagent's own context, not assumed inherited.
- Persistent memory: `CLAUDE.md` is harness-level and session-durable
  but not equivalent to this kit's `memories/` contract. Do not treat
  one as a substitute for the other; project memory belongs in
  `memories/projects/<project>/`.
- Browser access: present only when an MCP browser server is
  configured and connected. Degrade by requesting manual verification.

Per `docs/harness-adapter.md` §8 and `docs/capability-discovery.md` §7:
missing optional capabilities are not errors by default. State what is
missing, what cannot be verified, and what follow-up is needed. Never
invent a missing capability or silently substitute an unverified
alternative.

## 5. Context Compaction & Recovery

- **Proactive compaction:** Run `/compact` before context saturation.
  When routing through third-party proxies or routers (such as
  `claude-code-router` / OpenAI-compatible endpoints), set
  `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=70` (and keep any router
  `longContextThreshold` well below the upstream model's hard limit,
  e.g. `650000` for a 1M limit) because Claude Code's token counter can
  undercount upstream tokenizers and overshoot hard limits before
  auto-compaction fires.
- **Overflow recovery (`/compact` HTTP 400):** If a session exceeds the
  upstream context limit so `/compact` itself fails, run `/rewind` (or
  press `Esc` twice), select an earlier turn, and choose
  **Conversation only** — never restore code when uncommitted workspace
  changes exist — then run `/compact`. If rewind cannot bring history
  under the limit, run `/clear` and resume from `AGENTS.md`,
  `memories/`, and `git status`.
- **Post-compaction continuity:** Summaries are lossy; after
  compaction or `/clear`, re-anchor on `AGENTS.md`, `docs/context-loading.md`,
  and `skills/token-efficiency/SKILL.md` (`pact resolve`, `codegraph`,
  `context-mode`) rather than trusting recalled details over source
  files.
