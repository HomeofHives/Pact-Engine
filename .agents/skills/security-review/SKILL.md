---
name: security-review
description: Diff-scoped security review covering OWASP vulnerabilities, authentication, authorization, and sensitive surfaces. Triggers on security review requests or sensitive changes.
---

# Skill: Security Review

## Trigger

- Task selected the Security role per `agents/registry.md`
- "security review" / "check this for vulnerabilities"
- Any change touching authentication, authorization, secrets handling,
  cryptography, session management, payment/financial operations, or
  an externally exposed API, per `AGENTS.md` §12

## Scope

Reviews a specific diff or file set for security issues. Does not
perform a whole-repository audit — use `repo-audit/` for that. Does
not fix issues directly; produces findings for the Developer role to
remediate, per `agents/registry.md` Security→Developer handoff.

## Procedure

1. Run `docs/capability-discovery.md` §5 minimum discovery, plus git
   diff inspection scoped to the change under review.
2. Follow `prompts/security-audit.md` for the review dimensions (OWASP
   Top 10, authentication, authorization, insecure data handling, API
   vulnerabilities, secret exposure) and its per-issue report shape
   (Severity / Location / Risk / Fix / Reason).
3. If the `semgrep` MCP server is `AVAILABLE`, run it against the
   changed files only (`plugins/semgrep/plugin.json` enforcement:
   diff-scoped, not full-tree, for routine review). Treat findings as
   candidates, not verdicts — confirm each against the actual code
   before reporting it; static analysis produces false positives.
4. If `semgrep` is `UNAVAILABLE`, perform the review manually against
   the same dimensions and state the degraded method explicitly in
   the report.
5. Cross-check every finding against `AGENTS.md` §12 and §13 (data/API
   contract implications) before finalizing severity.

## Boundaries

- No file writes. This skill reports; it does not remediate.
- Do not weaken an existing security control to "test" whether it is
  the cause of a finding.
- Do not include working exploit payloads in the report beyond what is
  necessary to demonstrate the issue to the Developer role addressing
  it.

## Outputs

A findings list in the `prompts/security-audit.md` shape (Severity,
Location, Risk, Fix, Reason per issue), with a **Tooling Notes**
subsection stating whether `semgrep` ran and what, if anything, was
reviewed manually instead.
