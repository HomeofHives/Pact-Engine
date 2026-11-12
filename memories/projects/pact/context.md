# Pact — Project Context

Stable contract between this project and any AI agent working on it.
Per `docs/context-loading.md`: load this file first for project scope,
then load only the authoritative sources and task-specific context the
task requires. Never treat summaries here as more authoritative than
the sources listed in section 7.

---

## 1. Project Identity [STABLE]

- Project: Pact (formerly AI Engineering Kit)
- Description: A provider-neutral, agent-agnostic engineering operating system that standardizes how AI agents interact with codebases via strict contracts (`AGENTS.md`, Context Intelligence, Capability Discovery, Skills, `pact` CLI, and local MCP governance).
- Repository: Local checkout (see working directory).
- Project ID (`memories/projects/<project-id>/`): `memories/projects/pact/`
- Owner: Repository maintainer (see working directory).

## 2. Purpose [STABLE]

- Problem: Inconsistent, provider-coupled agent behavior across codebases.
- Users: Engineers operating AI coding agents against contracted repositories.
- Goals:
  - Standardize agent interaction via provider-neutral contracts and a zero-dependency `pact` CLI.
  - Enforce minimum sufficient context and safe repository boundaries before execution.
- Non-goals:
  - Prescribing a specific model, IDE, or vendor harness.
  - Bundling external third-party APIs into the local `mcp/server.js` governance server.

## 3. Lifecycle / Current Status [CURRENT]

- Phase: building
- Maturity: `2.0.0-alpha.0` Pact CLI (`init`, `sync`, `resolve`, `doctor`, `check`, `mcp`) + hardened `pact-governance` MCP baseline.
- Last reviewed (YYYY-MM-DD): 2026-11-11

## 4. Technology Stack [STABLE, updated only when the stack changes]

- Languages: Markdown (Contracts, Workflows, Skills), YAML/JSON (Manifests, Plugin & MCP configs), JavaScript (Node.js `>=20`, zero runtime dependencies, JSDoc types).
- Frameworks / runtimes: Node.js stdlib (`node:test`, `node:util`, `node:fs`, `node:path`, `node:crypto`) for `bin/`, `lib/cli/`, `mcp/`, `scripts/`, and `tests/`.
- Data stores: File-based Markdown/YAML memory under `memories/`.
- Infrastructure / hosting: Local stdio MCP + external Docker/`npx`/`uvx` servers per `harnesses/mcp_servers.json`; GitHub Actions CI.

## 5. Architecture Summary [STABLE, updated only when architecture changes]

- Summary: Contracts in `AGENTS.md`, `policies/`, and `docs/` own rules; `workflows/` and `skills/` own procedures; `bin/pact.js` + `lib/cli/` deliver `init`/`sync`/`resolve`/`doctor`/`check`/`mcp`; `mcp/` enforces safe in-process local file governance; `harnesses/` adapts external tools.
- Authoritative architecture docs:
  - `docs/architecture.md`
  - `docs/tooling-layer.md`
  - `AGENTS.md`

## 6. Important Constraints [STABLE]

- Strictly provider-neutral in core contracts (`AGENTS.md`, `docs/`, `policies/`).
- Dual-server MCP boundary (`docs/decisions/adr-001-dual-server-mcp-architecture.md`): never merge external vendor servers into `mcp/server.js`.
- Zero external npm runtime dependencies in `package.json`; keep `bin/`, `lib/`, `mcp/`, and `scripts/` portable on Node `>=20`.
- `skills/` and `harnesses/mcp_servers.json` are canonical; sync targets via `pact sync` (`npm run sync`) instead of hand-editing mirrors.

## 7. Authoritative Sources [STABLE, paths kept current]

- Architecture: `docs/architecture.md`, `docs/tooling-layer.md`
- Decisions: `docs/decisions/`
- API / data contracts: `templates/context-manifest.yml`, `templates/project-context.md`, `policies/mcp.md`, `policies/skills.md`
- Security: `AGENTS.md`, `mcp/lib/containment.js`
- Operations / runbooks: `docs/agent-execution.md`, `docs/setup.md`, `mcp/README.md`
- Contributing: `AGENTS.md`

## 8. Important Decisions [STABLE]

- [x] Provider neutrality enforced — avoids vendor lock-in. See: `AGENTS.md`
- [x] Resolver/harness separation — keeps scope selection portable across harnesses. See: `docs/context-intelligence.md`
- [x] Dual-server MCP separation — keeps external credentials/APIs out of local governance server. See: `docs/decisions/adr-001-dual-server-mcp-architecture.md`
- [x] In-process MCP dispatch & symlink/case containment — avoids Windows `argv` payload limits and path escapes. See: `docs/decisions/adr-002-in-process-mcp-containment.md`

## 9. Current Focus [CURRENT]

- [x] `2.0.0-alpha.0` Phase 1 — Rebrand to Pact, `pact` CLI (`init`, `sync`, `resolve`, `doctor`, `check`, `mcp`), and CI — see: `CHANGELOG.md`
- [ ] Phase 2 — Stateful `pact-governance` MCP session binding, rollback stack, and deterministic hook adapters — see: `docs/roadmap.md`

## 10. Known Technical Debt [CURRENT]

- [ ] Phase 2 stateful MCP manifest lock & Phase 3 stack packs / evals not yet built — see: `docs/roadmap.md`

## 11. Future Direction [FUTURE]

- [ ] Phase 3 stack packs (`packs/`) and measured context-efficiency benchmarks (`evals/`) — see: `docs/roadmap.md`
