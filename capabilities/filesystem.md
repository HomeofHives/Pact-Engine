# File System Capability Contract v1

## 1. Purpose

Define safe, deterministic rules for reading, writing, modifying, and deleting files once the File System capability is verified as AVAILABLE.

## 2. Read Operations

- Strictly respect the bounds of `relevant_source_files` in the Context Manifest.
- Prefer targeted reads (grep, symbol extraction, AST parsing) over full-file ingestion for large files to conserve context.

## 3. Write & Modify Operations

- Do not silently refactor out-of-scope code while making targeted modifications.
- Preserve existing formatting, indentation, and line endings.
- Verify syntax/linting immediately after modification (if the Terminal capability is available).

## 4. Destructive Operations (Deletes & Truncations)

- File deletion or massive truncation requires explicit user approval OR a verified clean Git state before execution so changes can be reverted.
- Never delete hidden OS files, `.git/`, or dependency caches (e.g., `node_modules/`) unless explicitly classified as a Bootstrap or Cleanup task.

## 5. Provider Neutrality

- These rules apply regardless of the underlying harness tooling (e.g., native IDE file edits, bash `sed`/`cat`, or Python scripts).
