import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
	confirm: vi.fn(),
	select: vi.fn(),
	text: vi.fn(),
	isCancel: (value: unknown) => typeof value === 'symbol',
	cancel: vi.fn(),
	note: vi.fn(),
}))

vi.mock('creatium/utils', () => ({ prompt: mocks }))

import { askConversion } from './convert-prompt'

import type { Plugins } from '../plugin'

const convert = vi.fn(async ({ input, flags }) => ({
	name: 'converted',
	flags: {
		[input]: {
			type: 'string',
			desc: String(flags?.type),
		},
	},
}))

const plugins = {
	schema: { convert: { toData: { fn: convert } } },
	openapi: { convert: { toData: { fn: convert } } },
	docs: { docs: { fn: async () => '' } },
} as unknown as Plugins

beforeEach(() => {
	vi.resetAllMocks()
	convert.mockClear()
})

describe('askConversion', () => {
	it('returns undefined when the user declines', async () => {
		mocks.confirm.mockResolvedValue(false)
		expect(
			await askConversion({
				plugins,
				answers: {},
			}),
		).toBeUndefined()
	})

	it('asks for the converter and input in interactive mode', async () => {
		mocks.confirm.mockResolvedValue(true)
		mocks.select.mockResolvedValue('schema')
		mocks.text.mockResolvedValue('./data.json')

		const data = await askConversion({
			plugins,
			answers: {},
		})

		expect(mocks.select).toHaveBeenCalledWith(
			expect.objectContaining({
				options: expect.arrayContaining([
					{
						value: 'schema',
						label: 'schema',
					},
					{
						value: 'openapi',
						label: 'openapi',
					},
				]),
			}),
		)
		expect(convert).toHaveBeenCalledWith(expect.objectContaining({ input: './data.json' }))
		expect(data?.name).toBe('converted')
	})

	it('uses the non interactive values without prompting', async () => {
		await askConversion({
			plugins,
			answers: {
				from: 'schema',
				input: './data.json',
			},
		})

		expect(mocks.confirm).not.toHaveBeenCalled()
		expect(mocks.select).not.toHaveBeenCalled()
		expect(mocks.text).not.toHaveBeenCalled()
		expect(convert).toHaveBeenCalled()
	})

	it('asks for the type name when using the type converter', async () => {
		mocks.confirm.mockResolvedValue(true)
		mocks.select.mockResolvedValue('type')
		mocks.text.mockResolvedValueOnce('./data.ts').mockResolvedValueOnce('MyType')
		await askConversion({
			plugins: {
				...plugins,
				type: plugins.schema,
			},
			answers: {},
		})

		expect(mocks.text).toHaveBeenCalledWith(expect.objectContaining({ message: 'TypeScript type name' }))
		expect(convert).toHaveBeenCalledWith(expect.objectContaining({ flags: { type: 'MyType' } }))
	})

	it('requires input in non interactive mode', async () => {
		await expect(
			askConversion({
				plugins,
				answers: {
					from: 'schema',
					nonInteractive: true,
				},
			}),
		).rejects.toThrow('Input is required. Use the -i,--input flag')
		expect(mocks.text).not.toHaveBeenCalled()
	})

	it('requires the type name in non interactive mode', async () => {
		await expect(
			askConversion({
				plugins: {
					...plugins,
					type: plugins.schema,
				},
				answers: {
					from: 'type',
					input: './data.ts',
					nonInteractive: true,
				},
			}),
		).rejects.toThrow('Type name is required. Use the --type flag')
	})

	it('throws for unknown converters', async () => {
		await expect(
			askConversion({
				plugins,
				answers: {
					from: 'nope',
					input: './data.json',
				},
			}),
		).rejects.toThrow('Converter "nope" not found')
	})

	it('throws when a prompt is canceled', async () => {
		mocks.confirm.mockResolvedValue(Symbol('cancel'))
		await expect(
			askConversion({
				plugins,
				answers: {},
			}),
		).rejects.toThrow('Canceled')
	})
})
