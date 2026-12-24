import { describe, expect, it } from 'vitest'

import { setPluginsData } from './data'
import { createPlugin } from './plugin'

describe('setPluginsData', () => {
	it('builds convert and docs commands from plugins', () => {
		const plugins = {
			demo: createPlugin({
				desc: 'Demo plugin',
				docs: { fn: async () => 'docs' },
				convert: {
					toData: {
						flags: {
							option: {
								type: 'string',
								desc: 'Option',
							},
						},
						fn: async () => ({ name: 'demo' }),
					},
					fromData: {
						fn: async ({ input }) => JSON.stringify(input),
					},
				},
			}),
		}

		const data = setPluginsData(plugins)
		expect(data.convert.commands?.demo.commands?.['to-data']).toBeDefined()
		expect(data.convert.commands?.demo.commands?.['from-data']).toBeDefined()
		expect(data.convert.commands?.demo.commands?.['to-data-schema']).toBeDefined()
		expect(data.docs.commands?.demo).toBeDefined()
		expect(data.convert.commands?.demo.commands?.['to-data'].flags).toMatchObject({
			option: {
				type: 'string',
				desc: 'Option',
			},
		})
	})

	it('reuses cached plugin data', () => {
		const plugins = {
			empty: createPlugin({}),
		}
		expect(setPluginsData(plugins)).toBe(setPluginsData(plugins))
	})

	it('ignores plugins without convert or docs', () => {
		const data = setPluginsData({ empty: createPlugin({}) })
		expect(data.convert.commands).toBeUndefined()
		expect(data.docs.commands).toBeUndefined()
	})
})
