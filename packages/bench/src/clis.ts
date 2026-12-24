import cac from 'cac'
import { defineCommand, runMain } from 'citty'
import { Cli, Command as ClipanionCommand, Option } from 'clipanion'
import { Command } from 'commander'
import meow from 'meow'
import sade from 'sade'
import yargs from 'yargs'

import { getBench } from './_super'
import { parse, defineData, validate, withValidation } from '../../core/src/index'

const args = ['convert', './src/index.js', '-b', '--bool', '--meep', '--multi=baz']
const data = defineData({
	commands: {
		convert: {
			desc: 'Convert command',
			positionals: {
				input: {
					type: 'string',
					desc: 'Input file',
					alias: ['i'],
				},
			},
		},
	},
	flags: {
		bool: {
			desc: 'Boolean flag',
			type: 'boolean',
			alias: ['b'],
		},
		meep: {
			desc: 'Meep flag',
			type: 'boolean',
		},
		multi: {
			desc: 'Multi flag',
			type: 'string',
		},
	},
})
export const get = async () =>
	getBench({
		name: 'CLI',
		add: {
			clippium: () => {
				const res = parse({
					argv: args,
					data: data,
				})
				return res
			},
			'clippium-with-validation': () => {
				const dataWvalidation = withValidation(data)
				const parsed = parse({
					argv: args,
					data: dataWvalidation,
				})
				const validated = validate({
					data: dataWvalidation,
					parsed,
				})
				return validated
			},
			citty: () => {
				const main = defineCommand({
					meta: {
						name: 'cli',
						version: '0.0.1',
					},
					subCommands: {
						convert: {
							args: {
								input: {
									type: 'string',
									required: false,
								},
								bool: { type: 'boolean' },
								meep: { type: 'boolean' },
								multi: { type: 'string' },
							},
						},
					},
					args: {
						input: {
							type: 'string',
							required: false,
						},
						bool: { type: 'boolean' },
						meep: { type: 'boolean' },
						multi: { type: 'string' },
					},
					run: () => {
						// nothing
					},
				})
				runMain(main)
			},

			yargs: () =>
				yargs(args)
					.command('convert <input>', 'Convert command')
					.option('bool', {
						type: 'boolean',
						alias: 'b',
					})
					.option('meep', { type: 'boolean' })
					.option('multi', { type: 'string' })
					.parse(),

			commander: () => {
				const program = new Command()

				program
					.name('cli')
					.command('convert <input>')
					.option('-b, --bool', 'Boolean flag')
					.option('--meep', 'Meep flag')
					.option('--multi <value>', 'Multi flag')
					.action(() => {
						// nothing
					})
				program.exitOverride() // prevent process.exit
				program.parse(args, { from: 'user' })
			},

			sade: () => {
				const cli = sade('cli')
					.command('convert <input>')
					.option('--bool, -b', 'Boolean flag')
					.option('--meep', 'Meep flag')
					.option('--multi', 'Multi flag')
					.action(() => {
						// nothing
					})

				cli.parse(['node', 'fake-file.js', ...args])
				return cli
			},

			cac: () => {
				const cli = cac('cli')
				cli.command('convert <input>', 'Convert command')
					.option('--bool, -b', 'Boolean flag')
					.option('--meep', 'Meep flag')
					.option('--multi <value>', 'Multi flag')
					.action(() => {
						// nothing
					})
				cli.parse(['node', 'cli', ...args], { run: false })
			},

			clipanion: async () => {
				class ConvertCommand extends ClipanionCommand {
					static paths = [['convert']]
					input = Option.String()
					bool = Option.Boolean('-b,--bool')
					meep = Option.Boolean('--meep')
					multi = Option.String('--multi')
					async execute() {
						// nothing
					}
				}
				const cli = new Cli({ binaryName: 'cli' })
				cli.register(ConvertCommand)
				await cli.run(args)
			},

			meow: () => {
				const data = meow(
					`
				Usage
				  $ cli convert <input>

				Options
				  --bool      Boolean flag
				  --meep      Meep flag
				  --multi     Multi flag
				`,
					{
						argv: args,
						importMeta: import.meta,
						flags: {
							bool: { type: 'boolean' },
							meep: { type: 'boolean' },
							multi: { type: 'string' },
						},
					},
				)
				return data
				// cli.showHelp()
			},
		},
	})
