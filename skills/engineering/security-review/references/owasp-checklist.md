# Security Review Checklist (Web, API & Multi-Tenant)

Use this checklist as a quick sweep during broad security reviews. Only report items that are concretely exploitable in the inspected code.

## 1. Access Control & Multi-Tenancy

- Every endpoint, RPC, and background job authenticates the caller and authorizes the exact target resource (check both object-level IDOR and function-level role checks).
- Tenant/workspace ID is derived from verified server-side session or membership lookup, never trusted solely from a request body or query parameter.
- List, search, export, and batch endpoints apply the same tenant and permission filters as single-item reads.
- State transitions (approvals, billing, role changes, password resets) are protected against replay and race conditions (atomic checks or transactions).

## 2. Injection & Untrusted Data

- Database queries use bound parameters; dynamic identifiers (table/column/sort) come from strict allowlists.
- Shell commands avoid string interpolation; use argument arrays (`execFile`/`spawn`) with `shell: false`.
- File operations resolve canonical paths, reject `..`, null bytes, and symlinks, and enforce containment within an expected root directory.
- Outbound HTTP requests to user-supplied URLs block private/loopback/link-local/metadata IP ranges (IPv4 and IPv6), validate after DNS resolution, and re-validate on HTTP redirects.
- HTML/DOM rendering escapes untrusted data; rich text/HTML uses a strict sanitizer; no `eval`, `new Function`, or unsafe template interpolation.

## 3. Authentication, Sessions & Cryptography

- Session cookies set `HttpOnly`, `Secure`, and appropriate `SameSite`; state-changing cookie-authenticated endpoints defend against CSRF.
- JWT verification pins allowed algorithms (rejecting `none` and key-confusion) and checks `exp`, `iss`, and `aud`.
- Webhook signatures and tokens use constant-time comparison and enforce timestamp/replay windows where supported.
- Passwords use modern KDFs (`Argon2id`, `scrypt`, or `bcrypt`); tokens and nonces use a CSPRNG.

## 4. Secrets, Logging & Configuration

- No API keys, private keys, or credentials committed in source, tests, fixtures, or client-shipped bundles.
- Logs, metrics, traces, and error responses omit authorization headers, cookies, passwords, session tokens, and raw PII.
- CORS never combines wildcard or reflected arbitrary origins with `Access-Control-Allow-Credentials: true`.
- CI/CD workflows pin third-party actions to full commit SHAs and request minimal `permissions`.

## 5. AI & Agent Tool Boundaries

- Untrusted retrieved content (web pages, emails, documents, third-party tool outputs) is strictly separated from system instructions.
- High-impact tool calls (writes, external sends, code execution, permission changes) enforce server-side authorization and explicit human confirmation independent of model prompts.
