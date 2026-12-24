import { defineData, getHelp, parse, parseAndValidate } from '../../core/src/index'

import { getBench } from './_super'

const data = defineData({
	name: 'bench-cli',
	version: '1.0.0',
	desc: 'Benchmark CLI',
	flags: {
		verbose: {
			type: 'boolean',
			desc: 'Verbose output',
			alias: ['v'],
		},
		config: {
			type: 'string',
			desc: 'Config file',
			alias: ['c'],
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
				out: {
					type: 'string',
					desc: 'Output directory',
					alias: ['o'],
				},
				target: {
					type: 'choices',
					desc: 'Build target',
					choices: ['dev', 'prod'],
					default: 'prod',
				},
			},
			positionals: {
				input: {
					type: 'string',
					desc: 'Entry file',
				},
			},
		},
		serve: {
			desc: 'Serve the project',
			flags: {
				port: {
					type: 'number',
					desc: 'Port',
					default: 3000,
				},
				open: {
					type: 'boolean',
					desc: 'Open browser',
				},
			},
		},
	},
})

const argv = ['build', 'src/index.ts', '--minify', '--out=dist', '--verbose', '--target=prod']
const helpArgv = ['build']

export const get = async () =>
	getBench({
		name: 'CORE',
		add: {
			parse: () =>
				parse({
					data,
					argv,
				}),
			'parse+validate': () =>
				parseAndValidate({
					data,
					argv,
				}),
			help: () =>
				getHelp({
					data,
					argv: helpArgv,
				}),
		},
	})
