---
name: meld-ts-core
description: "Use when writing code that imports @meld-ts/core — which subpath serves which need, and behaviors that are easy to get wrong. Full signatures live in the package .d.ts files."
disable-model-invocation: false
user-invocable: false
---

## What is @meld-ts/core

Zero-dependency TypeScript utility library for Node.js / Bun (`dist/`, ESM + CJS) and browsers (`browser/`, ESM + iife). Install: `npm install @meld-ts/core`. GitHub: <https://github.com/meld-ts/core>.

This skill maps needs to exports and flags behaviors that are easy to get wrong. For full signatures, JSDoc and implementations, read the source of the installed package — `node_modules/@meld-ts/core/src/...` (entry files that only re-export name the module files to follow). Human-readable docs: <https://meld-ts.github.io/core/>.

## Main entry — types, guards, base

Reach for the main entry when you need to check what a value is, combine checks, clamp numbers, or clone objects.

- Need to check a value → `is*` guards (`isString`, `isNumber`, `isPlainObject`, ...)
- Need to combine guards → `and` / `or` / `not` — in `and`, the first guard decides the narrowed type; the rest are plain assertions on top of it. For object shapes, hand-write the predicate — `(v): v is User => isPlainObject(v) && isString(v.name)`; the combinators only see the top-level type, never fields
- Need number clamping or rounding → `limitNumber*`, `round10` / `floor10` / `ceil10`
- Need an error message from anything → `errorMessage`

Gotchas:

- `not` does **not** narrow types — TypeScript has no negated types.
- `arrayGuard(guard)` returns `true` for an empty array (vacuous truth). If non-empty is required, combine with `notEmptyArray`.
- `isPlainObject` rejects `Date` / `Map` / class instances; `isInferObject` accepts them. Pick the strictness you mean.
- `isPromise` requires both `then` **and** `catch` — stricter than a Promise/A+ thenable.

Details: `node_modules/@meld-ts/core/src/index.ts`.

## `/timer` — prefix-isolated timers

`createTimer` is the universal entry point; the mode picks the implementation (default `timeout`). Use `createTicker` for interval mode, or pass a custom `{ set, clear }` pair to drive non-timer scheduling (e.g. `requestAnimationFrame`).

Gotchas:

- `set(key, fn, ms)` returns its own unsubscribe function — no need to keep the key around just to cancel.
- Re-`set` with the same key cancels the previous timer first.
- Callback errors route to `options.onError` (silent when unset) — the hook that lets you decide whether to rethrow.
- A custom mode supplies both `set` and `clear`; they must round-trip the same id type.

Details: `node_modules/@meld-ts/core/src/timer.ts`.

## `/singleton` — lazy initialize-once factories

`singleton(factory)` runs the factory on the first call only — later calls **ignore their arguments** and return the cached instance (singleton, not memoize). Concurrent async calls share the same in-flight promise. A drop-in replacement for hand-written IIFE lazy-init closures:

```ts
const getOptions = singleton(() => ['id', 'name', 'title']); // lazy binding, no global state
const getClient = singleton(async () => connect());
const [a, b] = await Promise.all([getClient(), getClient()]); // a === b
```

Details: `node_modules/@meld-ts/core/src/singleton.ts`.

## `/path` — separator-aware path utils

`createPathUtils(options)` returns `{ purge, join }`.

Gotchas:

- No safety by default — `dangerReplace` is the security hook; route untrusted input through it before joining.
- `dangerReplace` is called **once per top-level argument** to `join()`. Sub-segments produced by internal splitting do not re-invoke it — pass a complex path as one argument to give the callback full context.
- `join` matches Node's `path.posix.join` semantics for `.` and `..`: popping **all** existing segments leaves no overrun marker (`join('dist/out', '../../etc')` → `'etc'`), excess `..` stay visible (`join('a', '../../x')` → `'../x'`).

Details: `node_modules/@meld-ts/core/src/path.ts`.

## `/traits` — mixin system

- `implTraits(ctor, ...traits)` copies property descriptors (incl. symbols and getters/setters) onto `ctor.prototype`.
- `configurable(presets)` — two-layer config: cloned presets + user overrides; `reset()` clears the user layer only. Safe to mix in via `implTraits` — but the store is per `configurable()` call: all mixed instances share one store. Per-instance configs → compose instead (one `configurable()` per instance).
- `debuggable(config)` — console-debug trait for use with `implTraits`.

Gotchas:

- TypeScript needs declaration merging (`interface MyClass extends Trait {}`) plus two `biome-ignore` comments; `implTraits` guarantees the runtime side, which is why the ignores are safe.
- `shouldDebug(scope)` priority: exact scope key → namespace (text before the first `.`) → global `debug`.

Details: `node_modules/@meld-ts/core/src/traits/index.ts`.

## `/events` — typed emitter + wiring

`createEmitter` for the emitter, `linkEvents` / `initEventsEmitter` to wire callbacks or delegators, `once()` to mark one-shot callbacks inside a callbacks declaration.

Design contract:

- **`emit` never throws.** Listener errors route to `options.onError`; no `.catch()` needed at call sites.
- Events are notifications, not interceptors — never branch on the result of `await emitter.emit(...)`.
- `linkEvents` returns the emitter, not an unsubscribe fn — it binds whole callbacks objects / delegators; detach with `linkEvents(emitter, callbacks, 'off')`.
- Listener and timer callback slots are `void | Promise<void>` — a value-returning arrow (`() => remove(id)`) fails with TS2322; use a block body (`() => { remove(id); }`).
- `initEventsEmitter` accepts an existing emitter, a callbacks object, a delegator, or `null` (creates a fresh emitter) — use it wherever the input shape varies.
- `createDelegator(...).eject()` detaches all callbacks without holding the emitter reference.

Details: `node_modules/@meld-ts/core/src/events/index.ts`.

## `/async` — timeouts, retries, dedupe, stateful RPC

Three ways to run something once — pick by who produces the result:

- Need concurrent calls with the same key to share one in-flight request → `createPending()` + `pending(scope, fn)` (the scope releases on settle; the next call runs again)
- Need a global initialize-once cache → `singleton` (its own subpath, listed here for the comparison)
- Need external code to deliver results → `StatefulRpc` (callers `pending(key)` and wait; someone else calls `resolve(key, result)`)
- Need a plain delay → `sleep(ms, fn?)`

Error classes and who throws them:

- `TimeoutError` — `timeout()` wrapper; `StatefulRpc` internal timeout
- `RpcAbortError` — `StatefulRpc.abort()` / `.clear()`
- `RetryExhaustedError` — `retry()` / `retryFn()` after the last attempt
- `PendingScopeConflictError` — duplicate static scope on global `pending()` / `pendingFn()`

Gotchas:

- HMR / hot-reload environments → `createPending()` (isolated instance; module re-evaluation gets a fresh registry). Tests that use the **global** `pending()` must call `clearPendingRegistry()` in `afterEach`.
- Exponential backoff → `retry(fn, { delay: ({ attempt }) => ms })`; `retryFn` is for callbacks that need the attempt context to differentiate behavior (e.g. primary → fallback switch), not a backoff requirement.
- `StatefulRpc`: same key = concurrent callers share one settle; when any task times out, the **whole key** is rejected (including tasks that have not timed out yet); resolve/reject delivers results first, then fires events as notifications.

Details: `node_modules/@meld-ts/core/src/async/index.ts`.

## `/a11y` — aria attribute constructor

Lint rule tables as compile-time constraints, so JSX spreads stay lint-clean. **No default instance** — each project creates its own in one config file:

```ts
// src/a11y.ts — the only place that calls createA11y
import { createA11y } from '@meld-ts/core/a11y';
export const a11y = createA11y({ lint: ['eslint', 'biome'] });
```

Running more than one linter → pass **all** of them in `lint`. The array merges tables (required = union, supported = intersection); no single table subsumes another, so listing one lets the other's required props through. Not running any linter → list the ones you might adopt; more entries only intersect harder.

`output: 'react'` (default) keeps values in native types for JSX spreads; `output: 'html'` stringifies booleans/numbers and emits lowercase `tabindex` for direct `setAttribute` use.

Per-role rule data (required / supported props per lint) lives in the generated tables at `node_modules/@meld-ts/core/src/a11y/lints/_<lint>.ts` — grep for a role name to see what each lint enforces. One role literal per call: mapping levels to roles yields a union, which the call site must branch per role.

Rules (short form — full guide: <https://github.com/meld-ts/core/blob/main/docs/a11y.md>):

1. Prefer native elements whenever possible (`button`, `a`, `input`, `select`, `dialog`...).
2. Add aria state to native elements with `a11y.aria({...})` — never hand-write `aria-*`, and never call `a11y(role, ...)` on a native element.
3. Custom roles always go through `a11y(role, {...})` — never hand-write `role=` or `aria-*`.
4. Pass `focusable: true` instead of hand-writing `tabIndex`. Sole exception: script-focusable elements hand-write `tabIndex={-1}`.
5. Import `a11y` from the project's single `src/a11y.ts`; call `createA11y` only there, listing every linter the project runs.

Probe CLI (binds detected lints into overrides): `bunx --package @meld-ts/core meld-ts a11y probe` — runs under Bun only.

Details: `node_modules/@meld-ts/core/src/a11y/index.ts`.
