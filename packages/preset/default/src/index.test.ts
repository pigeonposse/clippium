import { afterEach, describe, expect, it, vi } from 'vitest'

import preset, { getData } from './index'

describe('getData', () => {
	it('adds help and version flags by default', () => {
		const { flags } = getData()
		expect(flags.help).toMatchObject({
			type: 'boolean',
			alias: ['h'],
		})
		expect(flags.version).toMatchObject({
			type: 'boolean',
			alias: ['v'],
		})
	})

	it('can disable the help flag', () => {
		const { flags } = getData({ help: false })
		expect(flags).not.toHaveProperty('help')
		expect(flags).toHaveProperty('version')
	})

	it('can disable the version flag', () => {
		const { flags } = getData({ version: false })
		expect(flags).not.toHaveProperty('version')
		expect(flags).toHaveProperty('help')
	})

	it('groups the flags when requested', () => {
		expect(getData({ grouped: true }).flags.help?.group).toBe('Global flags:')
		expect(getData({ grouped: 'General' }).flags.help?.group).toBe('General')
	})

	it('does not group the flags by default', () => {
		expect(getData().flags.help?.group).toBeUndefined()
	})
})

describe('preset', () => {
	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('creates a Clippium instance with help and version flags', () => {
		const cli = preset()
		expect(cli.data.flags).toHaveProperty('help')
		expect(cli.data.flags).toHaveProperty('version')
	})

	it('prints the help', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const cli = preset()
		await cli.run(['--help'])
		expect(log).toHaveBeenCalledWith(expect.stringContaining('Usage:'))
	})

	it('prints the version', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const cli = preset()
		cli.data.version = '1.2.3'
		await cli.run(['--version'])
		expect(log).toHaveBeenCalledWith('1.2.3')
	})

	it('does not print the help when disabled', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const cli = preset({ help: false })
		await cli.run(['--help'])
		expect(log).not.toHaveBeenCalled()
	})

	it('does not print undefined when version is not set', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const cli = preset()
		await cli.run(['--version'])
		expect(log).not.toHaveBeenCalled()
	})

	it('does not print the version when disabled', async () => {
		const log = vi.spyOn(console, 'log').mockImplementation(() => {})
		const cli = preset({ version: false })
		cli.data.version = '1.2.3'
		await cli.run(['--version'])
		expect(log).not.toHaveBeenCalled()
	})
})
