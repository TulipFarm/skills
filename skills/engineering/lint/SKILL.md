---
name: lint
description: Lint and statically analyze JavaScript, TypeScript, React, and Python code using language-specific checklists and the bundled lint-check script.
license: MIT
---

# Lint

Audit source code for correctness, safety, and maintainability lint violations before merging.

## Workflow

1. Identify the language(s) in the code under review (`javascript`, `typescript`, `react`, or `python`).
2. Read the matching language reference file(s) before reporting findings:
   - `references/javascript.md`
   - `references/typescript.md`
   - `references/react.md`
   - `references/python.md`
3. Run the bundled static check script `scripts/lint-check.mjs` with Node, passing JSON on stdin:
   `{ "language": "<javascript|typescript|react|python>", "code": "<source code>" }`.
4. Combine the script findings with the checklist from the reference file(s). Report every concrete violation with rule ID, severity (`error` or `warning`), line number, explanation, and exact fix.

## Output Format

- **Language:** detected language(s)
- **Automated check:** summary of `scripts/lint-check.mjs` findings (or note if execution was unavailable)
- **Violations:** bullet list of `[severity] line N (rule-id): explanation + fix`
- **Summary:** pass or fix-before-merge verdict
