# AI Engineering Kit — Project Context

Stable contract between this project and any AI agent working on it.
Per `docs/context-loading.md`: load this file first for project scope,
then load only the authoritative sources and task-specific context the
task requires. Never treat summaries here as more authoritative than
the sources listed in section 7.

---

## 1. Project Identity [STABLE]

- Project: AI Engineering Kit
- Description: A provider-neutral, agent-agnostic operating system that standardizes how AI agents interact with codebases via strict contracts (AGENTS.md, Context Intelligence, etc.).
- Repository: Local checkout (see working directory).
- Project ID (`memories/projects/<project-id>/`): memories/projects/ai-engineering-kit/
- Owner: Repository maintainer (see working directory).

## 2. Purpose [STABLE]

- Problem: Inconsistent, provider-coupled agent behavior across codebases.
- Users: Engineers operating AI coding agents against contracted repositories.
- Goals:
  - Standardize agent interaction via provider-neutral contracts.
  - Enforce minimum sufficient context before execution.
- Non-goals:
  - Prescribing a specific model, IDE, or vendor harness.
  - Replacing task-specific workflows or harness implementations.

## 3. Lifecycle / Current Status [CURRENT]

- Phase: building
- Maturity: v1.1.0 Context Intelligence baseline.
- Last reviewed (YYYY-MM-DD): 2026-10-01

## 4. Technology Stack [STABLE, updated only when the stack changes]

- Languages: Markdown (Contracts), YAML (Manifests).
- Frameworks / runtimes: None (contract-only kit).
- Data stores: File-based Markdown/YAML memory under `memories/`.
- Infrastructure / hosting: None (host-agnostic).

## 5. Architecture Summary [STABLE, updated only when architecture changes]

- Summary: Contracts in `AGENTS.md` and `docs/` own the rules; `workflows/` own task procedures; Context Intelligence owns scope resolution via the manifest; `harnesses/` adapts external tools to the kit. The resolver selects what to load and execution consumes the manifest in loading order. All layers stay provider-neutral and progressively scoped.
- Authoritative architecture docs:
  - `docs/architecture.md`
  - `AGENTS.md`

## 6. Important Constraints [STABLE]

- Strictly provider-neutral. Never prescribe vendor-specific procedures in core contracts.
- Separation of concerns: the resolver selects *what* to load, the harness handles *how* it loads.
- Agents must validate changes against the Capability Discovery and Harness Adapter contracts.

## 7. Authoritative Sources [STABLE, paths kept current]

- Architecture: `docs/architecture.md`
- Decisions: `docs/decisions/`
- API / data contracts: `templates/context-manifest.yml`, `templates/project-context.md`
- Security: `AGENTS.md`
- Operations / runbooks: `docs/agent-execution.md`
- Contributing: `AGENTS.md`

## 8. Important Decisions [STABLE]

- [ ] Provider neutrality enforced — avoids vendor lock-in. See: `AGENTS.md`
- [ ] Resolver/harness separation — keeps scope selection portable across harnesses. See: `docs/context-intelligence.md`

## 9. Current Focus [CURRENT]

- [ ] v1.1.0 Context Intelligence baseline — see: `CHANGELOG.md`
- [ ] Security Incident Response workflow definition — see: `workflows/`

## 10. Known Technical Debt [CURRENT]

- [ ] None recorded — see: `CHANGELOG.md`

## 11. Future Direction [FUTURE]

- [ ] Candidate task-specific workflow coverage — extends procedure library without changing core contracts.
