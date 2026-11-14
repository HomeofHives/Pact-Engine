---
name: pr-description
description: Drafts pull request title and body from validated diff and opens or updates PR via GitHub MCP. Triggers when a change is ready to open or update a PR.
---

# Skill: Pull Request Description

## Trigger

- A scoped change is implemented, validated per `AGENTS.md` §14, and
  ready to open or update a pull request
- "write a PR description" / "open a PR for this"

## Scope

Drafts a PR title and body from the actual diff and, where available,
opens or updates the PR via the `github` MCP server. Does not decide
whether the change is ready to ship — that determination belongs to
the workflow that produced the change (`workflows/feature-development.md`
or `workflows/bug-fixing.md`), not to this skill.

## Procedure

1. Confirm the change is validated: re-check `AGENTS.md` §14 was
   actually completed for this diff, not assumed. Do not draft a PR
   for unvalidated work.
2. Run `git diff` and `git log` against the target branch to establish
   the actual change set. The PR body must reflect the diff, not the
   original task description — scope sometimes narrows during
   implementation.
3. Draft the PR body using `AGENTS.md` §24 Completion Report structure
   (Changed / Why / Validation / Risks / Follow-up) as the section
   shape, condensed for a PR audience.
4. If the `github` MCP server is `AVAILABLE`, use it to open or update
   the PR with the drafted title and body, and to apply labels only if
   explicitly instructed — do not invent label taxonomy.
5. If `github` is `UNAVAILABLE`, output the drafted title and body as
   text for the user to paste manually, and state that no PR was
   opened automatically.

## Boundaries

- Never push commits or force-push as part of this skill —
  `capabilities/git.md` and `AGENTS.md` §22 govern that separately and
  require explicit authorization.
- Never merge a PR as part of this skill.
- Use the `github` server's minimum necessary write scope (PR
  create/update); do not exercise administrative or repository-settings
  tools from this skill.

## Outputs

A PR title and body in the Changed/Why/Validation/Risks/Follow-up
shape, plus a one-line statement of whether it was opened/updated via
`github` MCP or produced as text for manual use.
