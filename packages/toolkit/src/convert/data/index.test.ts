import { describe, expect, it } from 'vitest'

import { data2schema, schemaType, validateData } from '.'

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

describe('validateData', () => {
	it('returns valid data', () => {
		expect(validateData(data)).toBe(data)
	})

	it('throws for invalid data', () => {
		expect(() =>
			validateData({
				name: 'my-cli',
				flags: { invalid: { desc: 'Missing type' } },
			} as unknown as ClippiumData),
		).toThrow(/Error validating clippiumData/)
	})
})

describe('data2schema', () => {
	it('generates a generic schema by default', () => {
		const schema = data2schema(data)
		expect(schema).toHaveProperty('name')
		expect(schema).toHaveProperty('flags')
	})

	it('accepts an explicit schema type', () => {
		const schema = data2schema(data, schemaType.json)
		expect(schema.type).toBe('object')
	})

	it('throws for invalid data', () => {
		expect(() =>
			data2schema({
				name: 'my-cli',
				flags: { invalid: { desc: 'Missing type' } },
			} as unknown as ClippiumData),
		).toThrow(/Error validating clippiumData/)
	})
})
