import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
	build: vi.fn(),
	outro: vi.fn(),
	writeFile: vi.fn(),
	cancel: vi.fn(),
	box: vi.fn(),
	ask: vi.fn(),
}))

vi.mock('creatium', () => ({
	CreatiumCore: class {
		build = mocks.build
		outro = mocks.outro
		cancel = mocks.cancel
		onCancel = mocks.cancel
	},
}))

vi.mock('creatium/utils', () => ({
	prompt: {
		cancel: mocks.cancel,
		box: mocks.box,
	},
	writeFile: mocks.writeFile,
}))

vi.mock('../_shared/convert-prompt', () => ({ askConversion: mocks.ask }))

import { Add } from './index'

const makeData = (flags: Record<string, unknown> = {}) =>
	({
		flags,
		positionals: {},
		commands: {},
		utils: {
			data: {},
			config: {},
			getHelp: () => '',
			getVersion: () => undefined,
			argv: [],
			parsedArgv: { _: [] },
		},
	}) as never

const plugins = { fake: { convert: { toData: { fn: vi.fn() } } } } as never

beforeEach(() => {
	vi.clearAllMocks()
	mocks.build.mockResolvedValue({
		name: 'my-cli',
		desc: 'My CLI',
		projectVersion: '1.0.0',
		output: '/tmp/my-cli.ts',
	})
})

describe('Add', () => {
	it('writes a CLI source file without conversion', async () => {
		mocks.ask.mockResolvedValue(undefined)
		await new Add(makeData(), plugins).generate()

		expect(mocks.ask).toHaveBeenCalled()
		expect(mocks.writeFile).toHaveBeenCalledWith('/tmp/my-cli.ts', expect.stringContaining('"name": "my-cli"'))
		expect(mocks.outro).toHaveBeenCalled()
	})

	it('embeds converted data in the source file', async () => {
		mocks.ask.mockResolvedValue({
			name: 'converted',
			flags: {
				verbose: {
					type: 'boolean',
					desc: 'Verbose',
				},
			},
		})

		await new Add(
			makeData({
				from: 'fake',
				input: './data.json',
			}),
			plugins,
		).generate()

		const source = mocks.writeFile.mock.calls[0]![1] as string
		expect(source).toContain('"verbose"')
		expect(source).toContain('"help"')
	})

	it('uses flags and derives the output in non interactive mode', async () => {
		mocks.ask.mockResolvedValue(undefined)
		await new Add(
			makeData({
				name: 'my-cli',
				'non-interactive': true,
			}),
			plugins,
		).generate()

		expect(mocks.build).toHaveBeenCalledWith({
			name: 'my-cli',
			desc: 'A CLI application built with Clippium',
			projectVersion: '0.0.1',
			output: './src/my-cli.ts',
		})
		expect(mocks.writeFile).toHaveBeenCalledWith('/tmp/my-cli.ts', expect.stringContaining('"name": "my-cli"'))
	})

	it('uses data values in non interactive mode', async () => {
		mocks.ask.mockResolvedValue({
			name: 'from-data',
			desc: 'Data description',
			version: '2.0.0',
			flags: {},
		})
		await new Add(makeData({ 'non-interactive': true }), plugins).generate()

		expect(mocks.build).toHaveBeenCalledWith({
			name: 'from-data',
			desc: 'Data description',
			projectVersion: '2.0.0',
			output: './src/from-data.ts',
		})
	})

	it('requires a name in non interactive mode', async () => {
		mocks.ask.mockResolvedValue(undefined)
		await expect(new Add(makeData({ 'non-interactive': true }), plugins).generate()).rejects.toThrow(
			'Name is required. Use the --name flag',
		)
	})

	it('does not write when the output is missing', async () => {
		mocks.build.mockResolvedValue({
			name: 'my-cli',
			desc: 'My CLI',
		})
		mocks.ask.mockResolvedValue(undefined)

		await expect(new Add(makeData(), plugins).generate()).rejects.toThrow('Output directory not found')
		expect(mocks.writeFile).not.toHaveBeenCalled()
	})
})
