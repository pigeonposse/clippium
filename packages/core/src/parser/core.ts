export type ParsedArgv = {
	/**
	 * flags Options (ex: --name=value)
	 */
	[key: string]: string | boolean | string[]
	/**
	 * Commands & positional arguments
	 */
	_: string[]
}

const splitArgv = (input: string): string[] => {
	const args: string[] = []
	let current = ''
	let quote: string | undefined
	let started = false

	for (let i = 0; i < input.length; i++) {
		const code = input.charCodeAt(i)
		const char = input[i]

		if (quote) {
			if (char === quote) quote = undefined
			else if (code === 92 && i + 1 < input.length) {
				const next = input[++i]
				if (next === quote || next === '\\') current += next
				else current += `\\${next}`
			} else current += char
			continue
		}

		if (code === 34 || code === 39) {
			quote = char
			started = true
		} else if (code <= 32) {
			if (started) {
				args.push(current)
				current = ''
				started = false
			}
		} else if (code === 92 && i + 1 < input.length) {
			current += input[++i]
			started = true
		} else {
			current += char
			started = true
		}
	}

	if (started) args.push(current)

	return args
}

const isDigit = (code: number) => code >= 48 && code <= 57

const isValueToken = (value: string | undefined): value is string => {
	if (value === undefined) return false
	return value.charCodeAt(0) !== 45 || (value.length > 1 && isDigit(value.charCodeAt(1))) || value === '-'
}

export class ParserArgv {
	argv: string[]

	constructor(argv: string[] | string) {
		this.argv = typeof argv === 'string' ? splitArgv(argv) : argv
	}

	run(): ParsedArgv {
		const argv = this.argv
		const result: ParsedArgv = { _: [] } // Positional arguments
		let endOfOptions = false

		for (let i = 0; i < argv.length; i++) {
			const arg = argv[i]

			if (endOfOptions) {
				;(result._ as string[]).push(arg)
				continue
			}

			if (arg === '--') {
				endOfOptions = true
				continue
			}

			if (arg.charCodeAt(0) === 45 && arg.charCodeAt(1) === 45 && arg.length > 2) {
				// Long option: --name or --name=value
				const cleanArg = arg.substring(2)
				const eqIndex = cleanArg.indexOf('=')

				if (eqIndex > -1) result[cleanArg.substring(0, eqIndex)] = cleanArg.substring(eqIndex + 1)
				else if (isValueToken(argv[i + 1])) {
					// --name value
					result[cleanArg] = argv[i + 1]
					i++ // Consume the value
				}
				// --name (boolean flag)
				else result[cleanArg] = true
			} else if (arg.charCodeAt(0) === 45 && arg.length > 1 && !isDigit(arg.charCodeAt(1))) {
				// Short option(s): -f or -abc or -fvalue
				const cleanArg = arg.substring(1)
				const eqIndex = cleanArg.indexOf('=')

				if (eqIndex > -1) {
					// -n=value / -name=value
					result[cleanArg.substring(0, eqIndex)] = cleanArg.substring(eqIndex + 1)
				} else if (cleanArg.length === 1) {
					// Single short option: -f
					if (isValueToken(argv[i + 1])) {
						// -f value
						result[cleanArg] = argv[i + 1]
						i++ // Consume the value
					}
					// -f (boolean flag)
					else result[cleanArg] = true
				} else {
					// -abc (treat as multiple boolean flags)
					for (const char of cleanArg) result[char] = true
				}
			}
			// Positional argument
			else (result._ as string[]).push(arg)
		}

		return result
	}
}
