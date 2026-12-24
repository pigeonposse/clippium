import { readClippiumDataFile } from '../../_shared/detect'
import { createPlugin } from '../../plugin'

/**
 * Converter that imports an existing Clippium data file without transforming it.
 */
export const clippiumDataPlugin = createPlugin({
	desc: 'Import existing Clippium data',
	convert: {
		toData: {
			flags: {
				type: {
					type: 'string',
					desc: 'Unused: kept for compatibility with other converters',
				},
			},
			fn: async ({ input }) => readClippiumDataFile(input),
		},
	},
})
