# React Lint Rules

- **rules-of-hooks:** Never call hooks (`useState`, `useEffect`, `useMemo`, etc.) inside conditionals, loops, or nested functions.
- **exhaustive-deps:** Include every reactive value read inside `useEffect`, `useMemo`, and `useCallback` in the dependency array.
- **jsx-key:** Every element rendered inside `.map(...)` must have a stable, unique `key` prop (never array index when items reorder or mutate).
- **no-dangerously-set-inner-html:** Flag `dangerouslySetInnerHTML` unless sanitized and explicitly justified.
- **a11y-interactive:** Interactive elements must use native `<button>` / `<a>` with accessible names, not clickable `<div>` elements without keyboard handlers.
