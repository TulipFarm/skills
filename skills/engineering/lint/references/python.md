# Python Lint Rules

- **mutable-default-arg:** Never use mutable defaults (`def f(items=[])` or `data={}`); use `None` and initialize inside the function.
- **bare-except:** Never use bare `except:`; catch a specific exception class (`except ValueError:`).
- **no-eval-exec:** Flag `eval()`, `exec()`, and `pickle.loads()` on untrusted input.
- **unused-imports:** Remove unused imports and shadowed builtins (`list`, `dict`, `id`, `type`).
- **subprocess-shell:** Avoid `subprocess.run(..., shell=True)` with interpolated strings; pass an argument list instead.
