# Skills Contract v1

## 1. Purpose

Define a provider-neutral protocol for packaged, invocable procedures
("skills") that extend an agent's default behavior for a recurring kind
of work, without hardcoding that procedure into `AGENTS.md`, a role, or
a workflow.

This contract complements, but does not duplicate:

- `AGENTS.md` — engineering principles, authorization, security, and
  completion-report shape. Prevails on any conflict.
- `agents/registry.md` — role selection.
- `workflows/*` — repeatable task procedures a role follows directly.
- `policies/mcp.md` — external tool/data integration via MCP.

## 2. What a skill is, and is not

A skill is a self-contained instruction bundle (a `SKILL.md` plus
optional scripts, templates, or reference files) that an agent loads
on demand when the current task matches the skill's declared scope.

- A skill is not a role. Roles define expertise and responsibility
  (`agents/registry.md`). A skill is reusable procedure or domain
  knowledge a role draws on.
- A skill is not a workflow. A workflow (`workflows/*`) defines how
  this kit expects a task to proceed end to end. A skill may implement
  one part of a workflow's procedure in packaged, reusable form.
- A skill is not an MCP server. MCP servers (`policies/mcp.md`) expose
  external tools and data. A skill may instruct an agent to use an MCP
  tool, but a skill itself grants no new execution capability.
- A skill never overrides `AGENTS.md`, authorization rules, scope
  control, or validation requirements. A skill operates inside them.

## 3. Skill package shape

```text
skills/<skill-name>/
  SKILL.md         — required: trigger conditions, procedure, boundaries
  reference/        — optional: lookup material loaded only when needed
  scripts/          — optional: deterministic helper scripts, never
                       destructive by default, never auto-executed
                       without the capability checks in
                       docs/capability-discovery.md
```

`SKILL.md` may begin with YAML frontmatter (`name`, `description`) for harness auto-discovery, and must state, in this order:

1. **Trigger** — the concrete request shapes that should load this
   skill. Narrow and specific; a vague trigger causes false activation.
2. **Scope** — what the skill covers and, explicitly, what it does not.
3. **Procedure** — the steps the agent follows once triggered.
4. **Boundaries** — destructive actions, external calls, or scope
   expansions the skill must not perform without the authorization
   `AGENTS.md` §21 and §22 require.
5. **Outputs** — what the agent produces or reports when the skill
   completes.

## 4. Activation rule

- A skill activates only when the current task matches its declared
  trigger. Do not load a skill "just in case."
- When two skills could both match, select the narrower, more specific
  skill. Do not run both unless the task genuinely spans both scopes.
- Activating a skill does not bypass `docs/capability-discovery.md`.
  If the skill's procedure depends on a capability that is `UNKNOWN` or
  `UNAVAILABLE`, resolve it or degrade per that contract before
  proceeding.
- A skill that requires an MCP tool must name that tool and its
  governing entry in `plugins/registry.md`. If that tool is not
  configured, treat the dependent step as `UNAVAILABLE` and report the
  limitation; do not invent the tool's output.

## 5. Precedence

Skills sit below project-local instructions and documented architecture
decisions, and below the assigned agent role, in the authority order
set by `AGENTS.md` §2. A skill never instructs an agent to:

- bypass scope control (`AGENTS.md` §7),
- skip validation (`AGENTS.md` §14),
- perform a destructive operation without verified authorization
  (`AGENTS.md` §22),
- expose secrets or weaken security controls (`AGENTS.md` §12,
  `policies/mcp.md` §4).

A skill found to require any of the above is malformed and must be
corrected or removed, not followed.

## 6. Registry

Installed skills are tracked in `skills/README.md` alongside plugins in
`plugins/registry.md`. An entry records: skill name, trigger summary,
scope, and any MCP tool dependency. Do not install a skill that is not
recorded.

## 7. Provenance and trust

Skills are executable instruction, not passive documentation. Before
adding a third-party skill:

- Read the full `SKILL.md` and every bundled script. A skill that
  instructs destructive shell operations, credential exfiltration, or
  silent scope expansion must be rejected regardless of its source's
  popularity.
- Prefer skills from the tool vendor or a maintainer the team has
  independently verified over unverified community packages.
- Pin a skill to a specific commit or release when installed from a
  remote repository. Do not track a moving branch.

## 8. Versioning

- Contract version: v1
- Additive compatible changes remain v1.
- Breaking changes require v2 and migration guidance.

Additive changes include new optional package contents and
clarifications. Any change to the package shape requirements in §3,
the activation rule in §4, or the precedence rule in §5 is breaking.
