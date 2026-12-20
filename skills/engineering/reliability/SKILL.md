---
name: reliability
description: Design, harden, and review systems for production resilience, failure-mode handling, timeouts, retries, idempotency, concurrency safety, and observability. Use when building or auditing backend services, workers, queues, integrations, or data pipelines.
license: MIT
---

# Reliability

Build and harden services so partial failures, slow dependencies, retries, and restarts degrade predictably without corrupting state or flying blind.

## When to use

- Designing or hardening API handlers, background workers, webhooks, scheduled jobs, or external integrations.
- Investigating intermittent timeouts, duplicate side effects, resource leaks, or cascading failures.
- Adding structured logging, metrics, traces, or health checks before shipping to production.

For general code correctness use `coding` or `code-review`; for exploit hunting use `security-review`.

## Workflow

1. **Enumerate failure modes**
   - For every external call, database transaction, queue step, and filesystem operation, ask: _What happens if this is slow, times out, returns partial/corrupt data, fails halfway, or runs twice?_
2. **Bound every I/O operation**
   - Set explicit connect and request timeouts on every outbound HTTP, RPC, DB, and subprocess call.
   - Bound payload sizes, batch sizes, concurrency, and memory usage so a single bad input or slow downstream cannot exhaust the process.
3. **Make retries and state transitions safe**
   - Retry only transient failures (network errors, `429`, `502/503/504`, lock conflicts) with bounded attempts and exponential backoff + jitter. Never blindly retry non-idempotent mutations without an idempotency key.
   - Ensure state transitions are atomic: validate before swapping, use transactions or compare-and-swap where concurrent writers exist, and keep the last known good state on refresh/sync failures.
4. **Prevent cascading failures and leaks**
   - Release locks, file descriptors, DB connections, timers, and child processes in `finally` blocks and graceful shutdown hooks.
   - Keep read paths lock-free and avoid holding database transactions open across remote network calls.
   - Design clear fallback behavior (stale cache, degraded mode, or fast explicit failure) when a non-critical dependency is down.
5. **Make production behavior observable**
   - Emit structured logs with correlation IDs (request/job/run ID) and actionable error classification (without leaking secrets or raw user PII).
   - Instrument key golden signals where applicable: latency, error rate, saturation/queue depth, and sync/job freshness.

## Core rules

- **No unbounded waits**: Every network call, lock acquisition, and subprocess must have an explicit timeout and cancellation path.
- **Idempotency by design**: Assume webhooks, queue deliveries, and client retries will happen more than once; deduplicate deterministically.
- **Fail closed or retain last-known-good**: Never overwrite valid active configuration, caches, or state with partial or unverified data.
- **Actionable errors**: Distinguish retryable transient errors from permanent validation/conflict/programming errors so callers and operators know how to respond.

## Output / Verification

Report concisely:

1. **Failure modes addressed**: Concrete scenarios hardened (timeouts, duplicate delivery, partial write, dependency outage, restart recovery).
2. **Safeguards & observability**: Timeouts, idempotency keys, rollback/fallback paths, and structured logs/metrics added.
3. **Verification**: How failure paths were tested (injected timeouts, simulated errors, replay/idempotency checks, or graceful shutdown verification).
