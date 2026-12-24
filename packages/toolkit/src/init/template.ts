import { getCliData } from '../add/template'

import type { ClippiumData } from 'clippium'

export const TEMPLATES = {
	js: 'js',
	ts: 'ts',
} as const

export type Template = (typeof TEMPLATES)[keyof typeof TEMPLATES]

export type InitTemplateOptions = {
	name: string
	description?: string
	version?: string
	template: Template
	data?: ClippiumData
}

/**
 * Generate the files created by the `init` command.
 *
 * @param opts
 */
export const getInitFiles = (opts: InitTemplateOptions) => {
	const { name, template, data } = opts
	const description = opts.description || 'A CLI application built with Clippium'
	const version = opts.version || '0.0.1'
	const isJs = template === TEMPLATES.js
	const ext = isJs ? 'js' : 'ts'
	const outputBin = isJs ? `./src/bin.${ext}` : './dist/bin.js'

	const cliData = getCliData({
		name,
		desc: description,
		version,
		data,
	})

	const pkgContent = isJs
		? {
				name,
				description,
				version,
				type: 'module',
				main: `./src/index.${ext}`,
				bin: { [name]: outputBin },
				dependencies: { clippium: 'latest' },
				scripts: {
					dev: `node src/bin.${ext}`,
					start: `node src/bin.${ext}`,
				},
			}
		: {
				name,
				description,
				version,
				type: 'module',
				main: './dist/index.js',
				types: './dist/index.d.ts',
				bin: { [name]: outputBin },
				dependencies: { clippium: 'latest' },
				scripts: {
					dev: 'tsx src/bin.ts',
					build: 'tsc -p tsconfig.json',
					start: 'node dist/bin.js',
				},
				devDependencies: {
					'@types/node': 'latest',
					tsx: 'latest',
					typescript: 'latest',
				},
			}

	const sourceIndex = `import { Clippium } from 'clippium'

const cli = new Clippium( ${JSON.stringify(cliData, null, 2)} )

cli.fn = async ( { flags, utils } ) => {

	if ( flags.help ) return console.log( utils.getHelp() )
	if ( flags.version ) return console.log( utils.getVersion() )

	// Do something
}

export default cli
`

	const sourceBin = `#!/usr/bin/env node

import { hideBin } from 'clippium'
import cli from './index.js'
import process from 'node:process'

await cli.run( hideBin( process.argv ) )
`

	const files = [
		{
			path: 'package.json',
			content: JSON.stringify(pkgContent, null, 2),
		},
		{
			path: `src/index.${ext}`,
			content: sourceIndex,
		},
		{
			path: `src/bin.${ext}`,
			content: sourceBin,
		},
	]

	if (!isJs)
		files.push({
			path: 'tsconfig.json',
			content: JSON.stringify(
				{
					compilerOptions: {
						target: 'ES2022',
						module: 'NodeNext',
						moduleResolution: 'NodeNext',
						strict: true,
						declaration: true,
						outDir: 'dist',
						rootDir: 'src',
						skipLibCheck: true,
					},
					include: ['src/**/*'],
				},
				null,
				2,
			),
		})

	return files
}
