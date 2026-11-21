# Domain: AI-ML & Agent Intelligence

## Purpose & Scope

The AI-ML Domain delivers AST symbol indexers, call-graph retrieval, in-sandbox code derivation, token efficiency, Socratic codebase learning, programmatic browser interaction, and multi-agent workflow capabilities.

## Assigned Roles (`agents/registry.md`)

- **Primary:** `architect`
- **Supporting:** `developer`

## Skills in this Domain

| Skill | Description | Location |
| :--- | :--- | :--- |
| `token-efficiency` | Context token minimization, AST indexing, in-sandbox code execution | `skills/token-efficiency/SKILL.md` |
| `agent-browser` | Programmatic browser automation, form submission, screenshots, QA | `skills/agent-browser/SKILL.md` |
| `rederive` | Socratic tutor for learning AI-generated codebases and architecture | `skills/rederive/SKILL.md` |
| `redrive` | Alias for `rederive`: Socratic tutor for AI-generated codebases | `skills/redrive/SKILL.md` |

## MCP Plugins & Servers

- **`codegraph`** (`plugins/codegraph/plugin.json`): Tree-sitter AST & call-graph indexing (`codegraph_explore`).
- **`context-mode`** (`plugins/context-mode/plugin.json`): Sandboxed execution (`ctx_execute`) and SQLite FTS5 search (`ctx_search`).
- **`playwright`** (`plugins/playwright/plugin.json`): Browser automation for agent E2E workflows.
- **`firecrawl`** (`plugins/firecrawl/plugin.json`): Web scraping and structured markdown extraction.

## Compilation Profile

```bash
npm run ai           # or node bin/pact.js sync --profile ai-ml --targets all
```
