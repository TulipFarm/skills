---
name: coding
description: Implement features, refactor code, and fix bugs with root-cause analysis, surgical diffs, and targeted verification. Use whenever writing or modifying application code, libraries, scripts, or tests.
license: MIT
---

# Coding

Write correct, minimal, well-verified changes that fit the repository's existing architecture and conventions.

## When to use

- Implementing a new feature, endpoint, module, or CLI command.
- Debugging and fixing a reported bug, failing test, or production defect.
- Refactoring existing code to simplify logic, remove dead paths, or unblock a change.

Do not use this skill as a substitute for a dedicated pull-request audit (`code-review`) or threat-focused security audit (`security-review`).

## Workflow

1. **Read before editing**
   - Inspect the files directly involved, their callers, their tests, and any local configuration or conventions.
   - Trace the real execution path end to end instead of guessing what the code should do.
2. **Prove the root cause (for bugs)**
   - Reproduce the failure with a failing test, minimal script, or real logs before editing production code.
   - Fix the underlying cause rather than adding a surface workaround or silencing the symptom.
3. **Plan a surgical change**
   - Keep the diff tightly scoped to the task. Avoid unrelated reformatting, speculative abstractions, or drive-by refactors.
   - Preserve existing public contracts unless changing them is an explicit requirement.
4. **Implement cleanly**
   - Match the surrounding codebase's types, naming, error-handling patterns, and module boundaries.
   - Handle edge cases at the boundary where invalid state enters (empty inputs, missing fields, partial failures, concurrency) rather than scattering defensive checks everywhere.
   - Remove superseded code and dead paths completely instead of leaving commented-out blocks or unused shims.
5. **Verify the real behavior**
   - Run the narrowest tests, typechecks, and linters that cover the modified behavior first, then broaden if shared code changed.
   - Add focused tests only for new or fixed behavior and its key edge cases — tests that would fail without the change.

## Core rules

- **Evidence over assumptions**: Never claim a bug is fixed or a path works without running the relevant build, typecheck, or test.
- **No silent swallowing**: Never catch errors only to ignore them or return a fake success; propagate or translate errors with actionable context.
- **Prefer clarity over cleverness**: Favor straightforward control flow, explicit data shapes, and small cohesive functions over meta-programming or premature generalization.
- **Respect existing tooling**: Use the repository's package manager, formatter, linter, and test runner rather than introducing parallel tools.
- **Leave the tree clean**: Remove temporary debug logs, scratch files, and throwaway probes before finishing.

## Output / Verification

Report concisely:

1. **Root cause / design**: What was wrong or what was built, referencing exact files and symbols.
2. **Changes made**: A brief summary of modified or created files.
3. **Verification**: Exact commands run (tests, typecheck, lint) and their observed pass/fail outcomes, noting any gaps that could not be executed locally.
