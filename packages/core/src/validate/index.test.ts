import { describe, expect, it } from 'vitest'

import { Finder } from '../_shared/finder'
import { Parser } from '../parser'
import { Validate, withValidation } from './index'

import type { ClippiumData } from '../_shared/data'
import type { Parsed } from '../parser'
import type { ValidateSettings } from './index'

const data = {
	name: 'cli',
	flags: {
		name: {
			type: 'string',
			desc: 'Name',
		},
		count: {
			type: 'number',
			desc: 'Count',
		},
		color: {
			type: 'boolean',
			desc: 'Color',
			alias: ['c'],
		},
		mode: {
			type: 'choices',
			desc: 'Mode',
			choices: ['fast', 'slow'],
		},
		tags: {
			type: 'array',
			desc: 'Tags',
		},
		config: {
			type: 'object',
			desc: 'Config object',
		},
	},
	positionals: {
		file: {
			type: 'string',
			desc: 'File',
		},
		level: {
			type: 'number',
			desc: 'Level',
		},
	},
	commands: {
		build: {
			desc: 'Build',
			flags: {
				minify: {
					type: 'boolean',
					desc: 'Minify',
				},
			},
			positionals: {
				output: {
					type: 'string',
					desc: 'Output',
				},
			},
		},
		parent: {
			desc: 'Parent',
			commands: { child: { desc: 'Child' } },
		},
	},
} satisfies ClippiumData

const emptyParsed = (): Parsed<ClippiumData> => ({
	commands: {},
	flags: {},
	positionals: {},
	raw: { _: [] },
})

const runValidated = (
	input: ClippiumData,
	argv: string[],
	settings?: ValidateSettings,
	parsedInput?: Parsed<ClippiumData>,
) => {
	const parsed =
		parsedInput ??
		new Parser({
			data: input,
			Finder,
		}).run(argv)

	return new Validate(
		{
			data: input,
			parsedData: parsed,
			Finder,
		},
		settings,
	).run()
}

const withFlags = (flags: ClippiumData['flags']): ClippiumData => ({
	name: 'cli',
	flags,
})

describe('Validate', () => {
	describe('flags', () => {
		it('validates a string flag', () => {
			const res = runValidated(data, ['--name=clippium'])
			expect(res.flags).toEqual({ name: 'clippium' })
		})

		it('converts boolean flags to true', () => {
			expect(runValidated(data, ['--color']).flags).toEqual({
				color: true,
				c: true,
			})
		})

		it('converts boolean strings', () => {
			expect(runValidated(data, ['--color=false']).flags.color).toBe(false)
			expect(runValidated(data, ['--color=1']).flags.color).toBe(true)
			expect(runValidated(data, ['--color=0']).flags.color).toBe(false)
		})

		it('rejects invalid booleans', () => {
			expect(() => runValidated(data, ['--color=yes'])).toThrow(/Invalid input for --color, -c flag/)
		})

		it('converts number flags', () => {
			expect(runValidated(data, ['--count=42']).flags.count).toBe(42)
			expect(runValidated(data, ['--count=4.5']).flags.count).toBe(4.5)
		})

		it('rejects invalid numbers', () => {
			expect(() => runValidated(data, ['--count=abc'])).toThrow(/Invalid input for --count flag/)
			expect(() => runValidated(data, ['--count=abc'])).toThrow(/Expected type -> number/)
		})

		it('converts object flags from JSON', () => {
			expect(runValidated(data, ['--config={"a":1}']).flags.config).toEqual({ a: 1 })
		})

		it('rejects invalid objects', () => {
			expect(() => runValidated(data, ['--config={bad}'])).toThrow(/Invalid input for --config flag/)
			expect(() => runValidated(data, ['--config=[]'])).toThrow(/Invalid input for --config flag/)
		})

		it('rejects non-string array and object values', () => {
			const parsed = emptyParsed()
			parsed.flags.tags = 12 as never
			expect(() => runValidated(data, [], undefined, parsed)).toThrow(/Invalid input for --tags flag/)
			const parsedObject = emptyParsed()
			parsedObject.flags.config = true
			expect(() => runValidated(data, [], undefined, parsedObject)).toThrow(/Invalid input for --config flag/)
		})

		it('accepts numeric choices', () => {
			const input = withFlags({
				level: {
					type: 'choices',
					desc: 'Level',
					choices: [1, 2],
				},
			})
			expect(runValidated(input, ['--level=2']).flags.level).toBe(2)
			expect(() => runValidated(input, ['--level=3'])).toThrow(/Invalid input for --level flag/)
		})

		it('does not mutate parsed flags when adding aliases', () => {
			const parsed = emptyParsed()
			parsed.flags.c = true
			runValidated(data, [], undefined, parsed)
			expect(parsed.flags).toEqual({ c: true })
		})

		it('converts array flags splitting by comma', () => {
			expect(runValidated(data, ['--tags=a,b,c']).flags.tags).toEqual(['a', 'b', 'c'])
		})

		it('respects quotes when splitting arrays', () => {
			expect(runValidated(data, ['--tags=a,"b,c"']).flags.tags).toEqual(['a', 'b,c'])
		})

		it('converts numeric and boolean-like array items', () => {
			expect(runValidated(data, ['--tags=1,2,true']).flags.tags).toEqual([1, 2, 'true'])
		})

		it('validates choices', () => {
			expect(runValidated(data, ['--mode=fast']).flags.mode).toBe('fast')
		})

		it('rejects invalid choices', () => {
			expect(() => runValidated(data, ['--mode=turbo'])).toThrow(/Invalid input for --mode flag/)
			expect(() => runValidated(data, ['--mode=turbo'])).toThrow(/Expected type -> choices \(fast, slow\)/)
		})

		it('rejects unknown flags', () => {
			expect(() => runValidated(data, ['--nope'])).toThrow(/The flag "--nope" does not exist/)
			expect(() => runValidated(data, ['--nope'])).toThrow(/Valid flags:/)
		})

		it('accepts aliases', () => {
			expect(runValidated(data, ['-c']).flags).toEqual({
				c: true,
				color: true,
			})
		})

		it('applies truthy defaults', () => {
			const res = runValidated(
				withFlags({
					str: {
						type: 'string',
						desc: 'String',
						default: 'value',
					},
				}),
				[],
			)
			expect(res.flags.str).toBe('value')
		})

		it('applies falsy defaults', () => {
			const res = runValidated(
				withFlags({
					zero: {
						type: 'number',
						desc: 'Zero',
						default: 0,
					},
					no: {
						type: 'boolean',
						desc: 'No',
						default: false,
					},
					empty: {
						type: 'string',
						desc: 'Empty',
						default: '',
					},
				}),
				[],
			)
			expect(res.flags).toEqual({
				zero: 0,
				no: false,
				empty: '',
			})
		})

		it('requires flags when required and no default is defined', () => {
			const input = withFlags({
				required: {
					type: 'string',
					desc: 'Required',
					required: true,
				},
			})
			expect(() => runValidated(input, [])).toThrow('The flag "--required" is required and must be: string')
		})

		it('does not throw when a required flag has a default', () => {
			const input = withFlags({
				required: {
					type: 'string',
					desc: 'Required',
					required: true,
					default: 'ok',
				},
			})
			expect(runValidated(input, []).flags.required).toBe('ok')
		})

		it('applies custom transforms', () => {
			const input = withValidation({
				name: 'cli',
				flags: {
					double: {
						type: 'number',
						desc: 'Double',
						transform: value => Number(value) * 2,
					},
				},
			})
			expect(runValidated(input, ['--double=4']).flags.double).toBe(8)
		})

		it('supports custom error strings', () => {
			const input = withFlags({
				required: {
					type: 'string',
					desc: 'Required',
					required: true,
				},
			})
			expect(() => runValidated(input, [], { strings: { flagRequired: () => 'CUSTOM' } })).toThrow('CUSTOM')
		})
	})

	describe('positionals', () => {
		it('validates a string positional', () => {
			const parsed = emptyParsed()
			parsed.positionals.file = 'src.ts'
			expect(runValidated(data, [], undefined, parsed).positionals).toEqual({ file: 'src.ts' })
		})

		it('converts number positionals', () => {
			const parsed = emptyParsed()
			parsed.positionals.level = '3'
			expect(runValidated(data, [], undefined, parsed).positionals.level).toBe(3)
		})

		it('rejects invalid number positionals', () => {
			const parsed = emptyParsed()
			parsed.positionals.level = 'high'
			expect(() => runValidated(data, [], undefined, parsed)).toThrow(/Invalid input for <level> positional/)
		})

		it('requires positionals when required and no default is defined', () => {
			const input = {
				name: 'cli',
				positionals: {
					file: {
						type: 'string',
						desc: 'File',
						required: true,
					},
				},
			} satisfies ClippiumData
			expect(() => runValidated(input, [])).toThrow('The positional <file> is required and must be: string')
		})

		it('applies positional defaults, including falsy values', () => {
			const input = {
				name: 'cli',
				positionals: {
					level: {
						type: 'number',
						desc: 'Level',
						default: 0,
					},
				},
			} satisfies ClippiumData
			expect(runValidated(input, []).positionals.level).toBe(0)
		})

		it('does not assign root positionals from argv (known limitation)', () => {
			const input = {
				name: 'cli',
				positionals: {
					file: {
						type: 'string',
						desc: 'File',
					},
				},
			} satisfies ClippiumData
			expect(runValidated(input, ['src.ts']).positionals).not.toHaveProperty('file')
		})
	})

	describe('commands', () => {
		it('rejects unknown commands', () => {
			expect(() => runValidated(data, ['nope'])).toThrow(/The "nope" command does not exist/)
			expect(() => runValidated(data, ['nope'])).toThrow(/Valid commands: build, parent/)
		})

		it('accepts known commands', () => {
			expect(runValidated(data, ['build']).commands).toEqual({ build: true })
		})

		it('accepts known nested commands', () => {
			expect(() => runValidated(data, ['parent', 'child'])).not.toThrow()
		})

		it('rejects unknown nested commands', () => {
			expect(() => runValidated(data, ['parent', 'nope'])).toThrow(
				/The "nope" command does not exist for: parent/,
			)
		})

		it('merges command flags', () => {
			expect(runValidated(data, ['build', '--minify']).flags).toEqual({ minify: true })
		})

		it('rejects unknown flags of a command', () => {
			expect(() => runValidated(data, ['build', '--nope'])).toThrow(/does not exist/)
		})
	})

	describe('result', () => {
		it('returns the expected shape', () => {
			const res = runValidated(data, [])
			expect(res).toEqual({
				commands: {},
				flags: {},
				positionals: {},
			})
			expect(res).not.toHaveProperty('raw')
		})
	})

	it('withValidation returns the same data', () => {
		expect(withValidation(data)).toBe(data)
	})
})
