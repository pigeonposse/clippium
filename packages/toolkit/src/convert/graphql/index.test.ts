import { describe, expect, it } from 'vitest'

import { GraphQL, graphqlPlugin } from '.'

import type { ClippiumData } from 'clippium'

const data = {
	name: 'cli',
	desc: 'CLI schema',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose output',
		},
		hidden: {
			type: 'boolean',
			desc: 'Hidden',
			hidden: true,
		},
	},
	commands: {
		build: {
			desc: 'Build project',
			flags: {
				target: {
					type: 'choices',
					desc: 'Build target',
					choices: ['dev', 'prod'],
					default: 'dev',
					required: true,
				},
				minify: {
					type: 'boolean',
					desc: 'Minify output',
					deprecated: 'use --target',
				},
			},
			positionals: {
				entry: {
					type: 'string',
					desc: 'Entry file',
					required: true,
				},
			},
		},
		servers: {
			desc: 'Manage servers',
			commands: {
				start: {
					desc: 'Start a server',
					flags: {
						port: {
							type: 'number',
							desc: 'Port',
							default: 3000,
						},
					},
				},
			},
		},
	},
} satisfies ClippiumData

describe('GraphQL', () => {
	it('generates a GraphQL SDL schema', async () => {
		const sdl = await new GraphQL().convertFromData(data)
		expect(sdl).toContain('scalar JSON')
		expect(sdl).toContain('type Query {')
		expect(sdl).toContain('build(')
		expect(sdl).toContain('"""Build project"""')
		expect(sdl).toContain('target: BuildTargetEnum!')
		expect(sdl).toContain('minify: Boolean @deprecated(reason: "use --target")')
		expect(sdl).toContain('entry: String!')
		expect(sdl).toContain('servers_start(')
		expect(sdl).toContain('port: Float = 3000')
		expect(sdl).toContain('enum BuildTargetEnum {')
		expect(sdl).toContain('DEV')
		expect(sdl).toContain('PROD')
		expect(sdl).not.toContain('hidden')
	})

	it('handles an empty CLI with a fallback field', async () => {
		const sdl = await new GraphQL().convertFromData({ name: 'empty' })
		expect(sdl).toContain('type Query {')
		expect(sdl).toContain('cli: JSON')
	})

	it('deduplicates command field names', async () => {
		const sdl = await new GraphQL().convertFromData({
			name: 'dup',
			commands: {
				'a-b': { desc: 'First' },
				a_b: { desc: 'Second' },
			},
		})
		expect(sdl).toContain('a_b: JSON')
		expect(sdl).toContain('a_b_2: JSON')
	})

	it('converts through the plugin', async () => {
		const fn = graphqlPlugin.convert?.fromData?.fn
		expect(fn).toBeTypeOf('function')
		const sdl = await fn!({ input: data } as Parameters<NonNullable<typeof fn>>[0])
		expect(sdl).toContain('type Query {')
	})
})
