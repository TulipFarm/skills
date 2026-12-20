---
name: frontend
description: Build and refine web user interfaces with semantic HTML, accessibility (keyboard, ARIA, contrast), responsive layout, resilient async states, and clean rendering performance. Use when implementing or reviewing UI components, pages, forms, and client-side state.
license: MIT
---

# Frontend

Deliver accessible, responsive, resilient user interfaces that behave cleanly across screen sizes, input methods, and real-world network conditions.

## When to use

- Building or updating web pages, forms, dialogs, tables, navigation, or design-system components.
- Improving layout, visual hierarchy, keyboard accessibility, or client-side performance.
- Handling loading, empty, error, optimistic, and stale-data UI states.

For general non-UI code implementation use `coding`; for backend resilience use `reliability`.

## Workflow

1. **Follow the existing design system**
   - Reuse the project's component library, design tokens, spacing scale, typography, and icons before writing custom styles or one-off widgets.
   - Maintain a clear action hierarchy: one primary CTA per focal area, secondary/outline styling for parallel actions, subtle/text styling for passive actions.
2. **Use semantic HTML and accessible interactions**
   - Prefer native semantic elements (`<button>`, `<a href>`, `<label>`, `<nav>`, `<main>`, `<fieldset>`) over clickable `<div>`/`<span>` elements.
   - Ensure full keyboard operability: logical focus order, visible focus indicators, `Escape` to dismiss popovers/dialogs, focus trapping and focus restoration for modals.
   - Provide accessible names (`<label>`, `aria-label`, `aria-labelledby`), error associations (`aria-describedby`, `aria-invalid`), and live announcements (`aria-live`) for async feedback.
   - Verify color contrast and never rely on color alone to convey status or errors.
3. **Design for real data and scale**
   - Handle all four states explicitly: **loading** (non-janky skeleton/spinner without layout shift), **empty** (clear next action), **error** (plain-language message + retry path), and **populated**.
   - Design pickers, lists, and tables for large datasets (search/filter, pagination or virtualization, graceful truncation/wrapping for long strings).
4. **Make layouts responsive and resilient**
   - Test both narrow mobile viewports and wide desktop viewports; avoid horizontal overflow, clipped text, and overlapping fixed elements.
   - Prevent Cumulative Layout Shift (CLS) by reserving dimensions for images, embeds, and async headers.
5. **Keep rendering and state clean**
   - Derive state instead of duplicating it across effects; avoid unnecessary re-renders and race conditions in async fetches (cancel stale requests or guard with request IDs).
   - Keep forms resilient: disable or deduplicate double-submits, preserve user input on validation or network errors, and validate on submit with clear inline feedback.

## Core rules

- **Accessible by default**: Every interactive control must be reachable and operable by keyboard and understandable to assistive technology.
- **No silent UI failures**: Surface failed mutations and network errors clearly in the UI without losing the user's unsaved work.
- **Zero layout jank**: Avoid jumpy conditional mounts, unmeasured media, or blocking main-thread work on keystrokes/scrolls.
- **Verify visually**: Check rendered output across breakpoints and interactive states (focus, hover, disabled, error, empty, loading) rather than assuming CSS works from code alone.

## Output / Verification

Report concisely:

1. **UI & interaction changes**: Components, states, and layout behaviors implemented or updated.
2. **Accessibility & state coverage**: Keyboard flow, ARIA/labels, responsive checks, and loading/empty/error handling verified.
3. **Verification**: Build, typecheck, lint, and browser/visual checks performed.
