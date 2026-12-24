import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { ESMFunctions } from '.'

let dir: string

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-esm-'))
})

afterAll(async () => {
	await rm(dir, { recursive: true, force: true })
})

describe('ESMFunctions', () => {
	it('parses JavaScript functions with the JS parser', async () => {
		const file = join(dir, 'greet.js')
		await writeFile(
			file,
			'/**\n * Greet\n * @param {string} name - Name\n */\nexport function greet( name ) { return name }',
		)
		const data = await new ESMFunctions().convertToData(file, { name: 'greet' })
		expect(data.name).toBe('greet')
		expect(data.flags?.name).toMatchObject({
			type: 'string',
			desc: '- Name',
		})
	})

	it('parses TypeScript functions with the TS parser', async () => {
		const file = join(dir, 'add.ts')
		await writeFile(file, '/**\n * Add\n * @param a - A\n */\nexport function add( a: number ) { return a }')
		const data = await new ESMFunctions().convertToData(file, { name: 'add' })
		expect(data.name).toBe('add')
		expect(data.flags?.a).toMatchObject({
			type: 'number',
			desc: '- A',
		})
	})
})
