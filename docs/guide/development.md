# Development

Clippium is a pnpm monorepo whose tooling is orchestrated by [`dovenv`](https://dovenv.pigeonposse.com) and `@dovenv/theme-pigeonposse`.

## Requirements

- Node.js `>=22.13`
- pnpm `12.x` (pinned in `package.json`)

## Install

```bash
pnpm install
```

`prepare` configures Husky hooks. The pre-commit hook runs `dovenv lint staged` configured in `.dovenv/index.js` with **oxlint** and **Prettier** on staged files. Use `pnpm install --frozen-lockfile` for reproducible installs.

## Scripts

| Script                     | Description                                                               |
| -------------------------- | ------------------------------------------------------------------------- |
| `pnpm build`               | Build every package sequentially in dependency order.                     |
| `pnpm typecheck`           | Run `tsc --noEmit` in every package.                                      |
| `pnpm test`                | Workspace checks, coverage, package lint/types, transform and type tests. |
| `pnpm test:coverage`       | Run Vitest with V8 coverage thresholds.                                   |
| `pnpm lint`                | Run `oxlint .`.                                                           |
| `pnpm lint:fix`            | Run `oxlint --fix .`.                                                     |
| `pnpm format`              | Write Prettier formatting with cache.                                     |
| `pnpm format:check`        | Check formatting.                                                         |
| `pnpm exec dovenv predocs` | Regenerate docs, READMEs and workspace metadata from sources.             |
| `pnpm build-doc`           | Regenerate docs and build the VitePress site.                             |
| `pnpm docs:links`          | Validate internal documentation links.                                    |
| `pnpm security:audit`      | Run `pnpm audit --prod`.                                                  |
| `pnpm security:fix`        | Run `pnpm audit --fix` and install the result.                            |
| `pnpm verify`              | Build + typecheck + test + lint + format check + docs links + audit.      |

## Package layout

- `packages/core`: `clippium` (zero runtime dependencies).
- `packages/toolkit`: `clippium-toolkit` CLI, converters and generators.
- `packages/schema`: generated JSON Schema for `ClippiumData`.
- `packages/preset/*`: default flags, colored help and configuration-file support.
- `packages/utils/*`: color, i18n and updater helpers.

## Tooling notes

- Linting uses **oxlint** (`oxlintrc.json`), formatting uses **Prettier** (`.prettierrc`).
- TypeScript 7 is used for `tsc` and tooling. `clippium-toolkit` depends on `typescript ~6.0.3` because its parser uses the compiler API that TypeScript 7 removed from the main package.
- TypeDoc and Dovenv compatibility patches live in `.dovenv/patches/`. `@dovenv/eslint-config` is stubbed in `.dovenv/stubs/` to avoid installing ESLint.
- Direct dependencies use `~` ranges and `minimumReleaseAge: 1440` in `pnpm-workspace.yaml`.
