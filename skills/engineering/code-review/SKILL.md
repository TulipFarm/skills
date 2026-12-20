---
name: code-review
description: Review pull requests, commits, and diffs for high-confidence bugs, logic errors, regressions, edge cases, and maintainability risks. Use whenever auditing code changes before merge.
license: MIT
---

# Code Review

Deliver a focused, high-signal review that catches real defects and regressions while ignoring trivial style preferences.

## When to use

- Reviewing a pull request, branch diff, staged changes, or commit range.
- Providing a second opinion on an implementation before merge.

Defer deep exploit modeling and vulnerability hunting to `security-review`, and avoid rewriting the author's code unless explicitly asked to apply fixes.

## Workflow

1. **Understand the intent**
   - Read the PR title, description, linked specification, or commit messages to understand what problem the change solves and what is out of scope.
2. **Inspect the full diff in context**
   - Read modified files beyond the diff hunks whenever needed to verify invariants, callers, types, error paths, and lifecycle cleanup.
   - Check both sides of every contract change (producer and consumer, schema and migration, API and client).
3. **Hunt for high-impact defects**
   - **Correctness & logic**: Off-by-one errors, inverted conditions, missing branches, wrong defaults, stale closures, mutation of shared state, or broken ordering assumptions.
   - **Edge cases & boundaries**: Empty/null/zero inputs, unicode/encoding, pagination boundaries, partial failures, and race conditions.
   - **Regressions & compatibility**: Breaking API/schema changes, dropped error handling, changed serialization formats, or unintended behavioral shifts for existing callers.
   - **Resource & state hygiene**: Unclosed handles, unbounded growth, missing cleanup on error paths, or non-idempotent retries.
   - **Test quality**: Missing tests for the core new behavior or edge cases, assertions that only restate the implementation, or mocks that hide broken contracts.
4. **Filter out noise**
   - Do not flag formatting, naming bikesheds, or alternative idioms that a linter handles or that have no correctness or maintainability impact.
   - Verify every suspected issue against the actual code before reporting it; drop speculative concerns you cannot ground in a concrete execution path.

## Core rules

- **Evidence-first**: Every finding must cite the exact `file:line`, explain the concrete failure scenario, and describe a specific fix.
- **Calibrated severity**: Classify findings clearly so authors know what blocks merge versus what is optional.
  - **Blocker**: Definite bug, data corruption, crash, broken contract, or major regression.
  - **Important**: Edge-case defect, fragile coupling, missing critical test, or maintainability trap likely to cause bugs soon.
  - **Suggestion**: Concrete, low-effort improvement worth considering (keep brief and optional).
- **No false praise or filler**: If a diff has no material issues, say so directly and note what was verified.

## Output / Verification

Present the review as:

1. **Verdict**: Approve, Approve with suggestions, or Request changes — with a 1–2 sentence summary.
2. **Findings** (ordered by severity): Each item includes `[Severity] file:line — title`, the concrete failure mode, and the recommended fix.
3. **Verification gaps**: Anything that could not be verified from the diff alone (e.g., runtime migrations, external integrations, or untested environments).
