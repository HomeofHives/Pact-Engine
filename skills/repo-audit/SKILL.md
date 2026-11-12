---
name: repo-audit
description: Whole-repository audit covering architecture, code quality, and security before bootstrapping or onboarding. Triggers on "audit this repo" or onboarding to an unfamiliar codebase.
---

# Skill: Repository Audit

## Trigger

- "audit this repo" / "audit the codebase"
- Onboarding to an unfamiliar repository before the first task
- Immediately before `workflows/project-bootstrap.md`
- Do not trigger for a narrow, already-scoped task — use normal
  Inspect-step reading (`AGENTS.md` §6) instead. This skill is for a
  deliberate, whole-repository pass.

## Scope

Produces a structured understanding-and-risk report. Does not modify
code. Does not open issues or PRs — see `pr-description/` for that.

## Procedure

1. Run `docs/capability-discovery.md` §5 minimum discovery before
   anything else.
2. Follow the five-section structure in `prompts/repo-audit.md`
   (Project Understanding, Architecture Analysis, Code Quality,
   Security Review, Improvement Roadmap). That file remains the
   content authority; this skill adds tool orchestration around it.
3. For **Architecture Analysis** and **Code Quality**: use native
   repo-search and file-read tools first. Reuse of existing
   abstractions, per `AGENTS.md` §6, is a reading task, not a
   generation task — do not guess at structure you have not opened.
4. For **Security Review**: if the `semgrep` MCP server
   (`plugins/semgrep/plugin.json`) is `AVAILABLE` per capability
   discovery, run it against the full tree for this pass only — the
   diff-only scoping in that plugin's `enforcement` field applies to
   routine change review, not a one-time full audit. If `semgrep` is
   `UNAVAILABLE`, perform the review manually against
   `prompts/security-audit.md` and record the degraded method in the
   report per `docs/harness-adapter.md` §8.
5. If the `github` MCP server is `AVAILABLE` and the repository has a
   remote, pull open issue and PR titles only (not full bodies unless
   relevant) to cross-reference known gaps against the audit's own
   findings. Treat this as supplementary; absence of this server does
   not block the audit.
6. Classify every finding by severity (Critical/High/Medium/Low) as
   `prompts/repo-audit.md` §5 requires. Do not silently fix anything
   found — `AGENTS.md` §7 scope control applies; record findings as
   recommendations.

## Boundaries

- No file writes.
- No dependency installation beyond what the MCP servers above
  require to run (their own `npx`/`docker` invocation, not project
  dependencies).
- No destructive git operations under any circumstance in this skill.

## Outputs

The five-section report from `prompts/repo-audit.md`, with a
**Tooling Notes** subsection appended stating which MCP servers were
used, which were `UNAVAILABLE`, and what that means for report
confidence, per `docs/capability-discovery.md` §7.
