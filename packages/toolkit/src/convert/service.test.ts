import { describe, expect, it, vi } from 'vitest'

import {
	convertFromData,
	convertToData,
	getConverters,
	getDocsPlugin,
	getFromDataPlugin,
	getToDataPlugin,
} from './service'

import type { Plugins } from '../plugin'

const toData = vi.fn(async ({ input, flags }) => ({
	name: 'converted',
	flags: {
		[input]: {
			type: 'string',
			desc: String(flags?.type),
		},
	},
}))
const fromData = vi.fn(async () => 'export type Config = { name: string }')

const plugins = {
	schema: {
		convert: {
			toData: { fn: toData },
			fromData: { fn: fromData },
		},
	},
	docs: { docs: { fn: async () => '# docs' } },
} as unknown as Plugins

describe('convert service', () => {
	it('lists only plugins with a toData converter', () => {
		expect(getConverters(plugins)).toEqual(['schema'])
	})

	it('resolves toData and fromData handlers', () => {
		expect(getToDataPlugin(plugins, 'schema')).toBe(plugins.schema.convert?.toData)
		expect(getFromDataPlugin(plugins, 'schema')).toBe(plugins.schema.convert?.fromData)
		expect(getDocsPlugin(plugins, 'docs')).toBe(plugins.docs?.docs)
	})

	it('throws for unknown plugins or handlers', () => {
		expect(() => getToDataPlugin(plugins, 'nope')).toThrow('Plugin "nope" not found')
		expect(() => getToDataPlugin(plugins, 'docs')).toThrow('Plugin "docs" does not support toData conversion')
		expect(() => getFromDataPlugin(plugins, 'docs')).toThrow('Plugin "docs" does not support fromData conversion')
		expect(() => getDocsPlugin(plugins, 'schema')).toThrow('Plugin "schema" does not support docs')
	})

	it('passes input and flags to the converter', async () => {
		toData.mockClear()
		const res = await convertToData({
			plugins,
			key: 'schema',
			input: 'input.json',
			flags: { type: 'json' },
		})

		expect(toData).toHaveBeenCalledWith(
			expect.objectContaining({
				input: 'input.json',
				flags: { type: 'json' },
			}),
		)
		expect(res.name).toBe('converted')
	})

	it('passes the data to the fromData converter', async () => {
		fromData.mockClear()
		const data = { name: 'my-cli' }
		const res = await convertFromData({
			plugins,
			key: 'schema',
			input: data,
		})

		expect(fromData).toHaveBeenCalledWith(expect.objectContaining({ input: data }))
		expect(res).toBe('export type Config = { name: string }')
	})
})
