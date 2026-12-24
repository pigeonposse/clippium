import { prompt } from 'creatium/utils'

import { detectFormat } from './detect'
import { convertToData, getConverters } from '../convert/service'

import type { Plugins } from '../plugin'
import type { ClippiumData } from 'clippium'

export type ConversionAnswers = {
	from?: string
	input?: string
	type?: string
	tsconfig?: string
	export?: string
	/**
	 * Skip all prompts. Missing required values throw instead of asking.
	 */
	nonInteractive?: boolean
}

const isCancel = (value: unknown): value is symbol => prompt.isCancel(value)

const askText = async (message: string, placeholder?: string): Promise<string> => {
	const value = await prompt.text({
		message,
		placeholder,
	})
	if (isCancel(value)) throw new Error('Canceled')
	return value
}

const askSelect = async (message: string, options: string[]): Promise<string> => {
	const value = await prompt.select({
		message,
		options: options.map(option => ({
			value: option,
			label: option,
		})),
	})
	if (isCancel(value)) throw new Error('Canceled')
	return value as string
}

const summarize = (data: ClippiumData) => {
	const flags = Object.keys(data.flags ?? {}).length
	const commands = Object.keys(data.commands ?? {}).length
	return [
		data.name ? `Name: ${data.name}` : undefined,
		data.version ? `Version: ${data.version}` : undefined,
		data.desc ? `Description: ${data.desc}` : undefined,
		`Flags: ${flags}`,
		`Commands: ${commands}`,
	]
		.filter(Boolean)
		.join('\n')
}

/**
 * Ask the user how to obtain the Clippium data and convert it when needed.
 *
 * When `nonInteractive` is true no prompt is shown: explicit flags, auto-detection
 * and derived values are used, and missing required values throw.
 *
 * @param opts
 * @param opts.plugins
 * @param opts.answers
 */
export const askConversion = async (opts: {
	plugins: Plugins
	answers: ConversionAnswers
}): Promise<ClippiumData | undefined> => {
	const converters = getConverters(opts.plugins)
	if (!converters.length) return

	const { from, type, tsconfig, export: exportName } = opts.answers
	const nonInteractive = opts.answers.nonInteractive ?? false

	let input = opts.answers.input,
		converter = from
	if (!input) {
		if (nonInteractive) {
			if (!from) return
			throw new Error('Input is required. Use the -i,--input flag')
		}

		if (!from) {
			const use = await prompt.confirm({
				message: 'Do you want to import the CLI data from an existing file or URL?',
				initialValue: false,
			})
			if (isCancel(use)) throw new Error('Canceled')
			if (!use) return
		}

		input = await askText('Path, URL or content of the definition', './data.json')
	}

	const detected = await detectFormat(input).catch(() => undefined)

	if (!converter) {
		if (detected?.key && converters.includes(detected.key)) {
			converter = detected.key
			if (!nonInteractive) {
				const use = await prompt.confirm({
					message: `Detected "${detected.key}". Use this converter?`,
					initialValue: true,
				})
				if (isCancel(use)) throw new Error('Canceled')
				if (!use) converter = await askSelect('Select the input format', converters)
			}
		} else if (nonInteractive) {
			throw new Error(
				`Could not detect the input format. Use the --from flag. Available: ${converters.join(', ')}`,
			)
		} else converter = await askSelect('Select the input format', converters)
	}

	if (!converters.includes(converter))
		throw new Error(`Converter "${converter}" not found. Available: ${converters.join(', ')}`)

	if (converter === 'esm' && detected?.key === 'clippium')
		throw new Error(
			'This file exports Clippium data, not a function. Use the "clippium" converter or remove --from.',
		)

	if (converter === 'type' && detected?.key === 'clippium')
		throw new Error(
			'This file exports Clippium data, not a TypeScript type. Use the "clippium" converter or remove --from.',
		)

	if (converter === 'schema' && detected?.meta?.cliSchema) {
		if (nonInteractive)
			throw new Error(
				'This schema looks like it describes Clippium data, not a configuration schema. Use a real JSON Schema or import a Clippium data file.',
			)

		const proceed = await prompt.confirm({
			message:
				'This schema looks like it describes Clippium data. Continue converting it as a configuration schema?',
			initialValue: false,
		})
		if (isCancel(proceed)) throw new Error('Canceled')
		if (!proceed) return
	}

	const flags: Record<string, string> = {}

	if (tsconfig) flags.tsconfig = tsconfig

	if (converter === 'type') {
		const types = detected?.meta?.types ?? []

		if (type) flags.type = type
		else if (types.length === 1) flags.type = types[0]!
		else if (nonInteractive)
			throw new Error(
				types.length
					? `Type name is required. Use the --type flag. Available: ${types.join(', ')}`
					: 'Type name is required. Use the --type flag',
			)
		else if (types.length) flags.type = await askSelect('Select the TypeScript type', types)
		else flags.type = await askText('TypeScript type name', 'MyType')
	}

	if (converter === 'esm') {
		const exports = detected?.meta?.exports ?? []

		if (exportName) flags.name = exportName
		else if (exports.length === 1) flags.name = exports[0]!
		else if (nonInteractive)
			throw new Error(
				exports.length
					? `Export name is required. Use the --export flag. Available: ${exports.join(', ')}`
					: 'Export name is required. Use the --export flag',
			)
		else if (exports.length) flags.name = await askSelect('Select the exported function', exports)
		else flags.name = await askText('Exported function name', 'default')
	}

	// The data was already parsed during detection, avoid reading it twice.
	const data =
		converter === 'clippium' && detected?.data
			? detected.data
			: await convertToData({
					plugins: opts.plugins,
					key: converter,
					input,
					flags,
				})

	if (!nonInteractive) prompt.note(summarize(data), 'Detected data')
	return data
}
