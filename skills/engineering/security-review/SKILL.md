---
name: security-review
description: Conduct a threat-focused security review of code, diffs, configurations, and dependencies to uncover exploitable vulnerabilities, authn/authz flaws, injection paths, and secret exposure. Use whenever auditing security posture or reviewing security-sensitive changes.
license: MIT
---

# Security Review

Identify concrete, exploitable security vulnerabilities with clear attack paths and actionable remediations, without flooding teams with theoretical noise.

## When to use

- Reviewing authentication, authorization, tenancy, cryptography, parsing, file handling, webhooks, or external API integrations.
- Auditing infrastructure configs, CI workflows, dependency updates, or AI/agent tool boundaries.
- Investigating a suspected vulnerability or security regression before release.

For general logic bugs and maintainability, use `code-review`. Read `references/owasp-checklist.md` when performing a broad audit across web, API, or multi-tenant surfaces.

## Workflow

1. **Map the attack surface and trust boundaries**
   - Identify every untrusted input (HTTP params, headers, cookies, file uploads, webhooks, database records from other tenants, LLM/tool outputs, environment or CI inputs).
   - Identify privileged operations, sensitive data stores, credentials, and cross-tenant boundaries.
2. **Trace source-to-sink paths**
   - Follow untrusted data from entry point through validation, authorization, business logic, and sinks (SQL, shell, HTML/DOM, URL fetchers, filesystem paths, deserializers, templates, logs).
   - Check whether server-side authorization is enforced on **every** read, write, bulk action, background job, and object ID lookup (IDOR / BOLA / BFLA).
3. **Inspect high-risk areas**
   - **Access control**: Missing auth checks, broken tenant isolation, privilege escalation, trusting client-supplied role/owner/price/state fields, or race conditions (TOCTOU) around permission checks.
   - **Injection & traversal**: SQL/NoSQL injection, OS command injection, path traversal (`../`, symlinks, null bytes), SSRF (redirects, link-local/metadata IPs, DNS rebinding), XSS, and template injection.
   - **Secrets & cryptography**: Hardcoded keys/tokens, secrets leaked in logs/errors/client bundles, weak randomness for tokens, non-constant-time secret comparison, or unverified JWT/webhook signatures.
   - **Supply chain & config**: Over-broad CORS (`*` with credentials), permissive CSP, unpinned CI actions, unsafe deserialization, or dangerous defaults in production configs.
   - **Agent & AI boundaries**: Prompt injection reaching privileged tool calls, unvalidated tool arguments, or treating retrieved/external text as trusted instructions.
4. **Validate exploitability**
   - Confirm there is no upstream sanitizer, middleware, or invariant that already blocks the attack.
   - Drop purely hypothetical issues that require an attacker to already hold equivalent privileges.

## Core rules

- **Concrete attack path required**: Every finding must explain _who_ can exploit it (unauthenticated, authenticated user, cross-tenant user, compromised dependency), _how_ (step-by-step path), and _what_ impact results.
- **Prioritize by real risk**: Rank findings as **Critical**, **High**, **Medium**, or **Low** based on exploitability and blast radius.
- **Never leak live secrets**: Redact any discovered credential or token values in reports; cite file paths and line numbers instead.
- **Fix the invariant, not one instance**: Recommend systemic defenses (parameterized queries, centralized authz middleware, strict allowlists, safe path resolution) over ad-hoc patches.

## Output / Verification

Present the security review as:

1. **Scope & trust boundaries reviewed**: Files, endpoints, or configs inspected.
2. **Findings** (Critical → Low): For each finding, include `file:line`, vulnerability class, concrete attack path, impact, and minimal safe remediation.
3. **Residual risk / unverified areas**: Controls that require live environment verification (TLS, IAM policies, secret rotation, runtime sandboxing).
