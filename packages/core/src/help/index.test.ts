import { describe, expect, it } from 'vitest'

import { Help } from './index'
import { HelpFormatter } from './formatter'
import { Finder } from '../_shared/finder'

import type { HelpConfig } from './index'
import type { ClippiumData } from '../_shared/data'

const data = {
	name: 'cli',
	version: '1.0.0',
	desc: 'A test CLI',
	flags: {
		help: {
			type: 'boolean',
			desc: 'Show help',
			alias: ['h'],
		},
		count: {
			type: 'number',
			desc: 'Number of items',
			default: 0,
			required: true,
			group: 'extra',
		},
		mode: {
			type: 'choices',
			desc: 'Execution mode',
			choices: ['fast', 'slow'],
			default: 'fast',
		},
		old: {
			type: 'boolean',
			desc: 'Deprecated flag',
			deprecated: true,
		},
		'old-reason': {
			type: 'boolean',
			desc: 'Deprecated flag with reason',
			deprecated: 'use --new instead',
		},
		hidden: {
			type: 'boolean',
			desc: 'Hidden flag',
			hidden: true,
		},
		global: {
			type: 'boolean',
			desc: 'Global flag',
			group: 'global',
		},
	},
	positionals: {
		file: {
			type: 'string',
			desc: 'Input file',
		},
	},
	commands: {
		build: {
			desc: 'Build the project',
			flags: {
				minify: {
					type: 'boolean',
					desc: 'Minify output',
					alias: ['m'],
				},
			},
			positionals: {
				out: {
					type: 'string',
					desc: 'Output file',
				},
			},
			examples: [
				{
					value: '$0 build',
					desc: 'Build the project',
				},
			],
			more: 'See the docs',
		},
		hiddenCmd: {
			desc: 'Hidden command',
			hidden: true,
		},
	},
	examples: [
		{
			value: '$0 --help',
			desc: 'Show help',
		},
	],
	more: 'More information',
} satisfies ClippiumData

const getHelp = (argv: string[], settings: HelpConfig = {}) => new Help(data, { Finder }, settings).run(argv)

describe('Help', () => {
	it('renders the root help', () => {
		const help = getHelp([])
		expect(help).toMatchSnapshot()
		expect(help).toContain('cli (1.0.0)')
		expect(help).toContain('A test CLI')
		expect(help).toContain('Usage: cli <command> <file> [...flags]')
	})

	it('renders the help of a subcommand', () => {
		const help = getHelp(['build'])
		expect(help).toMatchSnapshot()
		expect(help).toContain('cli build (1.0.0)')
		expect(help).toContain('Build the project')
		expect(help).toContain('-m, --minify')
	})

	it('merges root and subcommand flags', () => {
		const help = getHelp(['build'])
		expect(help).toContain('-h, --help')
		expect(help).toContain('-m, --minify')
	})

	it('falls back to the root help for unknown commands', () => {
		expect(getHelp(['unknown'])).toBe(getHelp([]))
	})

	it('falls back to the root help for hidden commands', () => {
		expect(getHelp(['hiddenCmd'])).toBe(getHelp([]))
	})

	it('hides flags marked as hidden', () => {
		expect(getHelp([])).not.toContain('Hidden flag')
	})

	it('hides commands marked as hidden', () => {
		expect(getHelp([])).not.toContain('Hidden command')
	})

	it('renders required, default and choices badges', () => {
		const help = getHelp([])
		expect(help).toContain('(required)')
		expect(help).toContain('[default: 0]')
		expect(help).toContain('[choices: fast, slow]')
	})

	it('renders deprecated badges', () => {
		const help = getHelp([])
		expect(help).toContain('[deprecated]')
		expect(help).toContain('[deprecated: "use --new instead"]')
	})

	it('renders examples and more info', () => {
		const help = getHelp([])
		expect(help).toContain('Examples:')
		expect(help).toContain('cli --help')
		expect(help).toContain('More information:')
		expect(help).toContain('More information')
	})

	it('uses custom strings and formatting settings', () => {
		const help = getHelp([], {
			indent: '>>>',
			separator: ' => ',
			strings: {
				flagsTitle: 'Options:',
				usage: 'Use:',
			},
		})
		expect(help).toContain('Use:')
		expect(help).toContain('Options:')
		expect(help).toContain('>>>')
		expect(help).toContain(' => ')
	})

	it('supports a custom formatter', () => {
		const help = getHelp([], {
			formatter: ({ data: formatterData, utils }) =>
				`CUSTOM:${formatterData.name}:${utils.setUsage(formatterData)}`,
		})
		expect(help).toBe('CUSTOM:cli:Usage: cli <command> <file> [...flags]')
	})

	it('supports themed formatter output', () => {
		const formatter = new HelpFormatter({
			theme: {
				title: value => `[${value}]`,
				bin: value => `B(${value})`,
				version: value => `V(${value})`,
				commands: value => `C(${value})`,
				positionals: value => `P(${value})`,
				flags: value => `F(${value})`,
				desc: value => `D(${value})`,
				examples: value => `E(${value})`,
				sectionTitle: value => `<${value}>`,
				sectionDesc: value => `SD(${value})`,
				sectionsProps: value => `SP(${value})`,
			},
		})
		const output = formatter.setAll({
			name: 'cli sub',
			version: '1.0.0',
			desc: 'Description',
			positionals: { file: { type: 'string', desc: 'File' } },
			flags: {
				verbose: {
					type: 'boolean',
					desc: 'Verbose',
					default: false,
				},
			},
			commands: { build: { desc: 'Build' } },
			examples: [{ value: '$0 run', desc: 'Run' }],
			more: 'More',
		})
		expect(output).toContain('V((1.0.0))')
		expect(output).toContain('D(Description)')
		expect(output).toContain('B(cli)')
		expect(output).toContain('C(sub)')
		expect(output).toContain('F(--verbose)')
		expect(output).toContain('SD(Verbose')
		expect(output).toContain('SP([default: false])')
		expect(output).toContain('E(cli sub run)')
		expect(output).toContain('<More information:>')
	})

	it('omits sections whose entries are all hidden', () => {
		const formatter = new HelpFormatter()
		expect(
			formatter.setFlags({
				flags: { hidden: { type: 'boolean', desc: 'Hidden', hidden: true } },
			}),
		).toBe('')
		expect(
			formatter.setCommands({
				commands: { hidden: { desc: 'Hidden', hidden: true } },
			}),
		).toBe('')
		expect(
			formatter.setPositionals({
				positionals: { hidden: { type: 'string', desc: 'Hidden', hidden: true } },
			}),
		).toBe('')
	})

	it('does not mutate the input data', () => {
		const input = { flags: {} }
		new HelpFormatter().setAll(input)
		expect(input).not.toHaveProperty('name')
	})

	it('renders empty info safely', () => {
		expect(new HelpFormatter().setInfo({})).toBe('')
	})

	it('uses $0 as fallback name', () => {
		const help = new Help({ flags: {} }, { Finder }).run([])
		expect(help).toContain('Usage: $0')
	})
})
