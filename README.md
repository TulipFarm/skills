# TulipFarm Skills

Official portable [Agent Skills](https://agentskills.io) maintained by TulipFarm. Every skill is strictly tool-agnostic and works standalone in external CLIs (`skills.sh`, Claude Code, Codex, Copilot CLI) as well as inside TulipFarm agents.

## Install

Use with `skills.sh`:

```sh
npx skills add TulipFarm/skills
```

Or copy any skill folder under `skills/<category>/<slug>/` into your agent's skills directory (`.claude/skills/`, `.codex/skills/`, `.github/skills/`, or `.agents/skills/`).

## Included Skills

| Category    | Skill                                                            | Purpose                                                                                             |
| ----------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| engineering | [`coding`](skills/engineering/coding/SKILL.md)                   | Implementing and debugging code changes with root-cause fixes, surgical diffs, and verification     |
| engineering | [`code-review`](skills/engineering/code-review/SKILL.md)         | Evidence-backed PR and diff review for high-confidence bugs, regressions, and maintainability       |
| engineering | [`security-review`](skills/engineering/security-review/SKILL.md) | Threat-focused security review for exploitable vulnerabilities, authn/authz, injection, and secrets |
| engineering | [`reliability`](skills/engineering/reliability/SKILL.md)         | Production resilience, failure modes, timeouts/retries/idempotency, and observability               |
| engineering | [`frontend`](skills/engineering/frontend/SKILL.md)               | UI/UX engineering, semantic HTML, accessibility, responsive layout, and resilient UI states         |

## Static Bundle Contract

Merges to `main` validate all skills and publish static JSON artifacts to `https://skills.tulipfarm.ai` on Cloudflare Pages:

- `/manifest.json` — lightweight pointer (`schemaVersion: 1`, `publishedAt`, `commitSha`, relative `bundleUrl`, `bundleSha256`, `bundleBytes`, `skillCount`, and per-skill summary digests), served with short TTL + ETag and anonymous CORS.
- `/bundles/<bundleSha256>.json` — deterministic, content-addressed JSON bundle containing every skill's parsed metadata, raw `SKILL.md`, optional `references/*.md`, and per-file SHA-256 digests, served with `Cache-Control: public, max-age=31536000, immutable`.

## Local Development

Use Node 26 and pnpm 11.5.3:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm check
pnpm validate
pnpm build
pnpm test
```

## Contributing

1. Add or update a skill under `skills/<category>/<slug>/SKILL.md` (with optional `references/<name>.md`).
2. Follow the Agent Skills YAML 1.2 frontmatter contract (`name` and `description` required; no `title:` or `tools:`; keep `SKILL.md` concise and under 500 lines).
3. Keep instructions completely tool-agnostic and free of secrets or private data.
4. Run `pnpm lint && pnpm check && pnpm validate && pnpm build && pnpm test` before opening a pull request.

## License

[MIT](LICENSE)

---

## More from TulipFarm

<p align="center">
  <a href="https://tulipfarm.ai">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://tulipfarm.ai/banners/tulipfarm-readme-footer-dark.svg" />
      <img src="https://tulipfarm.ai/banners/tulipfarm-readme-footer.svg" alt="TulipFarm — Build and run business operations with agents" width="100%" />
    </picture>
  </a>
</p>

| Project                                                 | Description                                                                               |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [**TulipFarm**](https://github.com/TulipFarm/tulipfarm) | Open-source workspace for business operations with agents, records, knowledge & workflows |
| [**Huntsman**](https://github.com/TulipFarm/huntsman)   | Self-hosted Go + Lightpanda web scraper with Firecrawl-compatible API & MCP server        |
| [**Keep**](https://github.com/TulipFarm/keep)           | Open-source memory and knowledge server for AI agents, written in Rust                    |
| [**Spawnbox**](https://github.com/TulipFarm/spawnbox)   | Self-hosted microVM sandboxes (Firecracker & gVisor) for AI agents, written in Rust       |
| [**Sprõut**](https://github.com/TulipFarm/sprout)       | Accessible React 19 + Base UI + Tailwind CSS 4 component library                          |
| [**Packages**](https://github.com/TulipFarm/packages)   | Open-source business system packages catalog for TulipFarm                                |
