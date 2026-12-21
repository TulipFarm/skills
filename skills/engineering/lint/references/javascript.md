# JavaScript Lint Rules

- **no-var:** Never use `var`; prefer `const`, or `let` when reassigned.
- **eqeqeq:** Always use strict equality (`===`, `!==`) instead of `==` / `!=`.
- **no-eval:** Never use `eval()`, `new Function()`, or string timers (`setTimeout("...")`).
- **no-unused-vars:** Flag declared variables, parameters, or imports that are never read.
- **no-console:** Flag stray `console.log` / `console.debug` left in production library or service code.
- **no-empty-catch:** Never swallow exceptions with an empty `catch {}` block.
- **require-await / no-floating-promises:** Every async call must be `await`ed, returned, or explicitly handled with `.catch(...)`.
