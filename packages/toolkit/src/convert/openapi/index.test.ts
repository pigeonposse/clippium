import { describe, expect, it } from 'vitest'

import { OpenAPI, openapi, openapiPlugin } from '.'

const document = {
	openapi: '3.0.0',
	info: {
		title: 'Pets API',
		version: '1.2.3',
		description: 'API description',
	},
	paths: {
		'/pets': {
			get: {
				summary: 'List pets',
				parameters: [
					{
						name: 'limit',
						in: 'query',
						description: 'Max results',
						required: false,
						schema: { type: 'integer' },
					},
					{
						name: 'status',
						in: 'query',
						schema: { type: 'string' },
					},
				],
				responses: { 200: { description: 'OK' } },
			},
			post: {
				parameters: [
					{
						name: 'body',
						in: 'query',
						required: true,
						schema: { type: 'object' },
					},
				],
				responses: { 201: { description: 'Created' } },
			},
		},
		'/pets/{petId}': {
			get: {
				parameters: [
					{
						name: 'petId',
						in: 'path',
						description: 'Pet id',
						required: true,
						schema: { type: 'string' },
					},
				],
				responses: { 200: { description: 'OK' } },
			},
		},
	},
}

const toInput = (value: unknown) => JSON.stringify(value)

describe('OpenAPI', () => {
	describe('validate', () => {
		it('returns the document when it is valid', async () => {
			const instance = new OpenAPI()
			expect(await instance.validate(document)).toBe(document)
		})

		it('throws when the document is not valid', async () => {
			const instance = new OpenAPI()
			await expect(instance.validate({ openapi: '3.0.0' })).rejects.toThrow()
		})
	})

	describe('convertToData', () => {
		it('converts the API info', async () => {
			const data = await new OpenAPI().convertToData(toInput(document))
			expect(data.desc).toBe('API description')
			expect(data.version).toBe('1.2.3')
		})

		it('creates one command per path', async () => {
			const data = await new OpenAPI().convertToData(toInput(document))
			expect(Object.keys(data.commands ?? {})).toEqual(['pets', 'pets-petId'])
			expect(data.commands?.pets.desc).toBe('Path: /pets')
			expect(data.commands?.['pets-petId'].desc).toBe('Path: /pets/{petId}')
		})

		it('creates one command per method', async () => {
			const data = await new OpenAPI().convertToData(toInput(document))
			const commands = data.commands?.pets.commands ?? {}
			expect(Object.keys(commands)).toEqual(['get', 'post'])
			expect(commands.get.desc).toBe('Method: get')
			expect(commands.post.desc).toBe('Method: post')
		})

		it('converts parameters to flags', async () => {
			const data = await new OpenAPI().convertToData(toInput(document))
			const flags = data.commands?.pets.commands?.get.flags ?? {}

			expect(flags).toEqual({
				limit: {
					desc: 'Max results',
					required: false,
					type: 'number',
				},
				status: {
					desc: '',
					required: false,
					type: 'string',
				},
			})
		})

		it('keeps the required flag of parameters', async () => {
			const data = await new OpenAPI().convertToData(toInput(document))
			const flags = data.commands?.['pets-petId'].commands?.get.flags ?? {}
			expect(flags.petId).toEqual({
				desc: 'Pet id',
				required: true,
				type: 'string',
			})
		})

		it('ignores path level metadata', async () => {
			const data = await new OpenAPI().convertToData(
				toInput({
					...document,
					paths: {
						'/meta': {
							summary: 'Path summary',
							description: 'Path description',
							parameters: [
								{
									name: 'shared',
									in: 'query',
									schema: { type: 'string' },
								},
							],
							servers: [{ url: 'https://example.com' }],
							get: { responses: { 200: { description: 'OK' } } },
						},
					},
				}),
			)

			expect(Object.keys(data.commands ?? {})).toEqual(['meta'])
			expect(Object.keys(data.commands?.meta.commands ?? {})).toEqual(['get'])
			expect(data.commands?.meta.commands?.get.flags).toBeUndefined()
		})

		it('sanitizes path names', async () => {
			const data = await new OpenAPI().convertToData(
				toInput({
					...document,
					paths: {
						'/': { get: { responses: { 200: { description: 'OK' } } } },
						'/a b/{c}:d?e': {
							get: {
								parameters: [
									{
										name: 'c',
										in: 'path',
										required: true,
										schema: { type: 'string' },
									},
								],
								responses: { 200: { description: 'OK' } },
							},
						},
						'//multiple//slashes': { get: { responses: { 200: { description: 'OK' } } } },
					},
				}),
			)

			expect(Object.keys(data.commands ?? {})).toEqual(['', 'a-b-c-de', 'multiple--slashes'])
		})

		it('converts enum parameters and request bodies', async () => {
			const data = await new OpenAPI().convertToData(
				toInput({
					openapi: '3.0.0',
					info: { title: 'Test', version: '1.0.0' },
					paths: {
						'/items': {
							post: {
								parameters: [
									{
										name: 'kind',
										in: 'query',
										schema: { type: 'string', enum: ['a', 'b'] },
									},
								],
								requestBody: {
									description: 'Item payload',
									required: true,
									content: {
										'application/json': { schema: { type: 'object' } },
									},
								},
								responses: { 201: { description: 'Created' } },
							},
						},
					},
				}),
			)
			expect(data.commands?.items.commands?.post.flags).toEqual({
				kind: {
					desc: '',
					required: false,
					type: 'choices',
					choices: ['a', 'b'],
				},
				body: {
					desc: 'Item payload',
					required: true,
					type: 'object',
				},
			})
		})

		it('throws for invalid documents', async () => {
			await expect(new OpenAPI().convertToData(toInput({ openapi: '3.0.0' }))).rejects.toThrow()
		})
	})

	describe('convertFromData', () => {
		const clippiumData = {
			name: 'pets-cli',
			desc: 'Pets CLI',
			version: '2.0.0',
			flags: {
				verbose: {
					type: 'boolean',
					desc: 'Verbose',
				},
			},
			commands: {
				pets: {
					desc: 'Pets operations',
					commands: {
						get: {
							desc: 'List pets',
							flags: {
								limit: {
									type: 'number',
									desc: 'Max results',
									default: 10,
								},
								mode: {
									type: 'choices',
									desc: 'Mode',
									choices: ['fast', 'slow'],
								},
							},
						},
						post: {
							desc: 'Create pet',
							flags: {
								body: {
									type: 'object',
									desc: 'Pet payload',
									required: true,
								},
							},
						},
					},
				},
			},
		} satisfies ClippiumData

		it('generates an OpenAPI JSON document', async () => {
			const res = await new OpenAPI().convertFromData(clippiumData)
			const parsed = JSON.parse(res)
			expect(parsed).toMatchObject({
				openapi: '3.0.3',
				info: {
					title: 'pets-cli',
					version: '2.0.0',
					description: 'Pets CLI',
				},
			})
			expect(parsed.paths['/pets'].get.description).toBe('List pets')
			expect(parsed.paths['/pets'].get.parameters).toEqual([
				{
					name: 'limit',
					in: 'query',
					required: false,
					description: 'Max results',
					schema: { type: 'number', description: 'Max results', default: 10 },
				},
				{
					name: 'mode',
					in: 'query',
					required: false,
					description: 'Mode',
					schema: { type: 'string', enum: ['fast', 'slow'], description: 'Mode' },
				},
			])
			expect(parsed.paths['/pets'].post.requestBody).toMatchObject({
				description: 'Pet payload',
				required: true,
				content: { 'application/json': { schema: { type: 'object' } } },
			})
		})

		it('generates a document accepted by the OpenAPI validator', async () => {
			const parsed = JSON.parse(await new OpenAPI().convertFromData(clippiumData))
			await expect(new OpenAPI().validate(parsed)).resolves.toBe(parsed)
		})

		it('supports YAML output and custom OpenAPI version', async () => {
			const res = await new OpenAPI().convertFromData(clippiumData, {
				output: 'openapi.yaml',
				openapiVersion: '3.1.0',
			})
			expect(res).toContain('openapi: 3.1.0')
			expect(res).toContain('title: pets-cli')
		})

		it('generates a root operation when there are no commands', async () => {
			const res = await new OpenAPI().convertFromData({
				name: 'cli',
				flags: {
					verbose: {
						type: 'boolean',
						desc: 'Verbose',
					},
				},
			})
			const parsed = JSON.parse(res)
			expect(parsed.paths['/'].post.parameters[0].name).toBe('verbose')
		})

		it('roundtrips with convertToData', async () => {
			const generated = JSON.parse(await new OpenAPI().convertFromData(clippiumData))
			const data = await new OpenAPI().convertToData(toInput(generated))
			expect(data.commands?.pets.commands?.get.flags?.limit).toMatchObject({
				type: 'number',
			})
		})
	})

	describe('plugins', () => {
		it('exposes an instance', () => {
			expect(openapi).toBeInstanceOf(OpenAPI)
		})

		it('converts through the plugin', async () => {
			const fn = openapiPlugin.convert?.toData?.fn
			expect(fn).toBeTypeOf('function')
			const data = await fn!({ input: toInput(document) } as Parameters<NonNullable<typeof fn>>[0])
			expect(data.version).toBe('1.2.3')
		})

		it('converts through the fromData plugin', async () => {
			const fn = openapiPlugin.convert?.fromData?.fn
			expect(fn).toBeTypeOf('function')
			const res = await fn!({
				input: { name: 'cli', flags: {} },
				flags: {},
			} as unknown as Parameters<NonNullable<typeof fn>>[0])
			expect(JSON.parse(res).info.title).toBe('cli')
		})
	})
})
