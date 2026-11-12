---
name: token-efficiency
description: Minimizes LLM input and output token consumption across all harnesses using Pact context scoping, CodeGraph symbol queries, Context-Mode sandbox derivation, MCP profile pruning, and terse output rules.
---

# Skill: Token Efficiency

## Trigger

- Any multi-file task, large codebase exploration, verbose test/build debugging, or explicit request to save tokens
- "save tokens" / "reduce token usage" / "optimize context" / "use minimal context"

## Scope

Governs how agents scope reads, filter shell/tool outputs, prune active MCP schemas, and format concise outputs across Antigravity, Claude Code, Codex CLI, and OpenCode. Never trades away security validation or required `AGENTS.md` §14 verification.

## Procedure

1. **Scope Context First (`pact resolve`):**
   - Run `pact resolve "<task>"` (or `node bin/pact.js resolve "<task>" --write`) before inspecting files.
   - Read only `relevant_source_files`; treat `excluded_areas` (`node_modules/`, `dist/`, `.turbo/`, `.pnpm-store/`, worktrees) as off-limits.
2. **Use Structural Code Index First (`codegraph`):**
   - If `.codegraph/` exists and `codegraph` MCP (`plugins/codegraph/plugin.json`) is `AVAILABLE`, call `codegraph_explore` once for call paths, definitions, and blast radius instead of running multi-turn grep + full-file read loops.
   - Do not re-open files already returned verbatim by `codegraph_explore` unless stale.
3. **Keep Raw Bytes Out of Context (`context-mode`):**
   - When `context-mode` MCP (`plugins/context-mode/plugin.json`) is `AVAILABLE`, process >200-line files, verbose test suites, logs, and web docs inside the sandbox (`ctx_execute`, `ctx_execute_file`, `ctx_batch_execute`, `ctx_fetch_and_index` + `ctx_search`), printing only the derived answer.
   - When `context-mode` is `UNAVAILABLE`, filter shell output at the source (`git diff --stat`, `git diff -- <path>`, `rg -n`, `Select-Object -First 40` / `-Last 40`).
4. **Slice Direct File Reads:**
   - When calling `read_file` (`mcp/tools/safe-reader.js`) or native read tools, always pass `start_line` / `end_line` and `max_bytes` rather than loading entire files.
5. **Prune Active MCP Tool Schemas (`pact sync --profile`):**
   - Avoid loading 10+ MCP server schemas on every turn (`full` profile) when only one domain is active. Switch harness profile before starting a focused session:
     - `pact sync --targets all --profile core` (`pact-governance`, `context7`, `context-mode`, `codegraph`)
     - `pact sync --targets all --profile backend` / `frontend` / `security` / `db`
   - Or use `pact mcp --gateway --profile <name>` to keep external tool definitions isolated behind a targeted profile.
6. **Compress Output Tokens:**
   - Answer in terse, high-signal engineering prose: drop filler, pleasantries, repeated context, and unrequested code dumps while keeping exact paths, symbols, commands, error strings, and `AGENTS.md` §24 completion fields (`Changed / Why / Validation / Risks / Follow-up`).

## Boundaries

- Never skip `AGENTS.md` §12 security checks, §14 validation runs, or §22 destructive-action confirmations to save tokens.
- Never truncate or hide failing test/error lines when diagnosing failures; summarize passing noise, preserve failing diagnostics verbatim.

## Outputs

Completed task using minimal sufficient context, plus exact token-saving profile/commands applied when configuring a workspace.
