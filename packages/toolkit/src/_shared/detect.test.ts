import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { detectFormat } from './detect'

let dir: string

const file = (name: string) => join(dir, name)

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-detect-'))
	await writeFile(
		file('data.json'),
		JSON.stringify({
			name: 'my-cli',
			desc: 'Description',
			flags: {
				verbose: {
					type: 'boolean',
					desc: 'Verbose',
				},
			},
		}),
	)
	await writeFile(
		file('data.ts'),
		`export default {
	name  : 'my-cli',
	flags : {
		verbose : { type: 'boolean', desc: 'Verbose' },
	},
} as const
`,
	)
	await writeFile(
		file('schema.json'),
		JSON.stringify({
			$schema: 'http://json-schema.org/draft-07/schema#',
			type: 'object',
			properties: { name: { type: 'string' } },
		}),
	)
	await writeFile(
		file('openapi.json'),
		JSON.stringify({
			openapi: '3.0.0',
			info: {
				title: 'API',
				version: '1.0.0',
			},
			paths: {},
		}),
	)
	await writeFile(file('types.ts'), 'export type Config = { name: string }\n')
	await writeFile(file('function.ts'), 'export const add = ( a: number, b: number ) => a + b\n')
})

afterAll(async () => {
	await rm(dir, {
		recursive: true,
		force: true,
	})
})

describe('detectFormat', () => {
	it('detects Clippium data in JSON', async () => {
		const res = await detectFormat(file('data.json'))
		expect(res?.key).toBe('clippium')
		expect(res?.data?.name).toBe('my-cli')
	})

	it('detects Clippium data in TypeScript', async () => {
		const res = await detectFormat(file('data.ts'))
		expect(res?.key).toBe('clippium')
		expect(res?.data?.flags).toHaveProperty('verbose')
	})

	it('detects JSON Schema', async () => {
		const res = await detectFormat(file('schema.json'))
		expect(res?.key).toBe('schema')
		expect(res?.meta?.cliSchema).toBe(false)
	})

	it('warns about schemas describing Clippium data', async () => {
		const res = await detectFormat(fileURLToPath(new URL('../../test/example-data.json', import.meta.url)))
		expect(res?.key).toBe('schema')
		expect(res?.meta?.cliSchema).toBe(true)
	})

	it('detects OpenAPI', async () => {
		const res = await detectFormat(file('openapi.json'))
		expect(res?.key).toBe('openapi')
	})

	it('detects TypeScript types', async () => {
		const res = await detectFormat(file('types.ts'))
		expect(res?.key).toBe('type')
		expect(res?.meta?.types).toEqual(['Config'])
	})

	it('detects ESM functions', async () => {
		const res = await detectFormat(file('function.ts'))
		expect(res?.key).toBe('esm')
		expect(res?.meta?.exports).toEqual(['add'])
	})

	it('returns undefined for unknown content', async () => {
		expect(await detectFormat('just some text')).toBeUndefined()
	})
})
