import { createPlugin } from '../plugin'

import type { ClippiumData } from 'clippium'

type Flags = NonNullable<ClippiumData['flags']>
type Commands = NonNullable<ClippiumData['commands']>

type DocsConfig = { heading?: 1 | 2 | 3 | 4 | 5 | 6 }

export class Markdown {
	#renderFlags(flags: Flags): string[] {
		const lines: string[] = []
		for (const [flag, info] of Object.entries(flags ?? {})) {
			if (info.hidden) continue
			const badges: string[] = []
			if (info.required) badges.push('_(required)_')
			if (info.deprecated)
				badges.push(
					typeof info.deprecated === 'string' ? `_(deprecated: ${info.deprecated})_` : '_(deprecated)_',
				)
			if (info.alias?.length) badges.push(`alias: ${info.alias.map(alias => `\`${alias}\``).join(', ')}`)
			if (info.group) badges.push(`group: ${info.group}`)
			lines.push(
				`- **\`${flag}\`** (${info.type})${badges.length ? ` ${badges.join(' ')}` : ''}: ${info.desc ?? ''}`,
			)
			if (info.type === 'choices' && info.choices && info.choices.length)
				lines.push(`  - Possible values: ${info.choices.map(c => `\`${c}\``).join(', ')}`)
			if (info.default !== undefined) lines.push(`  - Default: \`${String(info.default)}\``)
		}
		return lines
	}

	#renderExamples(examples: NonNullable<ClippiumData['examples']>, level: number): string[] {
		if (!examples.length) return []
		const lines = [`\n${'#'.repeat(level)} Examples\n`]
		for (const example of examples) lines.push(`- \`${example.value}\`: ${example.desc}`)
		return lines
	}

	#renderMore(more: string | undefined, level: number): string[] {
		if (!more) return []
		return [`\n${'#'.repeat(level)} More information\n`, more]
	}

	#renderPositionals(positionals: NonNullable<ClippiumData['positionals']>, level: number): string[] {
		const entries = Object.entries(positionals).filter(([, info]) => !info.hidden)
		if (!entries.length) return []
		const lines = [`\n${'#'.repeat(level)} Positionals\n`]
		for (const [name, info] of entries) {
			const required = info.required ? ' _(required)_' : ''
			lines.push(
				`- **\`<${name}>\`** (${info.type})${required}${info.deprecated ? ' _(deprecated)_' : ''}: ${info.desc ?? ''}`,
			)
			if (info.default !== undefined) lines.push(`  - Default: \`${String(info.default)}\``)
		}
		return lines
	}

	#renderCommands(commands: Commands, level = 2): string[] {
		const lines: string[] = []
		for (const [cmd, cmdInfo] of Object.entries(commands ?? {})) {
			if (cmdInfo.hidden) continue
			lines.push(`\n${'#'.repeat(level)} ${cmd}\n`)
			if (typeof cmdInfo === 'object' && cmdInfo !== null) {
				if ('desc' in cmdInfo && cmdInfo.desc) lines.push(`${cmdInfo.desc}\n`)
				if ('flags' in cmdInfo && cmdInfo.flags) {
					lines.push(`${'#'.repeat(level + 1)} Options (${cmd})\n`)
					lines.push(...this.#renderFlags(cmdInfo.flags))
				}
				if ('positionals' in cmdInfo && cmdInfo.positionals) {
					lines.push(...this.#renderPositionals(cmdInfo.positionals, level + 1))
				}
				if ('commands' in cmdInfo && cmdInfo.commands && Object.keys(cmdInfo.commands).length) {
					lines.push(`${'#'.repeat(level + 1)} Subcommands (${cmd})\n`)
					lines.push(...this.#renderCommands(cmdInfo.commands, level + 1))
				}
				if ('examples' in cmdInfo && cmdInfo.examples)
					lines.push(...this.#renderExamples(cmdInfo.examples, level + 1))
				if ('more' in cmdInfo && cmdInfo.more) lines.push(...this.#renderMore(cmdInfo.more, level + 1))
			}
		}
		return lines
	}

	/**
	 * Retrieves and processes documentation data from the given ClippiumData input.
	 *
	 * @param   {ClippiumData}    input - The ClippiumData object that contains the documentation data.
	 * @param   {DocsConfig}      opts  - Optional configuration for the documentation.
	 * @returns {Promise<string>}       A promise that resolves to a string representing the processed documentation.
	 */
	async getDocs(input: ClippiumData, opts?: DocsConfig) {
		const lines: string[] = []
		const level = opts?.heading ?? 1
		lines.push(`${'#'.repeat(level)} ${input.name || 'CLI'} documentation\n`)
		if (input.desc) lines.push(`${input.desc}\n`)

		if (input.flags && Object.keys(input.flags).length > 0) {
			lines.push(`\n${'#'.repeat(level + 1)} Options\n`)
			lines.push(...this.#renderFlags(input.flags))
		}

		if (input.positionals && Object.keys(input.positionals).length > 0)
			lines.push(...this.#renderPositionals(input.positionals, level + 1))

		if (input.commands && Object.keys(input.commands).length > 0) {
			lines.push(`\n${'#'.repeat(level + 1)} Commands\n`)
			lines.push(...this.#renderCommands(input.commands, level + 2))
		}

		if (input.examples) lines.push(...this.#renderExamples(input.examples, level + 1))
		lines.push(...this.#renderMore(input.more, level + 1))

		return lines.join('\n')
	}
}

export const markdownDocsPlugin = createPlugin({
	docs: {
		flags: {
			heading: {
				type: 'choices',
				desc: 'Heading level',
				default: 1,
				choices: [1, 2, 3, 4, 5, 6] as const,
			},
		},
		fn: async ({ input, flags }) => {
			return await new Markdown().getDocs(input, { heading: flags.heading })
		},
	},
})
