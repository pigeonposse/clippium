import { describe, expect, it } from 'vitest'

import { JSONSchemaGneneric, JSONSchemaGeneric, schemaPlugin } from '.'

import type { ClippiumData } from 'clippium'

const schema = {
	$schema: 'http://json-schema.org/draft-07/schema#',
	title: 'My Config',
	description: 'Schema description',
	type: 'object',
	required: ['name'],
	properties: {
		name: {
			type: 'string',
			description: 'Name',
		},
		count: {
			type: 'number',
			description: 'Count',
			default: 2,
		},
		enabled: {
			type: 'boolean',
			default: false,
		},
		mode: {
			type: 'string',
			description: 'Mode',
			enum: ['a', 'b'],
		},
		tags: { type: 'array' },
		extra: { type: 'object' },
		untyped: { description: 'Untyped' },
		nested: {
			type: 'object',
			description: 'Nested',
			properties: {
				foo: {
					type: 'string',
					description: 'Foo',
				},
			},
		},
	},
}

const toInput = (value: unknown) => JSON.stringify(value)

const clippiumData = {
	name: 'my-cli',
	desc: 'My CLI',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose',
		},
		name: {
			type: 'string',
			desc: 'Name',
		},
	},
} satisfies ClippiumData

describe('JSONSchemaGneneric', () => {
	describe('convertToData', () => {
		it('converts the schema title and description', async () => {
			const data = await new JSONSchemaGneneric().convertToData(toInput(schema))
			expect(data.name).toBe('My-Config')
			expect(data.desc).toBe('Schema description')
		})

		it('converts properties to flags', async () => {
			const data = await new JSONSchemaGneneric().convertToData(toInput(schema))

			expect(data.flags).toEqual({
				name: {
					desc: 'Name',
					required: true,
					type: 'string',
				},
				count: {
					desc: 'Count',
					required: false,
					type: 'number',
					default: 2,
				},
				enabled: {
					desc: 'enabled flag',
					required: false,
					type: 'boolean',
					default: false,
				},
				mode: {
					desc: 'Mode',
					required: false,
					type: 'choices',
					choices: ['a', 'b'],
				},
				tags: {
					desc: 'tags flag',
					required: false,
					type: 'array',
				},
				extra: {
					desc: 'extra flag',
					required: false,
					type: 'object',
				},
				untyped: {
					desc: 'Untyped',
					required: false,
					type: 'string',
				},
			})
		})

		it('does not create a flag for $schema', async () => {
			const data = await new JSONSchemaGneneric().convertToData(toInput(schema))
			expect(data.flags).not.toHaveProperty('$schema')
		})

		it('converts object properties with children into commands', async () => {
			const data = await new JSONSchemaGneneric().convertToData(toInput(schema))

			expect(data.flags).not.toHaveProperty('nested')
			expect(data.commands?.nested).toEqual({
				desc: 'Nested',
				flags: {
					foo: {
						desc: 'Foo',
						required: false,
						type: 'string',
					},
				},
				commands: {},
			})
		})

		it('dereferences $ref properties', async () => {
			const data = await new JSONSchemaGneneric().convertToData(
				toInput({
					title: 'Ref schema',
					type: 'object',
					definitions: {
						foo: {
							type: 'string',
							description: 'Foo',
						},
					},
					properties: { foo: { $ref: '#/definitions/foo' } },
				}),
			)

			expect(data.flags?.foo).toEqual({
				desc: 'Foo',
				required: false,
				type: 'string',
			})
		})

		it('handles schemas without properties', async () => {
			const data = await new JSONSchemaGneneric().convertToData(toInput({ title: 'Empty', type: 'object' }))
			expect(data.name).toBe('Empty')
			expect(data.flags).toEqual({})
		})

		it('keeps the deprecated class alias', () => {
			expect(JSONSchemaGneneric).toBe(JSONSchemaGeneric)
		})

		it('wraps parsing errors', async () => {
			await expect(new JSONSchemaGneneric().convertToData('not { valid')).rejects.toThrow(
				/Error parsing JSON Schema/,
			)
		})

		it('wraps reference errors', async () => {
			await expect(new JSONSchemaGneneric().convertToData(toInput({ $ref: '#/non-existent' }))).rejects.toThrow(
				/Error parsing JSON Schema/,
			)
		})
	})

	describe('convertFromData', () => {
		it('generates a JSON schema by default', async () => {
			const res = await new JSONSchemaGneneric().convertFromData(clippiumData)
			const parsed = JSON.parse(res)

			expect(parsed.properties.name.type).toBe('string')
			expect(parsed.properties.flags.type).toBe('object')
			expect(parsed.properties.flags.properties.verbose.type).toBe('object')
		})

		it('uses the output extension to serialize', async () => {
			const res = await new JSONSchemaGneneric().convertFromData(clippiumData, { output: 'schema.yaml' })
			expect(res).toContain('verbose:')
		})

		it('throws for invalid clippium data', async () => {
			await expect(
				new JSONSchemaGneneric().convertFromData({
					name: 'my-cli',
					flags: { invalid: { desc: 'Missing type' } },
				} as unknown as ClippiumData),
			).rejects.toThrow(/Error validating clippiumData/)
		})
	})

	describe('plugins', () => {
		it('converts to data through the plugin', async () => {
			const fn = schemaPlugin.convert?.toData?.fn
			expect(fn).toBeTypeOf('function')

			const data = await fn!({ input: toInput(schema) } as Parameters<NonNullable<typeof fn>>[0])
			expect(data.name).toBe('My-Config')
		})

		it('converts from data through the plugin', async () => {
			const fn = schemaPlugin.convert?.fromData?.fn
			expect(fn).toBeTypeOf('function')
			expect(schemaPlugin.convert?.fromData?.flags?.type).toMatchObject({
				type: 'choices',
				default: 'json',
			})

			const res = await fn!({
				input: clippiumData,
				flags: { type: 'json' },
			} as unknown as Parameters<NonNullable<typeof fn>>[0])

			expect(JSON.parse(res).properties.name.type).toBe('string')
		})
	})
})
