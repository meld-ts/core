# Contributing to @meld-ts/core

Thank you for your interest in contributing!

## Prerequisites

- [Bun](https://bun.sh/) >= 1.x
- TypeScript 5.9.3 for typedoc, 7.0.2 for type checks (consumers: `>=5.9 <8`)

## Setup

```bash
git clone https://github.com/meld-ts/core.git
cd core
bun install
```

## Development

```bash
bun run fmt        # format with Biome
bun run lint       # lint (warnings treated as errors)
bun run ts-check   # tsc --noEmit
bun run test:src   # src tests + coverage
bun run build      # build dist/, browser/ and bin/
```

## Submitting Changes

1. Fork the repository and create a branch from `main`
2. Make your changes, ensuring all checks pass:
   - `bun run lint` — no errors
   - `bun run ts-check` — no type errors
   - `bun run test:src` — all src tests pass
   - `bun run doc:check` — 0 errors / 0 warnings (the pre-push hook runs `ts-check` → `lint` → `doc:check`)
3. Open a Pull Request with a clear description of what and why

## Code Style

- **Formatter**: Biome 2.x — 2-space indent, single quotes, 80-char line width, LF
- **Comments**: write *why*, not *what*; use JSDoc with `@example`
- **Types**: strict mode, no implicit `any`
- **No runtime dependencies** — this library has zero deps by design

## Adding Guards

Each guard type lives in its own file under `src/guards/` with a matching test file. Naming conventions:

- `isXxx` — type guard
- `notEmptyXxx` — non-empty guard
- `toXxx` — conversion

## Working on a11y

Read [`docs/a11y.md`](docs/a11y.md) before changing `src/a11y/` or `bin/a11y-probe/` — it covers usage, rules and how to test.

## Questions

Open a [Discussion](../../discussions) for questions, or an [Issue](../../issues) for bugs and feature requests.
