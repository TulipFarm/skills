# TypeScript Lint Rules

- **no-explicit-any:** Disallow `any`; use `unknown` and narrow with type guards or schema validation.
- **no-non-null-assertion:** Avoid postfix `!` assertions (`value!.prop`) unless the invariant is proven on the previous line.
- **no-floating-promises:** Every Promise-returning call must be awaited, returned, or explicitly handled.
- **consistent-type-imports:** Prefer `import type { ... }` for type-only imports so runtime bundles stay clean.
- **no-unsafe-type-assertion:** Do not cast `as unknown as T` to silence type errors; validate runtime data instead.
- **exhaustiveness:** Switch statements over discriminated unions should cover every variant (or assert `never` in `default`).
