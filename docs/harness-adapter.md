# Harness Adapter Contract v1

Define the provider-independent interface between AI-Engineering-Kit
and external AI coding harnesses such as Claude Code, Codex CLI,
OpenCode, Aider, and future compatible tools.

This contract defines an integration boundary. It does not define
engineering behavior, project decisions, or task procedures.

## 1. What a harness adapter is

A harness adapter is an integration boundary, not an engineering role or workflow.

- A harness is an external tool that executes models, handles
  terminal/file interaction, and provides a UI/CLI.
- An adapter is the mapping between that harness's native capabilities
  and the interface this kit expects.
- Roles define expertise. Workflows define repeatable procedures.
  Adapters define connectivity. These concerns do not overlap.
- No adapter may redefine, bypass, or weaken the repository's
  `AGENTS.md` contract, roles, workflows, or validation expectations.

## 2. Provider independence

This contract is provider-independent.

- Claude Code, Codex CLI, OpenCode, Aider, and future compatible tools
  are examples of harnesses, not authorities.
- No specific provider, model, IDE, or tool implementation is
  authoritative or prescribed.
- Any harness that satisfies the minimum capabilities in §3 and the
  compatibility requirements in §7 is compatible.
- Kit contracts must not depend on provider-specific behavior,
  provider-specific configuration, or model-specific capabilities.

## 3. Minimum capabilities

A compatible harness MUST provide:

- Read repository files.
- Inspect repository structure.
- Search repository content.
- Inspect git status/diff.
- Modify files.
- Run project commands.
- Receive user instructions.
- Preserve the repository's `AGENTS.md` contract.
- Report validation results.

If any minimum capability is unavailable, the harness is not compatible
with this contract.

## 4. Optional capabilities

A compatible harness MAY provide:

- MCP/tool integration
- Persistent memory
- Browser access
- GitHub integration
- Parallel agents
- Model selection
- Sandboxing
- Human approval controls

Absence of an optional capability does not affect compatibility.
See §8 for graceful degradation.

## 5. What the AI-Engineering-Kit owns

The kit owns:

- engineering contracts
- roles
- workflows
- project context
- memory contracts
- validation expectations

The harness must consume these as given. It must not redefine them
or substitute provider-specific equivalents.

## 6. What the harness owns

The harness owns:

- model execution
- terminal/file interaction
- UI/CLI
- provider authentication
- tool invocation
- model-specific capabilities

The kit must not prescribe how the harness implements these concerns,
as long as §§3, 7, and 9 are satisfied.

## 7. Compatibility requirements

A harness is compatible when it:

- Provides all minimum capabilities in §3.
- Loads and obeys the repository's `AGENTS.md` contract for every task.
- Loads kit-owned contracts, roles, workflows, project context, and
  memory contracts as directed, without substitution.
- Performs repository operations only within scope and authorization
  rules defined by `AGENTS.md` and the selected workflow.
- Reports validation results honestly, distinguishing checks actually
  performed from checks that could not be run.
- Never requires changes to kit-owned contracts as a condition of use.

## 8. Graceful degradation

If an optional harness capability is unavailable, the kit should
continue operating where the engineering task can still be performed
safely.

- Missing optional capabilities MUST NOT be treated as errors by default.
- The agent MUST NOT invent a missing capability or silently substitute
  an unverified alternative.
- If a task genuinely requires an unavailable capability, the agent must
  state what is missing, what cannot be verified, and what follow-up is
  needed, per `AGENTS.md` completion-report rules.
- Reduced confidence or reduced automation resulting from a missing
  optional capability must be reported explicitly.

## 9. Security requirements

- Never require provider credentials in repository files.
- Never store API keys/tokens in kit files.
- Do not weaken repository security because a harness lacks a capability.
- Destructive actions remain subject to `AGENTS.md` authorization rules.

Provider authentication is a harness-owned concern and must remain
outside kit-owned files and contracts.

## 10. Versioning

- This contract is v1.
- Additive compatible changes remain v1.
- Breaking changes require v2 and migration guidance.

Additive changes include clarifications and new optional capabilities
that do not invalidate existing compatible harnesses. Any change that
redefines minimum capabilities, compatibility requirements, ownership
boundaries, or security requirements is breaking.

## 11. Adapter placement

Adapters are implementation-specific and should live outside the core
contract unless there is a strong reason otherwise.

- This document defines the interface. It is not an adapter.
- Provider-specific implementation files do not belong in the core kit
  by default.
- A provider-specific adapter should be added to the core kit only when
  there is a strong reason, such as a shared compatibility need that
  cannot reasonably be handled externally.

## 12. Capability matrix

| Capability | Requirement |
| --- | --- |
| Read repository files | MUST |
| Inspect repository structure | MUST |
| Search repository content | MUST |
| Inspect git status/diff | MUST |
| Modify files | MUST |
| Run project commands | MUST |
| Receive user instructions | MUST |
| Preserve the repository's `AGENTS.md` contract | MUST |
| Report validation results | MUST |
| MCP/tool integration | MAY |
| Persistent memory | MAY |
| Browser access | MAY |
| GitHub integration | MAY |
| Parallel agents | MAY |
| Model selection | MAY |
| Sandboxing | SHOULD when destructive or untrusted operations are involved, otherwise MAY |
| Human approval controls | SHOULD when destructive operations are involved, otherwise MAY |
| Provider credentials in repository or kit files | NOT REQUIRED — never required, never stored |

MUST means required for compatibility. SHOULD means expected by default
where applicable; absence must be handled by graceful degradation under
§8. MAY means optional. NOT REQUIRED means explicitly out of scope and
must not be required.

## 13. Example conceptual adapter flow

```text
User Request
   ↓
Harness
   ↓
AGENTS.md
   ↓
Context Loading
   ↓
Role Selection
   ↓
Workflow Selection
   ↓
Agent Execution Contract
   ↓
Repository Operations
   ↓
Validation
   ↓
Completion Report
```

The harness receives the user request and must operate under the
repository's AGENTS.md contract. It provides the capabilities required
to load context, select roles and workflows, execute repository
operations, validate changes, and report results according to the
Agent Execution Contract.
