import { describe, expect, it } from 'vitest'

import { Markdown, markdownDocsPlugin } from './md'

import type { ClippiumData } from 'clippium'

const data = {
	name: 'my-cli',
	desc: 'My CLI description',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose output',
			alias: ['v'],
			required: true,
		},
		mode: {
			type: 'choices',
			desc: 'Execution mode',
			choices: ['fast', 'slow'],
			default: 'fast',
		},
		level: {
			type: 'number',
			desc: 'Level',
			default: 2,
		},
	},
	commands: {
		build: {
			desc: 'Build the project',
			flags: {
				minify: {
					type: 'boolean',
					desc: 'Minify output',
				},
			},
			commands: { watch: { desc: 'Watch for changes' } },
		},
	},
} satisfies ClippiumData

describe('Markdown', () => {
	it('renders the CLI title and description', async () => {
		const docs = await new Markdown().getDocs(data)
		expect(docs).toContain('# my-cli documentation')
		expect(docs).toContain('My CLI description')
	})

	it('renders flags with type, required and alias', async () => {
		const docs = await new Markdown().getDocs(data)
		expect(docs).toContain('**`verbose`** (boolean)')
		expect(docs).toContain('_(required)_')
	})

	it('renders choices and defaults', async () => {
		const docs = await new Markdown().getDocs(data)
		expect(docs).toContain('Possible values: `fast`, `slow`')
		expect(docs).toContain('Default: `fast`')
		expect(docs).toContain('Default: `2`')
	})

	it('renders nested commands', async () => {
		const docs = await new Markdown().getDocs(data)
		expect(docs).toContain('## Commands')
		expect(docs).toContain('### build')
		expect(docs).toContain('#### Options (build)')
		expect(docs).toContain('#### Subcommands (build)')
		expect(docs).toContain('#### watch')
	})

	it('renders falsy defaults', async () => {
		const docs = await new Markdown().getDocs({
			name: 'cli',
			flags: {
				enabled: {
					type: 'boolean',
					desc: 'Enabled',
					default: false,
				},
				count: {
					type: 'number',
					desc: 'Count',
					default: 0,
				},
			},
		})
		expect(docs).toContain('Default: `false`')
		expect(docs).toContain('Default: `0`')
	})

	it('renders flags and commands without description', async () => {
		const docs = await new Markdown().getDocs({
			name: 'cli',
			flags: {
				silent: {
					type: 'boolean',
					desc: '',
				},
			},
			commands: { empty: { desc: '' } },
		})
		expect(docs).toContain('- **`silent`** (boolean): ')
		expect(docs).toContain('## empty')
	})

	it('supports multiple command levels', async () => {
		const docs = await new Markdown().getDocs({
			name: 'cli',
			commands: {
				parent: {
					desc: 'Parent',
					commands: {
						child: {
							desc: 'Child',
							commands: { grandchild: { desc: 'Grandchild' } },
						},
					},
				},
			},
		})
		expect(docs).toContain('## parent')
		expect(docs).toContain('### child')
		expect(docs).toContain('#### grandchild')
	})

	it('supports a custom heading level', async () => {
		const docs = await new Markdown().getDocs(data, { heading: 2 })
		expect(docs).toContain('## my-cli documentation')
		expect(docs).toContain('### Options')
		expect(docs).toContain('### Commands')
	})

	it('uses a fallback title', async () => {
		const docs = await new Markdown().getDocs({ flags: {} })
		expect(docs).toContain('# CLI documentation')
	})

	it('omits empty sections', async () => {
		const docs = await new Markdown().getDocs({ name: 'empty' })
		expect(docs).not.toContain('Options')
		expect(docs).not.toContain('Commands')
	})
})

describe('markdownDocsPlugin', () => {
	it('exposes a docs plugin', () => {
		expect(markdownDocsPlugin.docs).toBeDefined()
		expect(markdownDocsPlugin.docs?.flags?.heading).toMatchObject({
			type: 'choices',
			default: 1,
		})
	})

	it('generates docs through the plugin function', async () => {
		const fn = markdownDocsPlugin.docs?.fn
		expect(fn).toBeTypeOf('function')
		const docs = await fn!({
			input: data,
			flags: { heading: 2 },
		} as unknown as Parameters<NonNullable<typeof fn>>[0])
		expect(docs).toContain('## my-cli documentation')
	})
})
