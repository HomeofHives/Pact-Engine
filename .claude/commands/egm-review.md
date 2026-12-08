# EGM Review (Elephant-Goldfish Model)

You are executing the **EGM Review** skill from `.claude/skills/egm-review/SKILL.md`.

## Goal
Execute the 5-phase EGM Goldfish Review Protocol (Zoom Out, Comprehension, Design Critique, Intermediate Zoom Out, Implementation Readiness).

## Instructions
1. Read and follow `.claude/skills/egm-review/SKILL.md`.
2. Dispatch Goldfish reviewers (`egm-zoom-out`, `egm-comprehension`, `egm-design`, `egm-implementation-readiness`, `egm-codebase-details`, `egm-inventive-catalyst`) in fresh isolated contexts (`Agent` tool) with persona files from `.claude/agents/egm-*.md`.
3. Keep review stages sequential and synthesize findings into a review report.
