import { describe, expect, it } from 'vitest'

import { DEFAULT_FLAGS, getAddSource, getCliData } from './template'

describe('getCliData', () => {
	it('adds the default help and version flags', () => {
		const data = getCliData({ name: 'my-cli' })
		expect(data.name).toBe('my-cli')
		expect(data.version).toBe('0.0.1')
		expect(data.flags).toEqual(DEFAULT_FLAGS)
	})

	it('merges converted data', () => {
		const data = getCliData({
			name: 'my-cli',
			desc: 'Prompt description',
			data: {
				desc: 'Converted description',
				flags: {
					verbose: {
						type: 'boolean',
						desc: 'Verbose',
					},
				},
			},
		})

		expect(data.desc).toBe('Prompt description')
		expect(data.flags).toMatchObject({
			help: DEFAULT_FLAGS.help,
			version: DEFAULT_FLAGS.version,
			verbose: {
				type: 'boolean',
				desc: 'Verbose',
			},
		})
	})

	it('falls back to the converted description and version', () => {
		const data = getCliData({
			name: 'my-cli',
			data: {
				desc: 'Converted description',
				version: '2.0.0',
			},
		})
		expect(data.desc).toBe('Converted description')
		expect(data.version).toBe('2.0.0')
	})

	it('lets converted flags override the defaults', () => {
		const data = getCliData({
			name: 'my-cli',
			data: {
				flags: {
					help: {
						type: 'boolean',
						desc: 'Custom help',
					},
				},
			},
		})
		expect(data.flags?.help?.desc).toBe('Custom help')
	})
})

describe('getAddSource', () => {
	it('generates a valid module', () => {
		const source = getAddSource({
			name: 'my-cli',
			desc: 'My CLI',
			version: '1.0.0',
		})

		expect(source).toContain("import { Clippium } from 'clippium'")
		expect(source).toContain('new Clippium(')
		expect(source).toContain('"name": "my-cli"')
		expect(source).toContain('export default cli')
	})

	it('escapes values instead of interpolating them', () => {
		const name = "my-'cli'"
		const desc = 'line with "quotes" and \\ backslash'
		const source = getAddSource({
			name,
			desc,
			version: '1.0.0',
		})

		expect(source).toContain('"name": "my-\'cli\'"')
		expect(source).toContain('line with \\"quotes\\" and \\\\ backslash')
	})
})
