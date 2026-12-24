import { describe, expect, it } from 'vitest'

import { getJSONSchema } from './schema'

import type { ClippiumData } from 'clippium'

const data = {
	name: 'my-cli',
	desc: 'My CLI',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose',
			required: true,
		},
		mode: {
			type: 'choices',
			desc: 'Mode',
			choices: ['fast', 'slow'],
			default: 'fast',
		},
		count: {
			type: 'number',
			desc: 'Count',
			default: 0,
		},
	},
	positionals: {
		file: {
			type: 'string',
			desc: 'File',
			required: true,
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
		},
	},
} satisfies ClippiumData

describe('getJSONSchema', () => {
	it('sets the title and description', () => {
		const schema = getJSONSchema(data)
		expect(schema.title).toBe('my-cli')
		expect(schema.description).toBe('My CLI')
	})

	it('generates the flags section', () => {
		const schema = getJSONSchema(data)
		const flags = schema.properties?.flags as Record<string, unknown>
		expect(flags.type).toBe('object')
		expect(flags.additionalProperties).toBe(false)
		expect(flags.required).toEqual(['verbose'])
		expect(flags.title).toBe('Flags for: my-cli ')

		const properties = flags.properties as Record<string, Record<string, unknown>>
		expect(properties.verbose).toEqual({
			type: 'boolean',
			description: 'Verbose',
		})
		expect(properties.mode).toEqual({
			type: 'string',
			enum: ['fast', 'slow'],
			description: 'Mode',
			default: 'fast',
		})
	})

	it('includes falsy defaults', () => {
		const schema = getJSONSchema(data)
		const flags = schema.properties?.flags as Record<string, unknown>
		const properties = flags.properties as Record<string, Record<string, unknown>>
		expect(properties.count).toMatchObject({
			type: 'number',
			default: 0,
		})
	})

	it('uses numeric schema types for numeric choices', () => {
		const schema = getJSONSchema({
			flags: {
				level: {
					type: 'choices',
					desc: 'Level',
					choices: [1, 2, 3],
				},
			},
		})
		const flags = schema.properties?.flags as Record<string, unknown>
		const properties = flags.properties as Record<string, Record<string, unknown>>
		expect(properties.level).toMatchObject({
			type: 'number',
			enum: [1, 2, 3],
		})
	})

	it('generates the positionals section', () => {
		const schema = getJSONSchema(data)
		const positionals = schema.properties?.positionals as Record<string, unknown>
		expect(positionals.required).toEqual(['file'])
		expect(positionals.title).toBe('Positionals for: my-cli ')
	})

	it('generates nested command schemas', () => {
		const schema = getJSONSchema(data)
		const commands = schema.properties?.commands as Record<string, unknown>
		const command = commands.properties as Record<string, Record<string, unknown>>
		expect(Object.keys(command)).toEqual(['build'])
		expect(command.build.title).toBe('my-cli build')

		const buildFlags = (command.build.properties as Record<string, Record<string, unknown>>).flags
		expect(buildFlags.title).toBe('Flags for: my-cli build ')
	})

	it('handles data without name or sections', () => {
		expect(getJSONSchema({})).toEqual({
			type: 'object',
			properties: {},
			additionalProperties: false,
		})
	})
})
