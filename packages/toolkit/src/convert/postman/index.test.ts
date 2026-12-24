import { describe, expect, it } from 'vitest'

import { Postman, postmanPlugin } from '.'

import type { ClippiumData } from 'clippium'

const collection = {
	info: {
		name: 'Pets API',
		description: 'Pets collection',
		version: '1.2.3',
	},
	item: [
		{
			name: 'Pets',
			description: 'Pets folder',
			item: [
				{
					name: 'List Pets',
					request: {
						method: 'GET',
						description: 'List pets request',
						url: {
							path: ['pets', ':petId'],
							query: [
								{
									key: 'limit',
									value: '10',
									description: 'Max results',
								},
								{
									key: 'disabled',
									value: 'x',
									disabled: true,
								},
							],
							variable: [{ key: 'petId', description: 'Pet id' }],
						},
					},
				},
			],
		},
		{
			name: 'Create Pet',
			request: {
				method: 'POST',
				url: { path: ['pets'] },
				body: {
					mode: 'raw',
					raw: '{"name":"milo"}',
				},
			},
		},
	],
}

const toInput = (value: unknown) => JSON.stringify(value)

const clippiumData = {
	name: 'pets-cli',
	desc: 'Pets CLI',
	version: '2.0.0',
	commands: {
		pets: {
			desc: 'Pets folder',
			commands: {
				list: {
					desc: 'List pets',
					flags: {
						limit: {
							type: 'number',
							desc: 'Max results',
							default: 10,
						},
						verbose: {
							type: 'boolean',
							desc: 'Verbose',
						},
					},
					positionals: {
						petId: {
							type: 'string',
							desc: 'Pet id',
							required: true,
						},
					},
				},
			},
		},
		create: {
			desc: 'Create pet',
			flags: {
				body: {
					type: 'object',
					desc: 'Pet payload',
					default: '{"name":"milo"}',
				},
			},
		},
	},
} satisfies ClippiumData

describe('Postman', () => {
	describe('convertToData', () => {
		it('converts collection info and folders', async () => {
			const data = await new Postman().convertToData(toInput(collection))
			expect(data.name).toBe('Pets API')
			expect(data.desc).toBe('Pets collection')
			expect(data.version).toBe('1.2.3')
			expect(Object.keys(data.commands ?? {})).toEqual(['pets', 'create-pet'])
			expect(Object.keys(data.commands?.pets.commands ?? {})).toEqual(['list-pets'])
		})

		it('converts query params, path variables and raw bodies', async () => {
			const data = await new Postman().convertToData(toInput(collection))
			const list = data.commands?.pets.commands?.['list-pets']
			expect(list?.desc).toBe('List pets request')
			expect(list?.flags).toEqual({
				limit: {
					type: 'string',
					desc: 'Max results',
					default: '10',
				},
			})
			expect(list?.positionals).toEqual({
				petId: {
					type: 'string',
					desc: 'Path variable petId',
					required: true,
				},
			})
			const create = data.commands?.['create-pet']
			expect(create?.flags?.body).toEqual({
				type: 'object',
				desc: 'Request body',
			})
		})

		it('rejects invalid collections', async () => {
			await expect(new Postman().convertToData(toInput({ info: {} }))).rejects.toThrow(
				'Invalid Postman collection: missing "item" array',
			)
		})
	})

	describe('convertFromData', () => {
		it('generates a Postman collection', async () => {
			const res = await new Postman().convertFromData(clippiumData)
			const parsed = JSON.parse(res)
			expect(parsed.info).toMatchObject({
				name: 'pets-cli',
				description: 'Pets CLI',
				version: '2.0.0',
				schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
			})
			expect(parsed.item).toHaveLength(2)
			const folder = parsed.item[0]
			expect(folder.name).toBe('pets')
			expect(folder.item[0].name).toBe('list')
			const request = folder.item[0].request
			expect(request.url).toMatchObject({
				raw: '/pets/list/:petId',
				path: ['pets', 'list', ':petId'],
				query: [
					{
						key: 'limit',
						value: '10',
						description: 'Max results',
					},
					{
						key: 'verbose',
						value: '',
						description: 'Verbose',
					},
				],
				variable: [
					{
						key: 'petId',
						value: '',
						description: 'Pet id',
					},
				],
			})
			expect(parsed.item[1].request.body).toMatchObject({
				mode: 'raw',
				raw: '{"name":"milo"}',
			})
		})

		it('supports YAML output', async () => {
			const res = await new Postman().convertFromData(clippiumData, { output: 'collection.yaml' })
			expect(res).toContain('name: pets-cli')
			expect(res).toContain('raw:')
		})
	})

	describe('plugins', () => {
		it('converts both ways through the plugin', async () => {
			const toData = postmanPlugin.convert?.toData?.fn
			const fromData = postmanPlugin.convert?.fromData?.fn
			expect(toData).toBeTypeOf('function')
			expect(fromData).toBeTypeOf('function')
			const data = await toData!({ input: toInput(collection) } as Parameters<NonNullable<typeof toData>>[0])
			expect(data.name).toBe('Pets API')
			const res = await fromData!({
				input: clippiumData,
				flags: {},
			} as unknown as Parameters<NonNullable<typeof fromData>>[0])
			expect(JSON.parse(res).info.name).toBe('pets-cli')
		})
	})
})
