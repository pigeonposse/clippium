import { ClippiumData } from '../_shared/data'

type Flags = NonNullable<ClippiumData['flags']>
type Positionals = NonNullable<ClippiumData['positionals']>
type Commands = NonNullable<ClippiumData['commands']>
type CommandRes = {
	key: keyof Commands
	value: Commands[number]
	parents?: (keyof Commands)[]
}
type FlagRes = {
	key: keyof Flags
	value: Flags[number]
}
type PositionalRes = {
	key: keyof Positionals
	value: Positionals[number]
	parents?: (keyof Commands)[]
}

export class Finder<D extends ClippiumData> {
	#flagIndex?: Map<string, FlagRes>
	#commandIndex?: Map<string, CommandRes>
	#positionalIndex?: Map<string, PositionalRes>
	#hasNestedCommands?: boolean

	constructor(public data: D) {}

	#buildFlagIndex() {
		const index = new Map<string, FlagRes>()
		const visit = (data: ClippiumData) => {
			const flags = data.flags
			if (flags) {
				for (const key in flags) if (!index.has(key)) index.set(key, { key, value: flags[key] })
				for (const key in flags) {
					const flag = flags[key]
					if (!flag.alias) continue
					for (const alias of flag.alias) if (!index.has(alias)) index.set(alias, { key, value: flag })
				}
			}
			if (!data.commands) return
			for (const key in data.commands) visit(data.commands[key])
		}
		visit(this.data)
		return index
	}

	flag(filter: { key?: string }): FlagRes | undefined {
		const key = filter.key
		if (!key) return undefined

		const rootFlags = this.data.flags
		if (rootFlags) {
			if (key in rootFlags) return { key, value: rootFlags[key] }
			for (const flagKey in rootFlags) {
				const flag = rootFlags[flagKey]
				if (flag.alias?.includes(key)) return { key: flagKey, value: flag }
			}
		}

		if (!this.data.commands) return undefined
		this.#flagIndex ??= this.#buildFlagIndex()
		return this.#flagIndex.get(key)
	}

	#hasNestedCommandsValue() {
		if (this.#hasNestedCommands === undefined) {
			this.#hasNestedCommands = false
			const rootCommands = this.data.commands
			if (rootCommands) {
				for (const key in rootCommands) {
					if (rootCommands[key].commands) {
						this.#hasNestedCommands = true
						break
					}
				}
			}
		}
		return this.#hasNestedCommands
	}

	#buildCommandIndex() {
		const index = new Map<string, CommandRes>()
		const visit = (data: ClippiumData, parents?: (keyof Commands)[]) => {
			const commands = data.commands
			if (!commands) return
			for (const key in commands) {
				if (index.has(key)) continue
				index.set(key, {
					key,
					value: commands[key],
					...(parents ? { parents } : {}),
				})
			}
			for (const key in commands) {
				visit(commands[key], parents ? [...parents, key] : [key])
			}
		}
		visit(this.data)
		return index
	}

	command(filter: { key?: string | string[] }): CommandRes | undefined {
		const key = filter.key
		if (!key) return undefined
		if (Array.isArray(key)) return this.#findCommandByArgv(this.data, key)

		const rootCommands = this.data.commands
		if (rootCommands && key in rootCommands) return { key, value: rootCommands[key] }
		if (!this.#hasNestedCommandsValue()) return undefined

		this.#commandIndex ??= this.#buildCommandIndex()
		return this.#commandIndex.get(key)
	}

	#findCommandByArgv(data: ClippiumData, argv: string[], near?: boolean): CommandRes | undefined {
		let current = data,
			finalKey: keyof Commands = argv[0],
			lastValid: CommandRes | undefined

		const parents: CommandRes['parents'] = []

		for (let i = 0; i < argv.length; i++) {
			const key = argv[i]

			if (!current.commands || !current.commands[key]) {
				return near ? lastValid : undefined
			}

			current = current.commands[key]
			finalKey = key

			lastValid = {
				key: finalKey,
				value: current as Commands[number],
				parents: [...parents], // copy
			}

			if (i < argv.length - 1) parents.push(key)
		}

		return {
			key: finalKey,
			value: current as Commands[number],
			parents: parents,
		}
	}

	/**
	 * Similar to `command()`, but allows to find a command by its near
	 * key.
	 *
	 * For example, if you have a command named `existent-command`, and you
	 * call `nearCommand({ keys: ['command', 'non-existent-command'] })`, it will return the
	 * `existent-command` command.
	 *
	 * @param   {{ keys: string[] }}     filter      - An object with a `keys` property, which is an array of
	 *                                               strings to search for.
	 * @returns {CommandRes | undefined}             The command that matches the nearest key, or `undefined` if
	 *                                               no command is found.
	 */
	nearCommand(filter: { keys: string[] }): CommandRes | undefined {
		return this.#findCommandByArgv(this.data, filter.keys, true)
	}

	#buildPositionalIndex() {
		const index = new Map<string, PositionalRes>()
		const visit = (data: ClippiumData, parents?: (keyof Commands)[]) => {
			const positionals = data.positionals
			if (positionals) {
				for (const key in positionals) {
					if (index.has(key)) continue
					index.set(key, {
						key,
						value: positionals[key],
						...(parents ? { parents } : {}),
					})
				}
			}
			if (!data.commands) return
			for (const key in data.commands) {
				visit(data.commands[key], parents ? [...parents, key] : [key])
			}
		}
		visit(this.data)
		return index
	}

	positional(filter: { key?: string }): PositionalRes | undefined {
		const key = filter.key
		if (!key) return undefined

		const rootPositionals = this.data.positionals
		if (rootPositionals && key in rootPositionals) return { key, value: rootPositionals[key] }

		this.#positionalIndex ??= this.#buildPositionalIndex()
		return this.#positionalIndex.get(key)
	}
}
