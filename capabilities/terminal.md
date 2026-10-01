# Terminal Capability Contract v1

## 1. Purpose

Define rules for executing shell commands and scripts once Terminal capability is AVAILABLE.

## 2. Read-Only First

- Prefer informational commands (`ls`, `cat`, `--help`) to establish context before running execution or build commands.

## 3. Interactive Prompts

- Agents must bypass or auto-confirm interactive shell prompts (e.g., passing `-y` or `--non-interactive`) because AI tools often hang on blocking prompts.

## 4. Destructive Commands

- Commands that drop databases, delete remote infrastructure, or remove large directories (`rm -rf`) require human approval.

## 5. Error Handling

- Always read `stderr`.
- If a command fails, do not blindly retry the exact same command more than once without modifying the approach.
