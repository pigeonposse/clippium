import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { Docs } from './index'
import { markdownDocsPlugin } from './md'

const makeFnData = (flags: Record<string, unknown>) =>
	({
		flags,
		positionals: {},
		commands: {},
		utils: {
			data: {},
			config: {},
			getHelp: () => '',
			getVersion: () => undefined,
			argv: [],
			parsedArgv: { _: [] },
		},
	}) as never

const exampleData = fileURLToPath(new URL('../../test/example-data.js', import.meta.url))

let dir: string,
	counter = 0

const output = () => join(dir, `out-${++counter}.md`)

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-toolkit-docs-'))
	await writeFile(
		join(dir, 'data.json'),
		JSON.stringify({
			name: 'example',
			desc: 'Example description',
			flags: {
				verbose: {
					type: 'boolean',
					desc: 'Verbose',
				},
			},
		}),
	)
})

afterEach(() => {
	vi.restoreAllMocks()
})

afterAll(async () => {
	await rm(dir, {
		recursive: true,
		force: true,
	})
})

describe('Docs', () => {
	it('generates documentation from a relative path without a leading dot', async () => {
		const file = output()
		const input = relative(process.cwd(), exampleData)
		const docs = new Docs(
			{ md: markdownDocsPlugin } as never,
			makeFnData({
				input,
				output: file,
			}),
		)

		await docs.run('md')

		const content = await readFile(file, 'utf8')
		expect(content).toContain('# CLI documentation')
		expect(content).toContain('This is a sample server Petstore server')
		expect(content).toContain('## Commands')
		expect(content).toContain('### pet-petId-uploadImage')
		expect(content.split('\n').length).toBeGreaterThan(50)
	})

	it('forwards the plugin flags', async () => {
		const file = output()
		const docs = new Docs(
			{ md: markdownDocsPlugin } as never,
			makeFnData({
				input: exampleData,
				output: file,
				heading: 2,
			}),
		)

		await docs.run('md')

		expect(await readFile(file, 'utf8')).toContain('## CLI documentation')
	})

	it('supports the i and o flag aliases', async () => {
		const file = output()
		const docs = new Docs(
			{ md: markdownDocsPlugin } as never,
			makeFnData({
				i: exampleData,
				o: file,
				heading: 1,
			}),
		)

		await docs.run('md')

		expect(await readFile(file, 'utf8')).toContain('# CLI documentation')
	})

	it('prints to stdout when there is no output', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const docs = new Docs({ md: markdownDocsPlugin } as never, makeFnData({ input: exampleData }))

		await docs.run('md')

		expect(log).toHaveBeenCalledWith(expect.stringContaining('# CLI documentation'))
	})

	it('creates the output directory when needed', async () => {
		const file = join(dir, 'nested', 'docs', 'out.md')
		const docs = new Docs(
			{ md: markdownDocsPlugin } as never,
			makeFnData({
				input: exampleData,
				output: file,
			}),
		)

		await docs.run('md')

		expect(await readFile(file, 'utf8')).toContain('# CLI documentation')
	})

	it('passes the parsed input and flags to the plugin', async () => {
		const file = output()
		const plugin = {
			docs: {
				fn: async ({ input, flags }: { input: { name: string }; flags: { value: string } }) =>
					`${input.name}:${flags.value}`,
			},
		}
		const docs = new Docs(
			{ custom: plugin } as never,
			makeFnData({
				input: join(dir, 'data.json'),
				output: file,
				value: 'flag',
			}),
		)

		await docs.run('custom')

		expect(await readFile(file, 'utf8')).toBe('example:flag')
	})

	it('throws when the plugin does not exist', async () => {
		const docs = new Docs({} as never, makeFnData({ input: exampleData }))
		await expect(docs.run('missing')).rejects.toThrow('Plugin "missing" not found')
	})

	it('throws when the plugin has no docs handler', async () => {
		const docs = new Docs({ broken: {} } as never, makeFnData({ input: exampleData }))
		await expect(docs.run('broken')).rejects.toThrow('Plugin "broken" does not support docs')
	})

	it('throws when the input flag is missing', async () => {
		const docs = new Docs({ md: markdownDocsPlugin } as never, makeFnData({}))
		await expect(docs.run('md')).rejects.toThrow('Input not found. Use the -i,--input flag')
	})

	it('wraps input reading errors and does not write output', async () => {
		const file = output()
		const docs = new Docs(
			{ md: markdownDocsPlugin } as never,
			makeFnData({
				input: join(dir, 'non-existent.json'),
				output: file,
			}),
		)

		await expect(docs.run('md')).rejects.toThrow(/Error reading input file/)
		await expect(access(file)).rejects.toThrow()
	})

	it('rejects text input that is not a file', async () => {
		const docs = new Docs({ md: markdownDocsPlugin } as never, makeFnData({ input: 'not a file' }))
		await expect(docs.run('md')).rejects.toThrow(/Invalid input: expected a Clippium data object/)
	})

	it('propagates plugin errors', async () => {
		const plugin = {
			docs: {
				fn: async () => {
					throw new Error('plugin error')
				},
			},
		}
		const docs = new Docs({ custom: plugin } as never, makeFnData({ input: join(dir, 'data.json') }))

		await expect(docs.run('custom')).rejects.toThrow('plugin error')
	})
})
