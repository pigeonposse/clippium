import { getHelp } from 'clippium'
import { describe, expect, it } from 'vitest'

import { formatter } from './index'

import type { ClippiumData } from 'clippium'

const data = {
	name: 'cli',
	version: '1.0.0',
	desc: 'A CLI',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose',
			alias: ['v'],
		},
	},
	commands: { build: { desc: 'Build' } },
} satisfies ClippiumData

describe('formatter', () => {
	it('returns a formatter function', () => {
		expect(formatter()).toBeTypeOf('function')
	})

	it('renders the same content as the default formatter when using identity colors', () => {
		const colored = getHelp({
			data,
			argv: [],
			config: { formatter: formatter() },
		})
		const plain = getHelp({
			data,
			argv: [],
		})
		const normalize = (value: string) => value.replace(/\s+/g, ' ').trim()
		expect(normalize(colored)).toBe(normalize(plain))
	})

	it('applies custom color functions to flags', () => {
		const colored = getHelp({
			data,
			argv: [],
			config: { formatter: formatter({ flags: value => `[${value}]` }) },
		})
		expect(colored).toContain('[-v, --verbose]')
	})

	it('applies custom color functions to section titles', () => {
		const colored = getHelp({
			data,
			argv: [],
			config: { formatter: formatter({ sectionTitle: value => `<${value}>` }) },
		})
		expect(colored).toContain('<Flags:>')
	})

	it('colors descriptions and properties', () => {
		const colored = getHelp({
			data,
			argv: [],
			config: {
				formatter: formatter({
					sectionDesc: value => `DESC(${value})`,
					sectionsProps: value => `PROPS(${value})`,
				}),
			},
		})
		expect(colored).toContain('DESC(Verbose)')
	})

	it('colors examples', () => {
		const colored = getHelp({
			data: {
				...data,
				examples: [
					{
						value: '$0 --help',
						desc: 'Show help',
					},
				],
			},
			argv: [],
			config: { formatter: formatter({ examples: value => `EX(${value})` }) },
		})
		expect(colored).toContain('EX(cli --help)')
	})
})
