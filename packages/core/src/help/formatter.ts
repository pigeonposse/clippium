import { ClippiumData, FLAG } from '../_shared/data'

const defaultStrings = {
	flagsTitle: 'Flags:',
	commandsTitle: 'Commands:',
	command: '<command>',
	flags: '[...flags]',
	positionalsTitle: 'Positionals:',
	examplesTitle: 'Examples:',
	required: '(required)',
	default: '[default: {value}]',
	deprecated: '[deprecated]',
	deprecatedReason: '[deprecated: {value}]',
	choices: '[choices: {values}]',
	group: '[group: {value}]',
	usage: 'Usage:',
	more: 'More information:',
}

type HelpFormatterStrings = typeof defaultStrings

export type HelpFormatterTheme = {
	title?: (value: string) => string
	bin?: (value: string) => string
	version?: (value: string) => string
	name?: (value: string) => string
	positionals?: (value: string) => string
	commands?: (value: string) => string
	flags?: (value: string) => string
	desc?: (value: string) => string
	examples?: (value: string) => string
	sectionTitle?: (value: string) => string
	sectionDesc?: (value: string) => string
	sectionsProps?: (value: string) => string
}

export type HelpFormatterConfig = {
	separator?: string
	/**
	 * Optional color/styling functions applied to help output
	 */
	theme?: HelpFormatterTheme
	/**
	 * Indent for sections
	 */
	indent?: string
	/**
	 * Strings to use
	 *
	 * @example
	 * {
	 *   flagsTitle       : 'Flags:',
	 *   commandsTitle    : 'Commands:',
	 * }
	 */
	strings?: Partial<HelpFormatterStrings>
}

type Flags = NonNullable<ClippiumData['flags']>

const DEFAULT_NAME = '$0'

export class HelpFormatter {
	settings: Required<Omit<HelpFormatterConfig, 'strings' | 'theme'>> & {
		strings: HelpFormatterStrings
		theme?: HelpFormatterTheme
	}

	constructor(settings: HelpFormatterConfig = {}) {
		this.settings = {
			indent: '  ',
			separator: '    ',
			...settings,
			strings: {
				...defaultStrings,
				...settings.strings,
			},
		}
	}

	#theme<K extends keyof HelpFormatterTheme>(key: K, value: string): string {
		const fn = this.settings.theme?.[key]
		return fn ? fn(value) : value
	}

	setInfo = ({ name, version, desc }: ClippiumData) => {
		const theme = this.settings.theme
		if (!theme)
			return `${name ? `${name} ` : ''}${version ? `(${version})` : ''}${desc ? `\n\n${desc}` : ''}`.trim()

		const [nameV, ...commands] = (name || DEFAULT_NAME).split(' ')
		const cmds = commands.map(command => this.#theme('commands', command)).join(' ')
		const nameColored = [this.#theme('title', ` ${nameV} `), cmds].filter(Boolean).join(' ')
		return `\n${nameColored} ${version ? this.#theme('version', `(${version})`) : ''}${desc ? `\n\n${this.#theme('desc', desc)}` : ''}`.trimEnd()
	}

	setMore = (data: ClippiumData) => {
		const { more } = data
		if (!more) return ''
		return [
			this.setTitle(this.settings.strings.more),
			more
				.split('\n')
				.map(line => `${this.settings.indent}${line}`.trimEnd())
				.join('\n'),
		].join('\n')
	}

	setUsage = (data: ClippiumData) => {
		const { name, positionals = {}, commands = {}, flags = {} } = data

		const positionalKeys = Object.keys(positionals)
		const commandKeys = Object.keys(commands)
		const flagKeys = Object.keys(flags)

		if (this.settings.theme) {
			const positionalUsage = positionalKeys.map(key => this.#theme('positionals', `<${key}>`)).join(' ')
			const commandUsage = commandKeys.length ? this.#theme('commands', this.settings.strings.command) : ''
			const FlagsUsage = flagKeys.length ? this.#theme('flags', this.settings.strings.flags) : ''
			const [first, ...rest] = (name || DEFAULT_NAME).split(' ')
			const nameColored = this.#theme('bin', first) + ' ' + rest.map(n => this.#theme('commands', n)).join(' ')
			const usageLine = [nameColored, commandUsage, positionalUsage, FlagsUsage]
				.filter(Boolean)
				.join(' ')
				.replace(/\s+/g, ' ')
			return `\n${this.#theme('sectionTitle', this.settings.strings.usage)} ${usageLine}`
		}

		const positionalUsage = positionalKeys.map(key => `<${key}>`).join(' ')

		const commandUsage = commandKeys.length ? this.settings.strings.command : ''
		const FlagsUsage = flagKeys.length ? this.settings.strings.flags : ''

		const usageLine = [name, commandUsage, positionalUsage, FlagsUsage]
			.filter(Boolean)
			.join(' ')
			.replace(/\s+/g, ' ')

		return `${this.settings.strings.usage} ${usageLine}`
	}

	setOptionValue = (key: keyof Flags, alias?: string[]) => {
		const aliases = alias?.map(a => `-${a}`).join(', ')
		return this.#theme('flags', `${aliases ? `${aliases}, ` : ''}--${key}`)
	}

	setDeprecatedBadge = (value: Flags[number]['deprecated']) => {
		const { deprecated: deprecatedTemplate, deprecatedReason: deprecatedReasonTemplate } = this.settings.strings

		return value
			? typeof value === 'string'
				? deprecatedReasonTemplate.replace('{value}', JSON.stringify(value))
				: deprecatedTemplate
			: undefined
	}

	setDefaultBadge = (value: Flags[number]['default']) => {
		const { default: defaultTemplate } = this.settings.strings
		return value !== undefined ? defaultTemplate.replace('{value}', JSON.stringify(value)) : undefined
	}

	setChoicesBadge = (value: (string | number)[]) => {
		const { choices } = this.settings.strings
		return value ? choices.replace('{values}', value.join(', ')) : undefined
	}

	setRequiredBadge = (value: Flags[number]['required']) => {
		const { required } = this.settings.strings
		return value ? required : undefined
	}

	#formatOption(key: string, option: Flags[number]) {
		const props = [
			this.setDeprecatedBadge(option.deprecated),
			this.setRequiredBadge(option.required),
			this.setDefaultBadge(option.default),
			option.type === FLAG.choices && 'choices' in option ? this.setChoicesBadge(option.choices) : undefined,
		]
			.filter(Boolean)
			.join(' ')
			.trim()

		return {
			value: this.setOptionValue(key, option.alias),
			desc: option.desc,
			props,
			group: option.group,
		}
	}

	#setRow(value: string, desc: string, extra?: string) {
		const descValue = this.#theme('sectionDesc', desc)
		const extraValue = extra ? this.#theme('sectionsProps', extra) : undefined
		return `${this.settings.indent}${value}${this.settings.separator}${descValue}${extraValue ? `${this.settings.separator}${extraValue}` : ''}`
	}

	setFlags = ({ flags = {} }: ClippiumData): string => {
		if (!Object.keys(flags).length) return ''

		const opts = Object.entries(flags)
			.map(([key, opt]) => (opt.hidden ? undefined : this.#formatOption(key, opt)))
			.filter(v => v !== undefined)
		if (!opts.length) return ''
		const maxVLength = Math.max(...opts.map(({ value: v }) => v.length))

		const maxDLength = Math.max(...opts.map(({ desc: d }) => d.length))
		const rendered = opts.map(({ value: v, desc: d, props: o, group }) => ({
			group: group || 'default',
			value: this.#setRow(v.padEnd(maxVLength, ' '), !o ? d : d.padEnd(maxDLength, ' '), o),
		}))

		const grouped = Object.groupBy(rendered, ({ group }) => group) as Record<string, typeof rendered>

		const res = Object.entries(grouped)
			.sort(([a], [b]) => {
				const getPriority = (group: string) => {
					if (group === 'default') return -1
					if (group === 'global') return 1
					return 0
				}
				return getPriority(a) - getPriority(b)
			})
			.flatMap(([group, entries]) => [
				this.setTitle(group === 'default' ? this.settings.strings.flagsTitle : group),
				...entries.map(({ value }) => value),
			])
		return res.join('\n')
	}

	setTitle = (title: string): string => {
		return `\n${this.#theme('sectionTitle', title)}\n`
	}

	setExamples = ({ examples = [], name = DEFAULT_NAME }: ClippiumData): string => {
		if (!examples.length) return ''

		const examplesR = examples.map(({ value, desc }) => ({
			value: value.replace(DEFAULT_NAME, name),
			desc,
		}))
		const maxLength = Math.max(...examplesR.map(k => k.value.length))
		const rendered = examplesR.map(e =>
			this.#setRow(this.#theme('examples', e.value.padEnd(maxLength, ' ')), e.desc),
		)
		return [this.setTitle(this.settings.strings.examplesTitle), ...rendered].join('\n')
	}

	setCommands = ({ commands = {} }: ClippiumData): string => {
		if (!Object.keys(commands).length) return ''
		const maxLength = Math.max(...Object.keys(commands).map(k => k.length))
		const rendered = Object.entries(commands)
			.map(([name, cmd]) =>
				cmd.hidden ? undefined : this.#setRow(this.#theme('commands', name.padEnd(maxLength, ' ')), cmd.desc),
			)
			.filter(Boolean)
		if (!rendered.length) return ''
		return [this.setTitle(this.settings.strings.commandsTitle), ...rendered].join('\n')
	}

	setPositionals = ({ positionals = {} }: ClippiumData): string => {
		if (!Object.keys(positionals).length) return ''
		const maxLength = Math.max(...Object.keys(positionals).map(k => k.length))
		const rendered = Object.entries(positionals)
			.map(([name, cmd]) =>
				cmd.hidden
					? undefined
					: this.#setRow(this.#theme('positionals', name.padEnd(maxLength, ' ')), cmd.desc),
			)
			.filter(Boolean)
		if (!rendered.length) return ''
		return [this.setTitle(this.settings.strings.positionalsTitle), ...rendered].join('\n')
	}

	/**
	 * Return a string with the formatted help message.
	 *
	 * @param   {ClippiumData} data - {ClippiumData} The data to format.
	 * @returns {string}            The formatted help message.
	 */
	setAll = (data: ClippiumData) => {
		const lines: string[] = []
		const normalizedData: ClippiumData = {
			...data,
			name: data.name || '$0',
		}

		const info = this.setInfo(normalizedData)
		if (info.trim() !== '') lines.push(info + '\n')

		lines.push(this.setUsage(normalizedData))
		lines.push(this.setPositionals(normalizedData))
		lines.push(this.setCommands(normalizedData))
		lines.push(this.setFlags(normalizedData))
		lines.push(this.setExamples(normalizedData))
		lines.push(this.setMore(normalizedData))

		return lines.filter(Boolean).join('\n')
	}
}
