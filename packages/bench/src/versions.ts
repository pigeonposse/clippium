import { parse as parse010 } from 'clippium-0-1-0'
import { parse as parse101 } from 'clippium-1-0-1'
import { parse as parse102 } from 'clippium-1-0-2'
import { parse as parse103 } from 'clippium-1-0-3'
import { parse as parse104 } from 'clippium-1-0-4'

import { getBench } from './_super'
import { defineData, parse } from 'clippium'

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
		name: 'CLI VERSIONS',
		add: {
			'clippium@1.0.5 (current)': () => parse({ argv: args, data }),
			'clippium@1.0.4': () => parse104({ argv: args, data }),
			'clippium@1.0.3': () => parse103({ argv: args, data }),
			'clippium@1.0.2': () => parse102({ argv: args, data }),
			'clippium@1.0.1': () => parse101({ argv: args, data }),
			'clippium@0.1.0': () => parse010({ argv: args, data }),
		},
	})
