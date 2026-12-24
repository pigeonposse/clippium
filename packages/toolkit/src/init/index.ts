import color from '@clippium/color'
import { CreatiumCore, INSTALLER, TEXT_EDITOR } from 'creatium'
import { prompt } from 'creatium/utils'

import { getInitFiles, TEMPLATES } from './template'
import { name, version, coreName } from '../_shared/const'
import { askConversion } from '../_shared/convert-prompt'

import type { Plugins } from '../plugin'
import type { Template } from './template'
import type { Clippium, ClippiumData } from 'clippium'

type Commands = NonNullable<ClippiumData['commands']>

const TEMP = TEMPLATES

export const initCommandOptions = {
	desc: `Create a new ${coreName} project`,
	flags: {
		name: {
			type: 'string',
			desc: 'Project name',
			alias: ['n'],
		},
		template: {
			type: 'choices',
			desc: 'Input directory',
			choices: Object.values(TEMP),
		},
		output: {
			type: 'string',
			desc: 'Output directory',
			alias: ['o'],
		},
		installer: {
			type: 'choices',
			desc: 'Manager for installing dependencies',
			choices: Object.values(INSTALLER),
		},
		openEditor: {
			type: 'choices',
			desc: 'Open editor',
			choices: Object.values(TEXT_EDITOR),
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
		desc: {
			type: 'string',
			desc: 'Project description',
		},
		'non-interactive': {
			type: 'boolean',
			desc: 'Do not prompt; use flags, detected data and defaults',
		},
	},
	examples: [
		{
			value: '$0 --name my-cli',
			desc: 'Prompt to create a new clippium CLI project named "my-cli"',
		},
	],
} satisfies Commands[number]

type FnData<T extends ClippiumData> = Parameters<Clippium<T>['fn']>[0]

export class Init {
	#fnData
	#plugins

	constructor(data: FnData<ClippiumData>, plugins: Plugins = {}) {
		this.#fnData = data as FnData<ClippiumData & typeof initCommandOptions>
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
		const dataDesc = flags.desc || data?.desc

		if (nonInteractive && !dataName) throw new Error('Name is required. Use the --name flag')

		const creatium = new CreatiumCore({
			name: name + '-init',
			version,
			updater: false,
			cache: true,
			prompt: {
				welcome: {
					type: 'void',
					desc: 'Welcome message',
					fn: () =>
						prompt.box({
							value: `${initCommandOptions.desc} ✨\n`,
							opts: {
								borderStyle: 'none',
								textColor: v => color.dim(v),
							},
						}),
				},
				name: {
					type: 'name',
					placeholderValue: dataName || 'my-cli',
				},
				template: {
					type: 'template',
					desc: 'Which language do you want to use?',
					options: {
						[TEMP.js]: {
							input: '',
							name: 'JavaScript',
						},
						[TEMP.ts]: {
							input: '',
							name: 'TypeScript',
						},
					},
				},
				output: { type: 'output' },
				...(nonInteractive
					? {}
					: {
							install: { type: 'install' },
							openEditor: { type: 'openEditor' },
						}),
			},
		})

		creatium.cancel = async () => {
			prompt.cancel(color.red('Creation canceled 💔'))
			throw new Error('Canceled')
		}

		const res = await creatium.build(
			(nonInteractive
				? {
						name: dataName!,
						template: flags.template || TEMP.ts,
						output: flags.output || `./${dataName}`,
					}
				: {
						...(flags.name ? { name: flags.name } : {}),
						...(flags.template ? { template: flags.template } : {}),
						...(flags.output ? { output: flags.output } : {}),
						...(flags.installer ? { install: flags.installer } : {}),
						...(flags.openEditor ? { openEditor: flags.openEditor } : {}),
					}) as never,
		)

		if (!res.output) throw new Error('Output directory not found')

		await creatium.copyDir({
			input: getInitFiles({
				name: res.name || dataName || 'my-cli',
				description: dataDesc,
				version: data?.version,
				template: (res.template || flags.template || TEMP.ts) as Template,
				data,
			}),
			output: res.output,
		})

		const installer = res.install || flags.installer
		const editor = res.openEditor || flags.openEditor

		if (installer && installer !== 'none')
			await creatium.install({
				installer,
				input: res.output,
			})

		if (editor && editor !== 'none')
			await creatium.openEditor({
				editor,
				input: res.output,
			})
		creatium.outro()
	}
}
