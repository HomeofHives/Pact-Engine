# Architecture Template

Concise architecture template for projects using Pact.

## 1. System Overview

- Purpose:
- Primary users / consumers:
- Non-goals:

## 2. Module Boundaries

| Module / Directory | Responsibility | Owns Data / Contracts |
| --- | --- | --- |
| `<path>` | `<responsibility>` | `<contracts>` |

## 3. Core Flows

```text
Entrypoint -> Validation -> Domain Logic -> Persistence / Output
```

## 4. Key Constraints & Decisions

- Security boundaries:
- Performance / reliability constraints:
- Linked ADRs:
