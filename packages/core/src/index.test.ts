import { afterEach, describe, expect, it, vi } from 'vitest'

import { Clippium, defineData, getHelp, hideBin, parse, parseAndValidate, validate } from './index'

import type { ClippiumData } from './index'

const data = defineData({
	name: 'cli',
	version: '2.0.0',
	flags: {
		name: {
			type: 'string',
			desc: 'Name',
		},
		verbose: {
			type: 'boolean',
			desc: 'Verbose',
			alias: ['v'],
		},
	},
	commands: {
		build: {
			desc: 'Build',
			positionals: {
				input: {
					type: 'string',
					desc: 'Input',
				},
			},
		},
	},
})

describe('defineData', () => {
	it('returns the same object', () => {
		const input = { name: 'cli' }
		expect(defineData(input)).toBe(input)
	})
})

describe('hideBin', () => {
	it('removes the first two arguments', () => {
		expect(hideBin(['/usr/bin/node', '/app/cli.js', '--help'])).toEqual(['--help'])
	})
})

describe('getHelp', () => {
	it('returns the formatted help', () => {
		const help = getHelp({
			data,
			argv: [],
		})
		expect(help).toContain('cli (2.0.0)')
		expect(help).toContain('Usage:')
	})
})

describe('parse', () => {
	it('parses argv', () => {
		const parsed = parse({
			data,
			argv: ['build', 'src.ts', '--verbose'],
		})
		expect(parsed.flags).toEqual({
			verbose: true,
			v: true,
		})
		expect(parsed.positionals).toEqual({ input: 'src.ts' })
		expect(parsed.commands).toEqual({
			build: true,
			'src.ts': true,
		})
	})
})

describe('validate', () => {
	it('validates parsed data', () => {
		const parsed = parse({
			data,
			argv: ['--name=clippium'],
		})
		expect(
			validate({
				data,
				parsed,
			}).flags.name,
		).toBe('clippium')
	})

	it('throws on invalid data', () => {
		const input = defineData({
			name: 'cli',
			flags: {
				required: {
					type: 'string',
					desc: 'Required',
					required: true,
				},
			},
		})
		expect(() =>
			validate({
				data: input,
				parsed: parse({
					data: input,
					argv: [],
				}),
			}),
		).toThrow(/required/)
	})
})

describe('parseAndValidate', () => {
	it('parses and validates in one call', () => {
		const res = parseAndValidate({
			data,
			argv: ['build', 'src.ts'],
		})
		expect(res.positionals).toEqual({ input: 'src.ts' })
		expect(res).not.toHaveProperty('raw')
	})

	it('passes validation settings', () => {
		const input = defineData({
			name: 'cli',
			flags: {
				required: {
					type: 'string',
					desc: 'Required',
					required: true,
				},
			},
		})
		expect(() =>
			parseAndValidate({
				data: input,
				argv: [],
				config: { strings: { flagRequired: () => 'CUSTOM' } },
			}),
		).toThrow('CUSTOM')
	})
})

describe('Clippium', () => {
	it('exposes the data and version', () => {
		const cli = new Clippium(data)
		expect(cli.data).toBe(data)
		expect(cli.getVersion()).toBe('2.0.0')
	})

	it('returns the formatted help', () => {
		const cli = new Clippium(data)
		expect(cli.getHelp(['build'])).toContain('cli build')
	})

	it('runs the function with parsed data and utils', async () => {
		const cli = new Clippium(data)
		let received: Parameters<typeof cli.fn>[0] | undefined

		cli.fn = dataFn => {
			received = dataFn
		}
		await cli.run(['build', 'src.ts', '--verbose'])

		expect(received?.flags).toEqual({
			verbose: true,
			v: true,
		})
		expect(received?.positionals).toEqual({ input: 'src.ts' })
		expect(received?.commands).toEqual({
			build: true,
			'src.ts': true,
		})
		expect(received?.utils.data).toBe(data)
		expect(received?.utils.argv).toEqual(['build', 'src.ts', '--verbose'])
		expect(received?.utils.parsedArgv._).toEqual(['build', 'src.ts'])
		expect(received?.utils.getVersion()).toBe('2.0.0')
		expect(received?.utils.getHelp()).toContain('cli build')
	})

	it('returns the value returned by the function', async () => {
		const cli = new Clippium(data)
		cli.fn = (() => 'RESULT') as typeof cli.fn
		await expect(cli.run([])).resolves.toBe('RESULT')
	})

	it('validates data with the configured settings', async () => {
		const input = defineData({
			name: 'cli',
			flags: {
				required: {
					type: 'string',
					desc: 'Required',
					required: true,
				},
			},
		})
		const requiredCli = new Clippium(input, { validate: { strings: { flagRequired: () => 'CUSTOM' } } })
		requiredCli.fn = dataFn => {
			requiredCli.validate(dataFn)
		}
		await expect(requiredCli.run([])).rejects.toThrow('CUSTOM')
	})

	describe('error handling', () => {
		afterEach(() => {
			vi.restoreAllMocks()
		})

		it('calls the configured error handler', async () => {
			const on = vi.fn()
			const cli = new Clippium(data, { error: { on } })
			const error = new Error('boom')
			cli.fn = () => {
				throw error
			}
			await expect(cli.run([])).resolves.toBeUndefined()
			expect(on).toHaveBeenCalledWith({ error })
		})

		it('wraps non Error values', async () => {
			const on = vi.fn()
			const cli = new Clippium(data, { error: { on } })
			cli.fn = () => {
				throw 'boom'
			}
			await cli.run([])
			expect(on).toHaveBeenCalledWith({ error: new Error('Unknown error') })
		})

		it('rethrows when there is no error handler', async () => {
			const cli = new Clippium(data)
			cli.fn = () => {
				throw new Error('boom')
			}
			await expect(cli.run([])).rejects.toThrow('boom')
		})
	})
})

describe('types', () => {
	it('accepts ClippiumData objects', () => {
		const input: ClippiumData = { name: 'cli' }
		expect(input.name).toBe('cli')
	})
})
