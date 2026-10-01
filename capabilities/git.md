# Git Capability Contract v1

## 1. Purpose

Define safe source control interaction once the Git capability is AVAILABLE.

## 2. State Verification

- Agents must check `git status` and `git diff` before modifying files to understand existing uncommitted work.

## 3. Commit Protocol

- Commits must be atomic, scoped strictly to the task, and use Conventional Commits format (e.g., `feat:`, `fix:`, `chore:`).
- Never bundle unrelated changes.

## 4. Destructive Actions

- `git push --force`, `git reset --hard`, and `git clean` are STRICTLY PROHIBITED without explicit human approval.
