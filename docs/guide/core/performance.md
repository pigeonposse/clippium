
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
| clippium | 1.0.5 |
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
| parse | 0.001336 | 748.45 |
| help | 0.005218 | 191.64 |
| parse+validate | 0.012299 | 81.31 |

## Parser bench

These benchmarks are for the **parse** function of clippium.

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| clippium-parser | 0.000348 | 2869.96 |
| mri | 0.000637 | 1570.64 |
| arg | 0.000737 | 1357.58 |
| minimist | 0.001485 | 673.22 |
| nopt | 0.002005 | 498.64 |
| node:util parseArgs | 0.003054 | 327.39 |
| yargs-parser | 0.015199 | 65.79 |

## CLI versions bench

These benchmarks compare the current workspace version of `clippium` with previous published versions (`1.0.1` to `1.0.4` and `0.1.0`) using the same argv and Clippium data.

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| clippium@1.0.2 | 0.000747 | 1339.49 |
| clippium@1.0.3 | 0.000762 | 1312.59 |
| clippium@1.0.1 | 0.000772 | 1294.87 |
| clippium@1.0.4 | 0.000782 | 1279.01 |
| clippium@0.1.0 | 0.000787 | 1270.39 |
| clippium@1.0.5 (current) | 0.001008 | 992.36 |

## CLI bench

| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|
| clippium | 0.000719 | 1390.79 |
| citty | 0.000956 | 1045.82 |
| clippium-with-validation | 0.004936 | 202.59 |
| commander | 0.004995 | 200.19 |
| sade | 0.007767 | 128.76 |
| cac | 0.007801 | 128.19 |
| clipanion | 0.027481 | 36.39 |
| yargs | 1.501217 | 0.67 |
| meow | 5.039999 | 0.20 |

## Execute

[Execute benchmarks](https://github.com/pigeonposse/clippium/tree/main/packages/bench)

## Conclusion

We can see that the performance of clippium is better than the other libraries in this benchmarks.

Of course, we recommend using the library that best suits your needs, but if we had to choose, these are the ones we would choose:

- **Clippium**: due to its simplicity, versatility, lightness, and customization
- **Yargs**: due to its long history and years of maintenance

