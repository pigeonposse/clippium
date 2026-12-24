
# Clippium Benchmarks  🚀

Here you will find the benchmarks created for Clippium, which compare it with other libraries that share the same functionality.

## Statement

Although we created the benchmarks for Clippium, we must clarify that we do not agree with using a microbench as a criterion to measure whether a project is better or worse based on it. 
Speed, in many cases, is not everything and can be affected depending on the execution environment.

[The Microbenchmark Fallacy](https://sindresorhus.com/blog/micro-benchmark-fallacy).

That said, let's clarify these three points:

- Do we care about the performance of our project? **Yes**.
- Do we care about the weight of our project? **Yes**.
- Do we care about the battles to get the best *benchmark*? **NO**.

## Performance, size and speed

Clippium is designed around three goals: **fast CLI startup**, **small install size** and **low dependency weight**.

### Size and dependencies

- **Zero runtime dependencies**: `clippium` does not install any third-party runtime package.
- **ESM-only, tree-shakeable package**: `sideEffects: false` and named ESM exports let bundlers remove unused APIs.
- **Single minified entry**: `dist/index.mjs` is generated with `unbuild` (minified, sourcemaps disabled, no CJS duplication).
- **Only the distribution files are published** (`files: ["dist"]`).

| Core artifact | Raw | Gzip | Brotli |
|---------------|-----|------|--------|
| `packages/core/dist/index.mjs` | 14.68 kB | 4.88 kB | 4.42 kB |

The core size is checked in CI with `pnpm test:size` (raw/gzip/brotli budgets and zero-runtime-dependency check).

### Speed and startup

- **Single-pass argv parser**: no external argument parser, no plugin registry and no framework initialization in `clippium`.
- **O(1) lookups for root commands and flags**, with lazy indexes for nested command trees in `Finder` (indexes are built on demand and reused).
- **Help is rendered on demand**: `--help` / `getHelp()` only formats strings when requested; parsing and validation do not build help output.
- **Validation is opt-in**: `parse()` only splits argv; `validate()` / `parseAndValidate()` add type coercion only when your CLI needs it.
- **Modern runtime baseline**: Node.js `>=22.13` lets the library use modern ESM and built-ins without polyfills.
- **No synchronous I/O or network calls** in the core: parsing, validation and help are pure in-memory operations.

### Recommendations for fast CLIs

- Import only the helpers you use (`parse`, `defineData`, `Clippium`, etc.).
- Keep `ClippiumData` static/module-level so it is created once at startup.
- Prefer direct root flags for the most common options; nested command flags are indexed lazily.
- Validate only the arguments that need coercion; use `parse()` alone when raw strings are enough.
- Measure with `pnpm --filter @clippium/bench dev` and check the size budget with `pnpm test:size`.

## Used libraries

| Name | Version |
|--------|---------|
| clippium | 1.1.0 |
| arg | ~5.0.2 |
| cac | ~7.1.1 |
| citty | ~0.2.2 |
| clipanion | ~3.2.1 |
| clippium-0-1-0 | npm:clippium@0.1.0 |
| clippium-1-0-1 | npm:clippium@1.0.1 |
| clippium-1-0-2 | npm:clippium@1.0.2 |
| clippium-1-0-3 | npm:clippium@1.0.3 |
| clippium-1-0-4 | npm:clippium@1.0.4 |
| commander | ~15.1.0 |
| meow | ~14.1.0 |
| minimist | ~1.2.8 |
| mri | ~1.2.0 |
| nopt | ~10.0.1 |
| sade | ~1.8.1 |
| tinybench | ~6.2.6 |
| tsx | ~4.23.16 |
| yargs | ~18.2.1 |
| yargs-parser | ~22.0.1 |

## Core bench

These benchmarks cover `parse`, `parseAndValidate` and `getHelp` with a medium-size Clippium data definition.

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| parse | 0.001366 | 731.86 |
| help | 0.005159 | 193.85 |
| parse+validate | 0.012294 | 81.34 |

## Parser bench

These benchmarks are for the **parse** function of clippium.

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| clippium-parser | 0.000327 | 3054.77 |
| mri | 0.000543 | 1842.19 |
| arg | 0.000635 | 1573.82 |
| node:util parseArgs | 0.001366 | 732.20 |
| minimist | 0.001386 | 721.46 |
| nopt | 0.001938 | 515.95 |
| yargs-parser | 0.014445 | 69.23 |

## CLI versions bench

These benchmarks compare the current workspace version of `clippium` with previous published versions (`1.0.1` to `1.0.4` and `0.1.0`) using the same argv and Clippium data.

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| clippium@1.0.5 (current) | 0.000689 | 1452.01 |
| clippium@1.0.1 | 0.000732 | 1365.67 |
| clippium@0.1.0 | 0.000734 | 1363.31 |
| clippium@1.0.2 | 0.000735 | 1360.68 |
| clippium@1.0.3 | 0.000739 | 1354.06 |
| clippium@1.0.4 | 0.000739 | 1352.32 |

## CLI bench

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| clippium | 0.000721 | 1387.74 |
| citty | 0.000964 | 1037.14 |
| commander | 0.005200 | 192.32 |
| sade | 0.007553 | 132.39 |
| clippium-with-validation | 0.007745 | 129.12 |
| cac | 0.007845 | 127.47 |
| clipanion | 0.028448 | 35.15 |
| yargs | 1.543715 | 0.65 |
| meow | 4.904150 | 0.20 |

## Execute

[Execute benchmarks](https://github.com/pigeonposse/clippium/tree/main/packages/bench)

## Conclusion

We can see that the performance of clippium is better than the other libraries in this benchmarks.

Of course, we recommend using the library that best suits your needs, but if we had to choose, these are the ones we would choose:

- **Clippium**: due to its simplicity, versatility, lightness, and customization
- **Yargs**: due to its long history and years of maintenance

