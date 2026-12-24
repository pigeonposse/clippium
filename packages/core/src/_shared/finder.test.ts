import { describe, expect, it } from 'vitest'

import { Finder } from './finder'

import type { ClippiumData } from './data'

const data = {
	name: 'test-cli',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose output',
			alias: ['v'],
		},
	},
	positionals: {
		file: {
			type: 'string',
			desc: 'Input file',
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
			},
			positionals: {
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
					flags: {
						deep: {
							type: 'boolean',
							desc: 'Deep flag',
							alias: ['d'],
						},
					},
				},
			},
		},
	},
} satisfies ClippiumData

const finder = new Finder(data)

describe('Finder', () => {
	describe('flags', () => {
		it('finds a flag by key', () => {
			expect(finder.flag({ key: 'verbose' })).toEqual({
				key: 'verbose',
				value: data.flags.verbose,
			})
		})

		it('finds a flag by alias', () => {
			expect(finder.flag({ key: 'v' })).toEqual({
				key: 'verbose',
				value: data.flags.verbose,
			})
		})

		it('finds a flag inside a subcommand', () => {
			expect(finder.flag({ key: 'minify' })).toEqual({
				key: 'minify',
				value: data.commands.build.flags.minify,
			})
		})

		it('finds a nested flag by alias', () => {
			expect(finder.flag({ key: 'd' })).toEqual({
				key: 'deep',
				value: data.commands.nested.commands.child.flags.deep,
			})
		})

		it('prefers root flags over subcommand flags', () => {
			const shadowed: ClippiumData = {
				...data,
				commands: {
					...data.commands,
					build: {
						...data.commands.build,
						flags: {
							...data.commands.build.flags,
							verbose: {
								type: 'boolean',
								desc: 'Shadowed verbose',
							},
						},
					},
				},
			}
			expect(new Finder(shadowed).flag({ key: 'verbose' })?.value.desc).toBe('Verbose output')
		})

		it('returns undefined for unknown flags', () => {
			expect(finder.flag({ key: 'nope' })).toBeUndefined()
		})

		it('returns undefined when no key is provided', () => {
			expect(finder.flag({})).toBeUndefined()
		})

		it('returns undefined when there are no flags', () => {
			expect(new Finder({ name: 'empty' }).flag({ key: 'verbose' })).toBeUndefined()
		})
	})

	describe('commands', () => {
		it('finds a root command', () => {
			expect(finder.command({ key: 'build' })).toEqual({
				key: 'build',
				value: data.commands.build,
			})
		})

		it('finds a nested command and reports its parents', () => {
			expect(finder.command({ key: 'child' })).toEqual({
				key: 'child',
				value: data.commands.nested.commands.child,
				parents: ['nested'],
			})
		})

		it('finds a command from an argv sequence', () => {
			expect(finder.command({ key: ['nested', 'child'] })).toEqual({
				key: 'child',
				value: data.commands.nested.commands.child,
				parents: ['nested'],
			})
		})

		it('returns the root command from a single argv entry', () => {
			const found = finder.command({ key: ['nested'] })
			expect(found?.key).toBe('nested')
			expect(found?.parents).toEqual([])
		})

		it('returns undefined for an unknown argv sequence', () => {
			expect(finder.command({ key: ['nested', 'nope'] })).toBeUndefined()
		})

		it('prefers sibling commands over deeper commands with the same key', () => {
			const shadowed: ClippiumData = {
				commands: {
					nested: {
						desc: 'Nested',
						commands: {
							build: { desc: 'Deep build' },
						},
					},
					build: { desc: 'Root build' },
				},
			}
			expect(new Finder(shadowed).command({ key: 'build' })?.value.desc).toBe('Root build')
		})

		it('returns undefined for unknown commands', () => {
			expect(finder.command({ key: 'nope' })).toBeUndefined()
		})

		it('returns undefined when no key is provided', () => {
			expect(finder.command({})).toBeUndefined()
		})

		it('returns undefined when there are no commands', () => {
			expect(new Finder({ name: 'empty' }).command({ key: 'build' })).toBeUndefined()
		})
	})

	describe('nearCommand', () => {
		it('returns the closest valid command', () => {
			expect(finder.nearCommand({ keys: ['nested', 'nope'] })).toEqual({
				key: 'nested',
				value: data.commands.nested,
				parents: [],
			})
		})

		it('returns the first valid command when the next one has no children', () => {
			expect(finder.nearCommand({ keys: ['build', 'anything'] })?.key).toBe('build')
		})

		it('returns undefined when the first key is unknown', () => {
			expect(finder.nearCommand({ keys: ['nope'] })).toBeUndefined()
		})

		it('returns the root data for an empty key list (known limitation)', () => {
			const found = finder.nearCommand({ keys: [] })
			expect(found?.key).toBeUndefined()
			expect(found?.value).toBe(data)
		})
	})

	describe('positionals', () => {
		it('finds a root positional', () => {
			expect(finder.positional({ key: 'file' })).toEqual({
				key: 'file',
				value: data.positionals.file,
			})
		})

		it('finds a positional inside a subcommand', () => {
			expect(finder.positional({ key: 'output' })).toEqual({
				key: 'output',
				value: data.commands.build.positionals.output,
				parents: ['build'],
			})
		})

		it('returns undefined for unknown positionals', () => {
			expect(finder.positional({ key: 'nope' })).toBeUndefined()
		})

		it('returns undefined when no key is provided', () => {
			expect(finder.positional({})).toBeUndefined()
		})
	})
})
