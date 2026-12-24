import { describe, expect, it } from 'vitest'

import { mergeParsedArgv, parse } from './parse'

import type { ConfigFileData } from './types'

const makeData = ({
	flags = {},
	parsedArgv = { _: [] },
}: {
	flags?: Record<string, unknown>
	parsedArgv?: { _: string[] }
} = {}) =>
	({
		flags,
		positionals: {},
		commands: {},
		utils: { parsedArgv },
	}) as unknown as Parameters<typeof parse>[0]

describe('mergeParsedArgv', () => {
	it('merges flat objects', () => {
		expect(mergeParsedArgv({ flags: { a: 1 } } as never, { flags: { b: 2 } } as never)).toEqual({
			flags: {
				a: 1,
				b: 2,
			},
		})
	})

	it('replaces nested objects instead of deep merging them (known limitation)', () => {
		expect(
			mergeParsedArgv(
				{
					flags: {
						nested: {
							a: 1,
							b: 2,
						},
					},
				} as never,
				{ flags: { nested: { b: 3 } } } as never,
			),
		).toEqual({ flags: { nested: { b: 3 } } })
	})

	it('replaces arrays and primitives', () => {
		expect(
			mergeParsedArgv(
				{
					flags: {
						list: [1, 2],
						text: 'a',
					},
				} as never,
				{
					flags: {
						list: [3],
						text: 'b',
					},
				} as never,
			),
		).toEqual({
			flags: {
				list: [3],
				text: 'b',
			},
		})
	})

	it('returns an empty object for no arguments', () => {
		expect(mergeParsedArgv()).toEqual({})
	})
})

describe('parse', () => {
	it('adds config flags that are not present in the parsed data', () => {
		const res = parse(makeData({ flags: { verbose: true } }), {
			flags: {
				color: true,
				mode: 'fast',
			},
		})
		expect(res.flags).toEqual({
			color: true,
			mode: 'fast',
		})
	})

	it('does not override flags already parsed from argv', () => {
		const res = parse(makeData({ flags: { verbose: true } }), { flags: { verbose: false } })
		expect(res.flags).toEqual({})
	})

	it('adds config positionals', () => {
		const res = parse(makeData(), { positionals: { file: 'src.ts' } })
		expect(res.positionals).toEqual({ file: 'src.ts' })
	})

	it('allows positionals named like top level data keys', () => {
		const res = parse(makeData(), { positionals: { flags: 'value' } })
		expect(res.positionals).toEqual({ flags: 'value' })
	})

	it('does not override parsed positionals', () => {
		const data = {
			flags: {},
			positionals: { file: 'argv.ts' },
			commands: {},
			utils: { parsedArgv: { _: [] } },
		} as unknown as Parameters<typeof parse>[0]
		const res = parse(data, { positionals: { file: 'config.ts', out: 'dist' } })
		expect(res.positionals).toEqual({ out: 'dist' })
	})

	it('ignores commands when there are no positionals in argv', () => {
		const res = parse(makeData(), { commands: { build: { flags: { minify: true } } } })
		expect(res).toEqual({})
	})

	it('merges the config of the invoked command', () => {
		const res = parse(makeData({ parsedArgv: { _: ['build'] } }), {
			flags: { verbose: true },
			commands: {
				build: { flags: { minify: true } },
				other: { flags: { other: true } },
			},
		})
		expect(res.flags).toEqual({
			verbose: true,
			minify: true,
		})
	})

	it('merges nested command configs', () => {
		const res = parse(makeData({ parsedArgv: { _: ['build', 'watch'] } }), {
			commands: { build: { commands: { watch: { flags: { interval: 100 } } } } },
		})
		expect(res.flags).toEqual({ interval: 100 })
	})

	it('ignores unknown commands', () => {
		const res = parse(makeData({ parsedArgv: { _: ['nope'] } }), {
			commands: { build: { flags: { minify: true } } },
		})
		expect(res).toEqual({})
	})

	it('accepts ConfigFileData values', () => {
		const config: ConfigFileData = { flags: { verbose: true } }
		expect(parse(makeData(), config).flags).toEqual({ verbose: true })
	})
})
