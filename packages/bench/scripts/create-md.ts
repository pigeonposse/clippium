import { readFile } from 'node:fs/promises'

import { devDependencies, version } from '../package.json'
import { get as coreBench } from '../src/core'
import { get as clisBench } from '../src/clis'
import { get as runParser } from '../src/parser'
import { get as runVersions } from '../src/versions'
import { brotliCompressSync, gzipSync } from 'node:zlib'

const libs = Object.entries({
	clippium: version,
	...devDependencies,
})
	.filter(([k]) => !k.startsWith('@types') && k !== '@clippium/_config') // Excluir @types
	.map(([k, v]) => `| ${k} | ${v === 'workspace:*' ? version : v} |`)
	.join('\n')

const resCore = await coreBench()
const resCli = await clisBench()
const resParser = await runParser()
const resVersions = await runVersions()

const formatSize = (bytes: number) => `${(bytes / 1024).toFixed(2)} kB`
const getCoreSizes = async () => {
	try {
		const buffer = await readFile(new URL('../../core/dist/index.mjs', import.meta.url))
		return {
			raw: formatSize(buffer.length),
			gzip: formatSize(gzipSync(buffer, { level: 9 }).length),
			brotli: formatSize(brotliCompressSync(buffer).length),
		}
	} catch {
		return {
			raw: 'run `pnpm build`',
			gzip: 'run `pnpm build`',
			brotli: 'run `pnpm build`',
		}
	}
}
const coreSizes = await getCoreSizes()

/**
 * Get bench table
 *
 * @param   {typeof resCli.resume} table - Table
 * @returns {string}                     - Table string
 */
const getBenchTable = (table: typeof resCli.resume) => {
	const tableHeader = `| Name | Mean (ms) | Ops/sec |
|------|-----------|---------|`

	const tableRows = table
		.map(result => {
			const mean = result['mean (ms)'] ?? '-'
			return `| ${result.name} | ${mean} | ${result['ops/sec']} |`
		})
		.join('\n')

	return `${tableHeader}\n${tableRows}`
}

export const content = `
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

- **Zero runtime dependencies**: \`clippium\` does not install any third-party runtime package.
- **ESM-only, tree-shakeable package**: \`sideEffects: false\` and named ESM exports let bundlers remove unused APIs.
- **Single minified entry**: \`dist/index.mjs\` is generated with \`unbuild\` (minified, sourcemaps disabled, no CJS duplication).
- **Only the distribution files are published** (\`files: ["dist"]\`).

| Core artifact | Raw | Gzip | Brotli |
|---------------|-----|------|--------|
| \`packages/core/dist/index.mjs\` | ${coreSizes.raw} | ${coreSizes.gzip} | ${coreSizes.brotli} |

The core size is checked in CI with \`pnpm test:size\` (raw/gzip/brotli budgets and zero-runtime-dependency check).

### Speed and startup

- **Single-pass argv parser**: no external argument parser, no plugin registry and no framework initialization in \`clippium\`.
- **O(1) lookups for root commands and flags**, with lazy indexes for nested command trees in \`Finder\` (indexes are built on demand and reused).
- **Help is rendered on demand**: \`--help\` / \`getHelp()\` only formats strings when requested; parsing and validation do not build help output.
- **Validation is opt-in**: \`parse()\` only splits argv; \`validate()\` / \`parseAndValidate()\` add type coercion only when your CLI needs it.
- **Modern runtime baseline**: Node.js \`>=22.13\` lets the library use modern ESM and built-ins without polyfills.
- **No synchronous I/O or network calls** in the core: parsing, validation and help are pure in-memory operations.

### Recommendations for fast CLIs

- Import only the helpers you use (\`parse\`, \`defineData\`, \`Clippium\`, etc.).
- Keep \`ClippiumData\` static/module-level so it is created once at startup.
- Prefer direct root flags for the most common options; nested command flags are indexed lazily.
- Validate only the arguments that need coercion; use \`parse()\` alone when raw strings are enough.
- Measure with \`pnpm --filter @clippium/bench dev\` and check the size budget with \`pnpm test:size\`.

## Used libraries

| Name | Version |
|--------|---------|
${libs}

## Core bench

These benchmarks cover \`parse\`, \`parseAndValidate\` and \`getHelp\` with a medium-size Clippium data definition.

${getBenchTable(resCore.resume)}

## Parser bench

These benchmarks are for the **parse** function of clippium.

${getBenchTable(resParser.resume)}

## CLI versions bench

These benchmarks compare the current workspace version of \`clippium\` with previous published versions (\`1.0.1\` to \`1.0.4\` and \`0.1.0\`) using the same argv and Clippium data.

${getBenchTable(resVersions.resume)}

## CLI bench

${getBenchTable(resCli.resume)}

## Execute

[Execute benchmarks](https://github.com/pigeonposse/clippium/tree/main/packages/bench)

## Conclusion

We can see that the performance of clippium is better than the other libraries in this benchmarks.

Of course, we recommend using the library that best suits your needs, but if we had to choose, these are the ones we would choose:

- **Clippium**: due to its simplicity, versatility, lightness, and customization
- **Yargs**: due to its long history and years of maintenance

`
