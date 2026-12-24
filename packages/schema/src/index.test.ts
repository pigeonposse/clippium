import { readFile } from 'node:fs/promises'
import { Validator } from '@cfworker/json-schema'
import { describe, expect, it } from 'vitest'

const schemaPath = new URL('../dist/clippium-data.json', import.meta.url)

describe('clippium-data schema', () => {
	it('is a valid JSON schema document', async () => {
		const schema = JSON.parse(await readFile(schemaPath, 'utf8'))
		expect(schema).toMatchObject({
			$schema: expect.stringContaining('json-schema.org'),
			$ref: '#/definitions/ClippiumData',
		})
		const properties = schema.definitions.ClippiumData.properties
		expect(properties).toHaveProperty('name')
		expect(properties).toHaveProperty('flags')
		expect(properties).toHaveProperty('commands')
	})

	it('accepts valid Clippium data', async () => {
		const schema = JSON.parse(await readFile(schemaPath, 'utf8'))
		const validator = new Validator(schema)
		expect(
			validator.validate({
				name: 'my-cli',
				desc: 'My CLI',
				flags: {
					verbose: {
						type: 'boolean',
						desc: 'Verbose',
					},
				},
			}).valid,
		).toBe(true)
	})

	it('rejects invalid flags', async () => {
		const schema = JSON.parse(await readFile(schemaPath, 'utf8'))
		const validator = new Validator(schema)
		expect(
			validator.validate({
				flags: {
					invalid: { desc: 'Missing type' },
				},
			}).valid,
		).toBe(false)
	})
})
