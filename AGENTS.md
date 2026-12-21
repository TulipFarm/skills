# TulipFarm Skills — Agent Guide

`CLAUDE.md` symlinks `AGENTS.md` — always edit `AGENTS.md`.

Open-source (MIT) repository of Official Skills maintained by TulipFarm, published in the standard Agent Skills format and built into a static content-addressed JSON bundle.

## Architectural Invariants

1. **Strictly OSS-clean and tool-agnostic:** never include private workspace data, credentials, internal links, or TulipFarm-specific tool names in skills. Every skill must work identically in external Agent Skills CLIs (`skills.sh`, Claude Code, Codex, Copilot CLI) and in TulipFarm.
2. **Categorized layout with globally unique slugs:** skills live at `skills/<category>/<slug>/SKILL.md` with optional `references/<file>.md` and `scripts/<file>.{sh,bash,py,js,mjs,cjs}`. `<slug>` must match frontmatter `name`, be globally unique across categories, and never collide with `reserved-builtin-ids.json`.
3. **Strict Agent Skills YAML 1.2 frontmatter:** `name` and `description` are required; `title:` and `tools:` are forbidden; `SKILL.md` must be at most 64 KiB and 500 lines, with a non-empty body of at most 32,000 characters.
4. **Deterministic static bundle:** `pnpm build` writes `dist/bundles/<bundleSha256>.json`, `dist/manifest.json`, and `dist/_headers` with canonical sorting and SHA-256 verification digests.
5. **TypeScript for repo tooling, no code comments:** write repo build scripts and tests in `.ts` and avoid unnecessary code comments.

## Commands

Prerequisites: Node 26, pnpm `11.5.3`.

```sh
pnpm install --frozen-lockfile
pnpm lint       # oxfmt --check && oxlint --deny-warnings
pnpm check      # tsc --noEmit
pnpm validate   # validate all skills and frontmatter
pnpm build      # validate and emit dist/manifest.json + dist/bundles/<sha256>.json
pnpm test       # node --test test/*.test.ts
```
