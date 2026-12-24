import color from '@clippium/color'
import { formatter } from '@clippium/preset-colored'
import { Clippium } from 'clippium'

import { getNext } from './_shared/array'
import { findAndImport } from './_shared/file'
import { Add } from './add'
import type { Config } from './config'
import { Converter } from './convert'
import { clippiumDataPlugin } from './convert/clippium'
import { esmFnPlugin } from './convert/esm'
import { graphqlPlugin } from './convert/graphql'
import { openapiPlugin } from './convert/openapi'
import { postmanPlugin } from './convert/postman'
import { schemaPlugin } from './convert/schema'
import { tsPlugin } from './convert/ts'
import { convertCommand, data, setPluginsData, validaConfigFiles } from './data'
import { Docs } from './docs'
import { markdownDocsPlugin } from './docs/md'
import { Init } from './init'

import type { AnyPlugin } from './plugin'

export * from './plugin'
export { convertFromData, convertToData, getConverters } from './convert/service'
export { Add } from './add'
export { Converter } from './convert'
export { Docs } from './docs'
export { Init } from './init'
export { Markdown } from './docs/md'
export { GraphQL } from './convert/graphql'
export { OpenAPI } from './convert/openapi'
export { Postman } from './convert/postman'
export { TypeScript } from './convert/ts'
export { ESMFunctions } from './convert/esm'
export { JSONSchemaGeneric, JSONSchemaGneneric } from './convert/schema'

export type { Config } from './config'

/**
 * Defines and returns the provided configuration object.
 *
 * @template     C      - Must extend from Config.
 * @param    {C} config - The configuration object to define.
 * @returns  {C}        - Returns the provided configuration object.
 */

export const defineConfig = <C extends Config>(config: C): C => config

export const cli = new Clippium(data, {
	help: {
		formatter: formatter({
			title: color.cyan.inverse.bold,
			bin: color.cyan,
			version: color.cyan.dim.italic,
			name: color.bold,
			positionals: color.green.dim,
			commands: color.green,
			flags: color.yellow,
			desc: color.white.dim,
			examples: color.cyan,
			sectionTitle: color.white.bold.underline,
			sectionDesc: color.white.dim,
			sectionsProps: color.white.dim.italic,
		}),
	},
})

/**
 * The main function to run the CLI.
 *
 * @param   {string[]}      args - The argument vector array.
 * @returns {Promise<void>}      - Resolves when the function has finished.
 */
export const run = async (args: string[]) => {
	try {
		const parsedBase = cli.parse(args)
		const config = await findAndImport<Config>(
			parsedBase.flags.config ? [String(parsedBase.flags.config)] : validaConfigFiles,
		)
		const plugins = {
			...config?.plugin,
			openapi: openapiPlugin,
			postman: postmanPlugin,
			graphql: graphqlPlugin,
			esm: esmFnPlugin,
			schema: schemaPlugin,
			type: tsPlugin,
			clippium: clippiumDataPlugin,
			md: markdownDocsPlugin,
		} as { [k: string]: AnyPlugin }
		const pluginsData = setPluginsData(plugins)
		const currentCli = new Clippium(
			{
				...data,
				commands: {
					...data.commands,
					convert: {
						...data.commands.convert,
						...pluginsData.convert,
					},
					...(pluginsData.docs
						? {
								docs: {
									...data.commands.docs,
									...pluginsData.docs,
								},
							}
						: {}),
				},
			},
			cli.config,
		)

		currentCli.fn = async data => {
			const tokens = data.utils.parsedArgv._
			if (data.flags.help) console.log(currentCli.getHelp(args))
			else if (data.flags.version) console.log(currentCli.getVersion())
			else if (tokens[0] === 'convert') {
				const key = getNext(tokens, 'convert')
				const action = key ? getNext(tokens, key) : undefined
				if (!key || !action) return console.log(currentCli.getHelp(args))

				const converter = new Converter(plugins, data)
				if (action === convertCommand.toData) await converter.toData(key)
				else if (action === convertCommand.fromData) await converter.fromData(key)
				else if (action === convertCommand.toDataSchema) await converter.toDataSchema(key)
				else console.log(currentCli.getHelp(args))
			} else if (tokens[0] === 'docs') {
				const value = getNext(tokens, 'docs')
				if (!value) return console.log(currentCli.getHelp(args))
				const docs = new Docs(plugins, data)
				await docs.run(value)
			} else if (tokens[0] === 'init') {
				const create = new Init(data, plugins)
				await create.generate()
			} else if (tokens[0] === 'add') {
				const create = new Add(data, plugins)
				await create.generate()
			} else console.log(currentCli.getHelp(args))
		}

		await currentCli.run(args)
	} catch (err) {
		console.error(color.red(err instanceof Error ? err.message : 'Unknown error occurred'))
		process.exitCode = 1
	}
}
