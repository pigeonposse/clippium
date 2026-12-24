import { readdir, readFile, stat } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import process from 'node:process'
import { brotliCompressSync, gzipSync } from 'node:zlib'

const ROOT = resolve(import.meta.dirname, '../..')
const CORE_DIST = join(ROOT, 'packages/core/dist/index.mjs')
const MAX_CORE_RAW = 16 * 1024
const MAX_CORE_GZIP = 5500
const MAX_CORE_BROTLI = 5000

const formatSize = bytes => `${(bytes / 1024).toFixed(2)} kB`

const exists = async (path, type = 'file') => {
	try {
		const stats = await stat(path)
		return type === 'dir' ? stats.isDirectory() : stats.isFile()
	} catch {
		return false
	}
}

const getSizes = buffer => ({
	raw: buffer.length,
	gzip: gzipSync(buffer, { level: 9 }).length,
	brotli: brotliCompressSync(buffer).length,
})

if (!(await exists(CORE_DIST))) {
	console.error('Core build not found. Run "pnpm build" before "pnpm test:size".')
	process.exit(1)
}

const corePkg = JSON.parse(await readFile(join(ROOT, 'packages/core/package.json'), 'utf8'))
const runtimeDeps = Object.keys(corePkg.dependencies ?? {})
const coreSize = getSizes(await readFile(CORE_DIST))

console.log('\nCore bundle size (packages/core/dist/index.mjs):')
console.log(`  Raw:    ${formatSize(coreSize.raw)} (budget ${formatSize(MAX_CORE_RAW)})`)
console.log(`  Gzip:   ${formatSize(coreSize.gzip)} (budget ${formatSize(MAX_CORE_GZIP)})`)
console.log(`  Brotli: ${formatSize(coreSize.brotli)} (budget ${formatSize(MAX_CORE_BROTLI)})`)
console.log(`  Runtime dependencies: ${runtimeDeps.length === 0 ? '0 (zero dependency)' : runtimeDeps.join(', ')}`)

const failures = []
if (runtimeDeps.length) failures.push(`clippium must stay zero-dependency (found: ${runtimeDeps.join(', ')})`)
if (coreSize.raw > MAX_CORE_RAW) failures.push(`raw size ${coreSize.raw} exceeds ${MAX_CORE_RAW}`)
if (coreSize.gzip > MAX_CORE_GZIP) failures.push(`gzip size ${coreSize.gzip} exceeds ${MAX_CORE_GZIP}`)
if (coreSize.brotli > MAX_CORE_BROTLI) failures.push(`brotli size ${coreSize.brotli} exceeds ${MAX_CORE_BROTLI}`)

const collectDistSize = async dir => {
	let total = 0
	let files = 0
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name)
		if (entry.isDirectory()) {
			const nested = await collectDistSize(full)
			total += nested.total
			files += nested.files
		} else if (entry.isFile()) {
			total += (await stat(full)).size
			files++
		}
	}
	return { total, files }
}

const packageDirs = [
	'packages/core',
	'packages/toolkit',
	'packages/schema',
	'packages/preset/default',
	'packages/preset/colored',
	'packages/preset/config',
	'packages/utils/color',
	'packages/utils/i18n',
	'packages/utils/updater',
]

console.log('\nDist sizes (all files, uncompressed):')
for (const packageDir of packageDirs) {
	const distDir = join(ROOT, packageDir, 'dist')
	if (!(await exists(distDir, 'dir'))) continue
	const { total, files } = await collectDistSize(distDir)
	console.log(`  ${relative(ROOT, distDir)}: ${formatSize(total)} (${files} files)`)
}

if (failures.length) {
	console.error(`\nBundle size checks failed:\n${failures.map(failure => ` - ${failure}`).join('\n')}`)
	process.exit(1)
}

console.log('\nBundle size checks passed.')
