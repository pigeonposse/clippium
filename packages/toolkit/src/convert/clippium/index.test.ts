import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { clippiumDataPlugin } from './index'

let dir: string

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-data-plugin-'))
})

afterAll(async () => {
	await rm(dir, {
		recursive: true,
		force: true,
	})
})

describe('clippiumDataPlugin', () => {
	it('imports a JSON data file', async () => {
		const file = join(dir, 'data.json')
		await writeFile(
			file,
			JSON.stringify({
				name: 'my-cli',
				flags: {
					verbose: {
						type: 'boolean',
						desc: 'Verbose',
					},
				},
			}),
		)

		const fn = clippiumDataPlugin.convert?.toData?.fn
		expect(fn).toBeTypeOf('function')
		expect(await fn!({ input: file } as Parameters<NonNullable<typeof fn>>[0])).toMatchObject({
			name: 'my-cli',
			flags: { verbose: { type: 'boolean' } },
		})
	})

	it('imports a TypeScript data file', async () => {
		const file = join(dir, 'data.ts')
		await writeFile(
			file,
			`export default {
	name  : 'my-cli',
	flags : { verbose: { type: 'boolean', desc: 'Verbose' } },
} as const
`,
		)

		const fn = clippiumDataPlugin.convert?.toData?.fn
		expect(await fn!({ input: file } as Parameters<NonNullable<typeof fn>>[0])).toMatchObject({ name: 'my-cli' })
	})

	it('rejects invalid data', async () => {
		const file = join(dir, 'invalid.json')
		await writeFile(file, JSON.stringify({ hello: 'world' }))

		const fn = clippiumDataPlugin.convert?.toData?.fn
		await expect(fn!({ input: file } as Parameters<NonNullable<typeof fn>>[0])).rejects.toThrow(
			/expected a Clippium data object/,
		)
	})
})
