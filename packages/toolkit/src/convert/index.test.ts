import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { Converter } from './index'

import type { Plugins } from '../plugin'

let dir: string

const makeData = (flags: Record<string, unknown>) =>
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

const plugins = {
	k: {
		convert: {
			toData: {
				fn: async ({ input }) => ({
					name: 'converted',
					flags: {
						[input]: {
							type: 'string',
							desc: 'Input',
						},
					},
				}),
			},
			fromData: { fn: async ({ input }) => `export type Config = ${JSON.stringify(input)}` },
		},
	},
	broken: {},
} as unknown as Plugins

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-toolkit-convert-'))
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

describe('Converter', () => {
	it('prints the converted data when there is no output', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const converter = new Converter(plugins, makeData({ input: 'src.ts' }))

		await converter.toData('k')

		expect(log).toHaveBeenCalledWith(expect.stringContaining('"name":"converted"'))
	})

	it('writes the converted data using the output extension', async () => {
		const file = join(dir, 'data.json')
		const converter = new Converter(
			plugins,
			makeData({
				input: 'src.ts',
				output: file,
			}),
		)

		await converter.toData('k')

		expect(JSON.parse(await readFile(file, 'utf8'))).toEqual({
			name: 'converted',
			flags: {
				'src.ts': {
					type: 'string',
					desc: 'Input',
				},
			},
		})
	})

	it('writes the schema when using toDataSchema', async () => {
		const file = join(dir, 'schema.json')
		const converter = new Converter(
			plugins,
			makeData({
				input: 'src.ts',
				output: file,
			}),
		)

		await converter.toDataSchema('k')

		const schema = JSON.parse(await readFile(file, 'utf8'))
		expect(schema.type).toBe('object')
	})

	it('requires the input flag', async () => {
		const converter = new Converter(plugins, makeData({}))
		await expect(converter.toData('k')).rejects.toThrow('Input not found. Use the -i,--input flag')
	})

	it('throws for unknown or incompatible plugins', async () => {
		const converter = new Converter(plugins, makeData({ input: 'src.ts' }))
		await expect(converter.toData('nope')).rejects.toThrow('Plugin "nope" not found')
		await expect(converter.toData('broken')).rejects.toThrow('Plugin "broken" does not support toData conversion')
	})

	it('converts data from a file', async () => {
		const input = join(dir, 'input.json')
		const file = join(dir, 'config.ts')
		await writeFile(input, JSON.stringify({ name: 'my-cli' }))

		const converter = new Converter(
			plugins,
			makeData({
				input,
				output: file,
			}),
		)

		await converter.fromData('k')

		expect(await readFile(file, 'utf8')).toContain('"name":"my-cli"')
	})

	it('rejects invalid input data', async () => {
		const input = join(dir, 'input.txt')
		await writeFile(input, 'not a data object')

		const converter = new Converter(plugins, makeData({ input }))
		await expect(converter.fromData('k')).rejects.toThrow(/expected a Clippium data object/)
	})
})
