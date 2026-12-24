import arg from 'arg'
import minimist from 'minimist'
import mri from 'mri'
import nopt from 'nopt'
import yargs from 'yargs-parser'
import { parseArgs } from 'node:util'

import { getBench } from './_super'
import { ParserArgv } from '../../core/src/parser/core'

const args = ['-b', '--bool', '--meep', '--multi=baz']

export const get = async () =>
	getBench({
		name: 'PARSER(s)',
		add: {
			'node:util parseArgs': () =>
				parseArgs({
					args,
					allowPositionals: true,
					options: {
						bool: { type: 'boolean', short: 'b' },
						meep: { type: 'boolean' },
						multi: { type: 'string' },
					},
				}),
			arg: () =>
				arg(
					{
						'--bool': Boolean,
						'-b': '--bool',
						'--meep': Boolean,
						'--multi': String,
					},
					{ argv: args },
				),
			mri: () => mri(args),
			'yargs-parser': () => yargs(args),
			minimist: () => minimist(args),
			nopt: () =>
				nopt(
					{
						bool: Boolean,
						meep: Boolean,
						multi: String,
					},
					{ b: 'bool' },
					args,
				),
			'clippium-parser': () => new ParserArgv(args).run(),
		},
	})
