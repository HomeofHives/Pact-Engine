# Domain: Cybersecurity

## Purpose & Scope

The Cybersecurity Domain governs application security reviews, static analysis, vulnerability scanning, secret isolation, authentication boundaries, and edge WAF firewall protection.

## Assigned Roles (`agents/registry.md`)

- **Primary:** `security`
- **Supporting:** `reviewer`

## Skills in this Domain

| Skill | Description | Location |
| :--- | :--- | :--- |
| `security-review` | Diff-scoped OWASP, authentication, authorization, and secret audit | `skills/security-review/SKILL.md` |
| `repo-audit` | Whole-repository architecture, code quality, and security assessment | `skills/repo-audit/SKILL.md` |

## MCP Plugins & Servers

- **`semgrep`** (`plugins/semgrep/plugin.json`): Static analysis security scanning engine.
- **`pact-governance`** (`plugins/pact-governance/plugin.json`): Host containment, path isolation, and `.env*` secret protection.
- **`cloudflare`** (`plugins/cloudflare/plugin.json`): Edge WAF security rules, DDoS mitigation, and SSL/TLS encryption.

## Compilation Profile

```bash
node bin/pact.js sync --profile cybersecurity --targets all
```
