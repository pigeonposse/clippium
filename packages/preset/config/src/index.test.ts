import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import pluginConfig from '.'

let dir: string

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-preset-config-'))
	await writeFile(
		join(dir, 'cli.js'),
		'export default { flags: { fromConfig: true }, positionals: { file: "config.ts" } }',
	)
})

afterAll(async () => {
	await rm(dir, { recursive: true, force: true })
})

describe('preset config', () => {
	it('merges config values with parsed argv', async () => {
		const fn = pluginConfig({ rootDir: dir, configNames: ['cli'], supported: ['javascript'] })
		const data = {
			flags: { fromArgv: true },
			positionals: { file: 'argv.ts' },
			commands: {},
			utils: {
				data: { name: 'cli' },
				parsedArgv: { _: [] },
			},
		} as never
		const res = await fn(data)
		expect(res.value.flags).toEqual({
			fromConfig: true,
			fromArgv: true,
		})
		expect(res.value.positionals).toEqual({ file: 'argv.ts' })
		expect(res.data?.path).toContain('cli.js')
	})

	it('returns the initial data when there is no config', async () => {
		const fn = pluginConfig({ rootDir: dir, configNames: ['missing'], supported: ['json'] })
		const data = {
			flags: { fromArgv: true },
			positionals: {},
			commands: {},
			utils: { data: { name: 'missing' }, parsedArgv: { _: [] } },
		} as never
		const res = await fn(data)
		expect(res.value.flags).toEqual({ fromArgv: true })
		expect(res.data).toBeUndefined()
	})
})
