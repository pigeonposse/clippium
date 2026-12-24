import { mkdir, mkdtemp, readFile, rm, stat, writeFile as writeFileFS } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

const loadFile = async (isBrowser = false) => {
	vi.resetModules()
	if (isBrowser) {
		vi.doMock('./_super', async importOriginal => {
			const actual = await importOriginal<typeof import('./_super')>()
			return {
				...actual,
				isBrowser: true,
			}
		})
	} else vi.doUnmock('./_super')

	return await import('./file')
}

let tempDir: string

beforeAll(async () => {
	tempDir = await mkdtemp(join(tmpdir(), 'clippium-toolkit-file-'))
})

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	vi.doUnmock('./_super')
})

afterAll(async () => {
	await rm(tempDir, {
		recursive: true,
		force: true,
	})
})

describe('getContent', () => {
	it('returns text content', async () => {
		const { getContent } = await loadFile()
		expect(await getContent('hello world')).toEqual({
			content: 'hello world',
			type: 'text',
		})
	})

	it('decodes an ArrayBuffer in Node', async () => {
		const { getContent } = await loadFile()
		const buffer = new TextEncoder().encode('hello buffer').buffer

		expect(await getContent(buffer)).toEqual({
			content: 'hello buffer',
			type: 'arraybuffer',
		})
	})

	it('decodes an ArrayBuffer in the browser', async () => {
		const { getContent } = await loadFile(true)
		const buffer = new TextEncoder().encode('hello browser').buffer

		expect(await getContent(buffer)).toEqual({
			content: 'hello browser',
			type: 'arraybuffer',
		})
	})

	it('fetches URL content', async () => {
		const { getContent } = await loadFile()

		expect(await getContent(new URL('data:text/plain,hello%20url'))).toEqual({
			content: 'hello url',
			type: 'url',
		})
	})

	it('reads a file from the filesystem in Node', async () => {
		const { getContent } = await loadFile()
		const file = join(tempDir, 'content.txt')
		await writeFileFS(file, 'file content', 'utf8')

		expect(await getContent(file)).toEqual({
			content: 'file content',
			type: 'path',
		})
	})

	it('fetches paths in the browser', async () => {
		const fetchMock = vi.fn().mockResolvedValue({ text: async () => 'fetched path' })
		vi.stubGlobal('fetch', fetchMock)
		const { getContent } = await loadFile(true)

		expect(await getContent('./config.json')).toEqual({
			content: 'fetched path',
			type: 'path',
		})
		expect(fetchMock).toHaveBeenCalledWith('./config.json')
	})

	it('throws when a path does not exist', async () => {
		const { getContent } = await loadFile()
		await expect(getContent('./does/not/exist.json')).rejects.toThrow(/ENOENT/)
	})

	it('fetches URLs in the browser', async () => {
		const fetchMock = vi.fn().mockResolvedValue({ text: async () => 'fetched url' })
		vi.stubGlobal('fetch', fetchMock)
		const { getContent } = await loadFile(true)
		const url = new URL('https://example.com/data.txt')

		expect(await getContent(url)).toEqual({
			content: 'fetched url',
			type: 'url',
		})
		expect(fetchMock).toHaveBeenCalledWith(url)
	})
})

describe('getProcess and getCwd', () => {
	it('returns the process module', async () => {
		const { getProcess } = await loadFile()
		const process = await getProcess()
		expect(process.cwd()).toBe(globalThis.process.cwd())
	})

	it('returns the current working directory', async () => {
		const { getCwd } = await loadFile()
		expect(await getCwd()).toBe(globalThis.process.cwd())
	})
})

describe('ensureDir', () => {
	it('creates a directory for a path without extension', async () => {
		const { ensureDir } = await loadFile()
		const dir = join(tempDir, 'new-dir')

		await ensureDir(dir)

		expect((await stat(dir)).isDirectory()).toBe(true)
	})

	it('creates the parent directory for a file path', async () => {
		const { ensureDir } = await loadFile()
		const dir = join(tempDir, 'nested', 'deeper')
		const file = join(dir, 'file.json')

		await ensureDir(file)

		expect((await stat(dir)).isDirectory()).toBe(true)
	})

	it('keeps an existing file and creates its parent', async () => {
		const { ensureDir } = await loadFile()
		const dir = join(tempDir, 'existing-file')
		const file = join(dir, 'file.txt')
		await mkdir(dir, { recursive: true })
		await writeFileFS(file, 'content', 'utf8')

		await ensureDir(file)

		expect(await readFile(file, 'utf8')).toBe('content')
	})

	it('accepts an existing directory', async () => {
		const { ensureDir } = await loadFile()
		const dir = join(tempDir, 'existing-dir')
		await mkdir(dir, { recursive: true })

		await ensureDir(dir)

		expect((await stat(dir)).isDirectory()).toBe(true)
	})
})

describe('writeFile', () => {
	it('writes a file and creates its directory', async () => {
		const { writeFile } = await loadFile()
		const file = join(tempDir, 'written', 'nested', 'file.txt')

		await writeFile(file, 'written content')

		expect(await readFile(file, 'utf8')).toBe('written content')
	})

	it('writes binary content', async () => {
		const { writeFile } = await loadFile()
		const file = join(tempDir, 'written', 'binary.txt')

		await writeFile(file, new TextEncoder().encode('binary content'))

		expect(await readFile(file, 'utf8')).toBe('binary content')
	})

	it('throws in the browser', async () => {
		const { writeFile } = await loadFile(true)

		await expect(writeFile('file.txt', 'content')).rejects.toThrow(
			'Writing to the filesystem is not supported in the browser',
		)
	})
})

describe('findAndImport', () => {
	const fixture = relative(process.cwd(), fileURLToPath(new URL('../../test/example-fn.js', import.meta.url)))

	it('imports the first valid module', async () => {
		const { findAndImport } = await loadFile()
		const res = await findAndImport<{ name: string }>([fixture])
		expect(res?.name).toBe('image2ascii')
	})

	it('skips invalid paths', async () => {
		const { findAndImport } = await loadFile()
		const res = await findAndImport<{ name: string }>(['non-existent-file.js', fixture])
		expect(res?.name).toBe('image2ascii')
	})

	it('returns undefined when no module can be imported', async () => {
		const { findAndImport } = await loadFile()
		expect(await findAndImport(['non-existent-file.js'])).toBeUndefined()
	})
})

describe('getTs', () => {
	it('returns the typescript module', async () => {
		const { getTs } = await loadFile()
		const ts = await getTs()
		expect(ts).toHaveProperty('version')
		expect(ts).toHaveProperty('createSourceFile')
	})
})
