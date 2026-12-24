import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getDataFrom } from './data'

let dir: string

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-config-'))
})

afterAll(async () => {
	await rm(dir, { recursive: true, force: true })
})

describe('getDataFrom', () => {
	it('loads javascript configs', async () => {
		await writeFile(join(dir, 'cli.config.js'), 'export default { flags: { js: true } }')
		const res = await getDataFrom(
			{ name: 'cli' },
			{ rootDir: dir, configNames: ['cli.config'], supported: ['javascript'] },
		)
		expect(res?.type).toBe('javascript')
		expect(res?.value).toEqual({ flags: { js: true } })
	})

	it('loads typescript configs', async () => {
		await writeFile(
			join(dir, 'cli.config.ts'),
			'const data: { flags: { ts: boolean } } = { flags: { ts: true } }\nexport default data',
		)
		const res = await getDataFrom(
			{ name: 'cli' },
			{ rootDir: dir, configNames: ['cli.config'], supported: ['typescript'] },
		)
		expect(res?.type).toBe('typescript')
		expect(res?.value).toEqual({ flags: { ts: true } })
	})

	it('reports parse errors when no config can be loaded', async () => {
		await writeFile(join(dir, 'broken.json'), '{broken')
		await expect(getDataFrom({ name: 'broken' }, { rootDir: dir, supported: ['json'] })).rejects.toThrow(
			/Error getting data/,
		)
	})
})
