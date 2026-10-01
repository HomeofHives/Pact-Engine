# Harness Adapters

This directory contains the provider-specific adapter documentation for integrating external AI coding harnesses with the AI-Engineering-Kit.

Adapters map a specific tool's native capabilities to the requirements defined in:
- `docs/harness-adapter.md`
- `docs/capability-discovery.md`

## Supported Adapters
*(To be populated as adapters are added)*
- [OpenCode](opencode.md) - Primary CLI agent integration.

## Implementation Rules
1. Adapters must remain in this directory.
2. Adapters must not modify core kit contracts.
3. Adapters describe *how* a specific tool executes the kit's protocol, not *what* the protocol is.
