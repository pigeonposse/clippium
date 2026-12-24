# AGENTS.md — Clippium (monorepo)

This repository is a pnpm monorepo for a CLI library (`clippium`), presets and utilities, built and documented with **dovenv** (`@dovenv/theme-pigeonposse`).

## 1. Structure

- `packages/core`: `clippium` (CLI core: parser, help, validate; **zero runtime dependencies**).
- `packages/toolkit`: `clippium-toolkit` (binary `clippium-toolkit`: init, add, docs, convert and plugins; depends on `clippium`, presets and schema). Converters include OpenAPI (bidirectional), JSON Schema, TypeScript, ESM functions, Postman collections (bidirectional) and GraphQL SDL.
- `packages/schema`: `@clippium/schema` (JSON Schema of `ClippiumData` generated from `packages/core/src/index.ts`, exposed via `./clippium-data.json`).
- `packages/preset/default`: `@clippium/preset-default` (`--help` / `--version` flags).
- `packages/preset/colored`: `@clippium/preset-colored` (color theme for help using `HelpFormatter`'s `theme`).
- `packages/preset/config`: `@clippium/preset-config` (reads config from JS/TS/JSON/YAML/TOML/`package.json`).
- `packages/utils/color`: `@clippium/color` (re-exports `chalk`).
- `packages/utils/i18n`: `@clippium/i18n` (i18next + shell locale detector).
- `packages/utils/updater`: `@clippium/updater` (update notifications with cache).
- `packages/bench`: `@clippium/bench` (private benchmarks with tinybench, including comparisons with other CLI libraries and previous clippium versions).

Workspace configuration: `.dovenv/index.js`, `.dovenv/pigeonposse.yml`, `pnpm-workspace.yaml`, `tsconfig.json`, `vitest.config.ts`.

## 2. Core principles (non-negotiable for `packages/core`)

1. **Zero runtime dependencies**: `clippium` (`packages/core`) MUST NOT have runtime dependencies (`dependencies` must stay empty). Do not add third-party packages, polyfills or frameworks to the core. `pnpm test:size` enforces this and fails if a runtime dependency appears.
2. **Tiny footprint**: keep the core bundle as small as possible. Current budgets are checked by `pnpm test:size` (raw <= 16 kB, gzip <= 5.5 kB, brotli <= 5 kB for `dist/index.mjs`). Optimize code size and avoid pulling bulky logic into the core.
3. **Very fast**: clippium's main strength is being **lightweight and very fast** (low startup time, fast parsing/validation/help). Preserve the single-pass parser, O(1) root lookups, lazy indexes, on-demand help rendering and opt-in validation. Add benchmarks (or at least avoid regressions) for performance-sensitive changes.
4. **Runs everywhere**: `clippium` works in every JavaScript runtime environment — **Node.js, Deno, Bun and browsers**. Keep the core runtime-agnostic: do not rely on Node-only globals or modules at module evaluation time, prefer standard Web APIs/ESM and lazy dynamic imports for optional Node APIs (e.g. filesystem helpers). Do not break browser compatibility when modifying the core.

## 3. Repository rules

1. **pnpm + committed lockfile**: `pnpm install --frozen-lockfile` in CI. Direct versions use the `~` prefix. `minimumReleaseAge: 1440` in `pnpm-workspace.yaml`.
2. **Safe dependencies**: do not remove `allowBuilds` without reviewing install scripts; use `pnpm audit --fix` and verify with `pnpm verify`. Dependabot + security workflows update patches automatically.
3. **Documentation with dovenv**: edit the sources (`packages/<pkg>/docs/index.md`, JSDoc, manually maintained guides), never generated files (`docs/guide/<pkg>/index.md`, `api.md`, `docs/index.md`, `docs/contributors.md`, `docs/guide/core/performance.md`, generated READMEs). Regenerate with `pnpm exec dovenv predocs` and validate with `pnpm build-doc`.
4. **Quality**: oxlint (`pnpm lint`) + Prettier (`pnpm format:check`) + lint staged via `dovenv lint staged`. Never reintroduce ESLint. Config lives in `oxlintrc.json`, `.prettierrc`, `.prettierignore`.
5. **Strict TypeScript**: `pnpm typecheck` must pass (`tsc --noEmit` per package; declarations are emitted by unbuild). Do not add new `// @ts-ignore` comments unless justified.
6. **Imports**: use `node:` prefixes for native modules (`node:path`, `node:fs/promises`, `node:process`, ...). In package source code use `import type` for type-only imports.
7. **Secrets**: tokens and credentials only through environment variables or GitHub Secrets; never commit `.env` files or tokens.
8. **Versions**: all `clippium*` / `@clippium/*` packages stay in lockstep (changeset `fixed` group). Any user-visible change or dependency change requires a changeset in `.changeset/` (usually `patch`).
9. **Commits**: Conventional Commits (`feat`, `fix`, `refactor`, `perf`, `docs`, `style`, `test`, `build`, `ci`, `chore`).
10. **Patches**: `.dovenv/patches/` keeps TypeDoc/Dovenv compatible with TypeScript 7; `.dovenv/stubs/dovenv-eslint-config` avoids installing ESLint. Review both with `pnpm install` and `pnpm build-doc`.

## 4. Commands

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm test:size     # core size budgets (raw/gzip/brotli) + zero runtime dependencies
pnpm lint
pnpm format        # write
pnpm format:check
pnpm exec dovenv predocs   # regenerate guides/API/README
pnpm build-doc     # predocs + VitePress build
pnpm docs:links    # validate internal documentation links
pnpm security:audit
pnpm security:fix
pnpm verify        # build + typecheck + test + lint + format + docs:links + audit
pnpm --filter @clippium/bench dev   # run benchmarks
```

## 5. Technical notes

- `clippium` is ESM-only, `sideEffects: false`, tree-shakeable and minified into a single `dist/index.mjs` entry. Keep it that way: no runtime dependencies, no framework boilerplate, no blocking I/O in the core.
- `clippium` is runtime-agnostic and must work in **Node.js, Deno, Bun and browsers** (no Node-only imports/globals in the core entry; use lazy `import()` only for optional environment-specific APIs).
- `clippium-toolkit` uses the TypeScript 6 compiler API (`typescript ~6.0.3` as a runtime dependency) because TypeScript 7 no longer exposes that API from the `typescript` package. The root uses TypeScript 7 for `tsc` and tooling.
- `@clippium/schema` exposes `./clippium-data.json`; `clippium-toolkit` imports it through that subpath.
- `clippium-toolkit` keeps a local copy of shared utilities (it used to import `../preset/config/src`). If a common internal package is extracted, update both and this file.
- `packages/toolkit/test/example-data.*` and `docs/guide/core/performance.md` are generated; do not edit them by hand. Performance/size/speed documentation is generated from `packages/bench/scripts/create-md.ts`.

## 6. Before finishing

- [ ] `pnpm verify` passes.
- [ ] `pnpm build-doc` passes if documentation changed.
- [ ] `pnpm test:size` passes and `packages/core` still has zero runtime dependencies.
- [ ] `pnpm audit --prod` and `pnpm audit` report no vulnerabilities.
- [ ] Changeset added when applicable.
- [ ] No secrets or build artifacts in the diff.
- [ ] When reporting: state what changed, commands executed and results, limitations and next step. Never claim something you did not run.
