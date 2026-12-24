import { describe, expect, it } from 'vitest'

import { Parser } from './index'
import { Finder } from '../_shared/finder'

import type { ClippiumData } from '../_shared/data'

const data = {
	name: 'test-cli',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose output',
			alias: ['v'],
		},
		color: {
			type: 'boolean',
			desc: 'Color output',
		},
	},
	commands: {
		build: {
			desc: 'Build the project',
			flags: {
				minify: {
					type: 'boolean',
					desc: 'Minify output',
					alias: ['m'],
				},
				out: {
					type: 'string',
					desc: 'Output directory',
					alias: ['o'],
				},
			},
			positionals: {
				input: {
					type: 'string',
					desc: 'Input file',
				},
				output: {
					type: 'string',
					desc: 'Output file',
				},
			},
		},
		nested: {
			desc: 'Nested command',
			commands: {
				child: {
					desc: 'Child command',
					positionals: {
						value: {
							type: 'string',
							desc: 'A value',
						},
					},
				},
			},
		},
	},
} satisfies ClippiumData

const parser = new Parser({
	data,
	Finder,
})

describe('Parser', () => {
	it('parses empty argv', () => {
		expect(parser.run([])).toEqual({
			commands: {},
			positionals: {},
			flags: {},
			raw: { _: [] },
		})
	})

	it('marks commands and assigns positionals', () => {
		expect(parser.run(['build', 'src.ts', 'dist.js'])).toEqual({
			commands: {
				build: true,
				'src.ts': true,
				'dist.js': true,
			},
			positionals: {
				input: 'src.ts',
				output: 'dist.js',
			},
			flags: {},
			raw: {
				_: ['build', 'src.ts', 'dist.js'],
			},
		})
	})

	it('assigns only the positionals that are present', () => {
		expect(parser.run(['build', 'src.ts']).positionals).toEqual({ input: 'src.ts' })
	})

	it('finds nested commands and their positionals', () => {
		expect(parser.run(['nested', 'child', 'value'])).toEqual({
			commands: {
				nested: true,
				child: true,
				value: true,
			},
			positionals: { value: 'value' },
			flags: {},
			raw: {
				_: ['nested', 'child', 'value'],
			},
		})
	})

	it('marks unknown commands as present (flexible mode)', () => {
		expect(parser.run(['unknown'])).toEqual({
			commands: { unknown: true },
			positionals: {},
			flags: {},
			raw: { _: ['unknown'] },
		})
	})

	it('adds the canonical flag name when an alias is used', () => {
		expect(parser.run(['--verbose']).flags).toEqual({
			verbose: true,
			v: true,
		})
	})

	it('adds the alias when a canonical flag name is used', () => {
		expect(parser.run(['-v']).flags).toEqual({
			v: true,
			verbose: true,
		})
	})

	it('parses flags of a subcommand', () => {
		expect(parser.run(['build', '--minify'])).toEqual({
			commands: { build: true },
			positionals: {},
			flags: {
				minify: true,
				m: true,
			},
			raw: {
				_: ['build'],
				minify: true,
			},
		})
	})

	it('resolves short aliases with values', () => {
		expect(parser.run(['build', '-o', 'dist']).flags).toEqual({
			o: 'dist',
			out: 'dist',
		})
	})

	it('keeps unknown flags as they were parsed', () => {
		expect(parser.run(['--unknown']).flags).toEqual({ unknown: true })
	})

	it('accepts a string as argv', () => {
		expect(parser.run('build --minify')).toEqual({
			commands: { build: true },
			positionals: {},
			flags: {
				minify: true,
				m: true,
			},
			raw: {
				_: ['build'],
				minify: true,
			},
		})
	})
})
