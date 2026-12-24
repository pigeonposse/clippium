import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
	build: vi.fn(),
	copyDir: vi.fn(),
	install: vi.fn(),
	openEditor: vi.fn(),
	outro: vi.fn(),
	cancel: vi.fn(),
	ask: vi.fn(),
}))

vi.mock('creatium', () => ({
	CreatiumCore: class {
		build = mocks.build
		copyDir = mocks.copyDir
		install = mocks.install
		openEditor = mocks.openEditor
		outro = mocks.outro
		cancel = mocks.cancel
	},
	INSTALLER: {
		npm: 'npm',
		pnpm: 'pnpm',
	},
	TEXT_EDITOR: { vscode: 'vscode' },
}))

vi.mock('creatium/utils', () => ({
	prompt: {
		cancel: mocks.cancel,
		box: vi.fn(),
	},
}))

vi.mock('../_shared/convert-prompt', () => ({ askConversion: mocks.ask }))

import { Init } from './index'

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

const getFiles = () => {
	const call = mocks.copyDir.mock.calls[0]![0] as { input: { path: string; content: string }[] }
	return call.input
}

beforeEach(() => {
	vi.clearAllMocks()
	mocks.build.mockResolvedValue({
		name: 'my-cli',
		template: 'ts',
		output: '/tmp/my-cli',
	})
})

describe('Init', () => {
	it('copies the generated project files', async () => {
		mocks.ask.mockResolvedValue(undefined)
		await new Init(makeData(), plugins).generate()

		expect(mocks.copyDir).toHaveBeenCalled()
		const files = getFiles()
		expect(files.map(f => f.path)).toEqual(['package.json', 'src/index.ts', 'src/bin.ts', 'tsconfig.json'])
		const pkg = JSON.parse(files[0]!.content)
		expect(pkg.bin).toEqual({ 'my-cli': './dist/bin.js' })
	})

	it('embeds converted data in the generated project', async () => {
		mocks.ask.mockResolvedValue({
			flags: {
				verbose: {
					type: 'boolean',
					desc: 'Verbose',
				},
			},
		})

		await new Init(
			makeData({
				from: 'fake',
				input: './data.json',
			}),
			plugins,
		).generate()

		const files = getFiles()
		expect(files[1]!.content).toContain('"verbose"')
		expect(files[1]!.content).toContain('"help"')
	})

	it('calls the installer and editor when requested', async () => {
		mocks.build.mockResolvedValue({
			name: 'my-cli',
			template: 'js',
			output: '/tmp/my-cli',
			install: 'pnpm',
			openEditor: 'vscode',
		})
		mocks.ask.mockResolvedValue(undefined)

		await new Init(makeData(), plugins).generate()

		expect(mocks.install).toHaveBeenCalledWith({
			installer: 'pnpm',
			input: '/tmp/my-cli',
		})
		expect(mocks.openEditor).toHaveBeenCalledWith({
			editor: 'vscode',
			input: '/tmp/my-cli',
		})
	})

	it('uses defaults in non interactive mode', async () => {
		mocks.ask.mockResolvedValue(undefined)
		await new Init(
			makeData({
				name: 'my-cli',
				'non-interactive': true,
			}),
			plugins,
		).generate()

		expect(mocks.build).toHaveBeenCalledWith({
			name: 'my-cli',
			template: 'ts',
			output: './my-cli',
		})
	})

	it('uses data values in non interactive mode', async () => {
		mocks.ask.mockResolvedValue({
			name: 'from-data',
			desc: 'Data description',
			version: '2.0.0',
			flags: {},
		})
		await new Init(makeData({ 'non-interactive': true }), plugins).generate()

		expect(mocks.build).toHaveBeenCalledWith({
			name: 'from-data',
			template: 'ts',
			output: './from-data',
		})
	})

	it('requires a name in non interactive mode', async () => {
		mocks.ask.mockResolvedValue(undefined)
		await expect(new Init(makeData({ 'non-interactive': true }), plugins).generate()).rejects.toThrow(
			'Name is required. Use the --name flag',
		)
	})

	it('does not copy files without output', async () => {
		mocks.build.mockResolvedValue({
			name: 'my-cli',
			template: 'js',
		})
		mocks.ask.mockResolvedValue(undefined)

		await expect(new Init(makeData(), plugins).generate()).rejects.toThrow('Output directory not found')
		expect(mocks.copyDir).not.toHaveBeenCalled()
	})
})
