import color from '@clippium/color'
import { Clippium } from 'clippium'
import { CreatiumCore } from 'creatium'
import { prompt, writeFile } from 'creatium/utils'

import { getAddSource } from './template'
import { name, version, coreName } from '../_shared/const'
import { askConversion } from '../_shared/convert-prompt'

import type { Plugins } from '../plugin'
import type { ClippiumData } from 'clippium'

type Commands = NonNullable<ClippiumData['commands']>

export const commandOptions = {
	desc: `Add a ${coreName} CLI instance`,
	flags: {
		name: {
			type: 'string',
			desc: 'Set CLI name',
			alias: ['n'],
		},
		desc: {
			type: 'string',
			desc: 'Set CLI description',
		},
		'project-version': {
			type: 'string',
			desc: 'Set CLI version',
		},
		output: {
			type: 'string',
			desc: 'Set CLI output file',
			alias: ['o'],
		},
		from: {
			type: 'string',
			desc: 'Generate the CLI data with a converter (schema, openapi, type, esm, ...)',
		},
		input: {
			type: 'string',
			desc: 'Input file, URL or content used by the converter',
			alias: ['i'],
		},
		type: {
			type: 'string',
			desc: 'TypeScript type name (for the type converter)',
		},
		tsconfig: {
			type: 'string',
			desc: 'TypeScript config file (for the type converter)',
		},
		export: {
			type: 'string',
			desc: 'Exported function name (for the esm converter)',
		},
		'non-interactive': {
			type: 'boolean',
			desc: 'Do not prompt; use flags, detected data and defaults',
		},
	},
	examples: [
		{
			value: '$0 -n my-cli -o ./my-cli.js',
			desc: 'Add a CLI to "./my-cli.js"',
		},
	],
} satisfies Commands[number]

type FnData<T extends ClippiumData> = Parameters<Clippium<T>['fn']>[0]

export class Add {
	#fnData
	#plugins

	constructor(data: FnData<ClippiumData>, plugins: Plugins = {}) {
		this.#fnData = data as FnData<ClippiumData & typeof commandOptions>
		this.#plugins = plugins
	}

	async generate() {
		const { flags } = this.#fnData

		const data = await askConversion({
			plugins: this.#plugins,
			answers: {
				from: flags.from,
				input: flags.input,
				type: flags.type,
				tsconfig: flags.tsconfig,
				export: flags.export,
				nonInteractive: flags['non-interactive'],
			},
		})
		const nonInteractive = !!flags['non-interactive']
		const dataName = flags.name || data?.name
		const dataDesc = flags.desc ?? data?.desc
		const dataVersion = flags['project-version'] || data?.version

		if (nonInteractive && !dataName) throw new Error('Name is required. Use the --name flag')

		const creatium = new CreatiumCore({
			name: name + '-add',
			version,
			updater: false,
			cache: true,
			onCancel: async () => {
				prompt.cancel(color.red('Canceled 💔'))
				throw new Error('Canceled')
			},
			prompt: {
				welcome: {
					type: 'void',
					desc: 'Welcome message',
					fn: () =>
						prompt.box({
							value: `${commandOptions.desc} ✨\n`,
							opts: {
								borderStyle: 'none',
								textColor: v => color.dim(v),
							},
						}),
				},
				name: {
					type: 'name',
					promptMsg: commandOptions.flags.name.desc,
					placeholderValue: dataName || 'my-cli',
					desc: commandOptions.flags.name.desc,
				},
				desc: {
					type: 'text',
					placeholderValue: dataDesc || 'My CLI description',
					promptMsg: commandOptions.flags.desc.desc,
					desc: commandOptions.flags.desc.desc,
				},
				projectVersion: {
					type: 'text',
					placeholderValue: dataVersion || '0.0.1',
					promptMsg: commandOptions.flags['project-version'].desc,
					desc: commandOptions.flags['project-version'].desc,
				},
				output: {
					type: 'path',
					pathType: 'file',
					exists: false,
					promptMsg: commandOptions.flags.output.desc,
					desc: commandOptions.flags.output.desc,
				},
			},
		})

		const res = await creatium.build(
			nonInteractive
				? {
						name: dataName!,
						desc: dataDesc || 'A CLI application built with Clippium',
						projectVersion: dataVersion || '0.0.1',
						output: flags.output || `./src/${dataName}.ts`,
					}
				: {
						...(flags.name ? { name: flags.name } : {}),
						...(flags.desc !== undefined ? { desc: flags.desc } : {}),
						...(flags['project-version'] ? { projectVersion: flags['project-version'] } : {}),
						...(flags.output ? { output: flags.output } : {}),
					},
		)

		const sourceIndex = getAddSource({
			name: res.name || dataName || 'my-cli',
			desc: res.desc ?? dataDesc,
			version: res.projectVersion || dataVersion,
			data,
		})

		if (!res.output) throw new Error('Output directory not found')

		await writeFile(res.output, sourceIndex)

		creatium.outro()
	}
}
