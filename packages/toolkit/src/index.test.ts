import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { defineConfig, run } from '.'

let dir: string | undefined

afterEach(async () => {
	if (dir) await rm(dir, { recursive: true, force: true })
	dir = undefined
	vi.restoreAllMocks()
	process.exitCode = undefined
})

describe('defineConfig', () => {
	it('returns the config', () => {
		const config = { plugin: {} }
		expect(defineConfig(config)).toBe(config)
	})
})

describe('run', () => {
	it('prints help for --help', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		await run(['--help'])
		expect(log).toHaveBeenCalledWith(expect.stringContaining('Usage:'))
	})

	it('prints the version for --version', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		await run(['--version'])
		expect(log).toHaveBeenCalledWith(expect.any(String))
	})

	it('runs the docs command', async () => {
		dir = await mkdtemp(join(tmpdir(), 'clippium-toolkit-index-'))
		const input = join(dir, 'data.json')
		await writeFile(
			input,
			JSON.stringify({ name: 'cli', flags: { verbose: { type: 'boolean', desc: 'Verbose' } } }),
		)
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		await run(['docs', 'md', '-i', input])
		expect(log).toHaveBeenCalledWith(expect.stringContaining('# cli documentation'))
	})

	it('runs the convert command', async () => {
		dir = await mkdtemp(join(tmpdir(), 'clippium-toolkit-index-'))
		const input = join(dir, 'data.json')
		const output = join(dir, 'out.yaml')
		await writeFile(
			input,
			JSON.stringify({
				name: 'cli',
				flags: {
					verbose: {
						type: 'boolean',
						desc: 'Verbose',
					},
				},
			}),
		)
		await run(['convert', 'clippium', 'to-data', '-i', input, '-o', output])
		const { readFile } = await import('node:fs/promises')
		expect(await readFile(output, 'utf8')).toContain('verbose:')
	})

	it('prints help when a command is missing', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		await run([])
		expect(log).toHaveBeenCalledWith(expect.stringContaining('Usage:'))
	})

	it('reports errors and sets exitCode', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {})
		await run(['convert', 'missing', 'to-data', '-i', 'x'])
		expect(error).toHaveBeenCalled()
		expect(process.exitCode).toBe(1)
	})
})
