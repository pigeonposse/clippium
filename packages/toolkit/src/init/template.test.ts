import { describe, expect, it } from 'vitest'

import { getInitFiles, TEMPLATES } from './template'

describe('getInitFiles', () => {
	it('generates a JavaScript project', () => {
		const files = getInitFiles({
			name: 'my-cli',
			template: TEMPLATES.js,
		})

		expect(files.map(f => f.path)).toEqual(['package.json', 'src/index.js', 'src/bin.js'])

		const pkg = JSON.parse(files[0]!.content)
		expect(pkg).toMatchObject({
			name: 'my-cli',
			type: 'module',
			main: './src/index.js',
			bin: { 'my-cli': './src/bin.js' },
			dependencies: { clippium: 'latest' },
		})
	})

	it('generates a TypeScript project', () => {
		const files = getInitFiles({
			name: 'my-cli',
			template: TEMPLATES.ts,
		})

		expect(files.map(f => f.path)).toEqual(['package.json', 'src/index.ts', 'src/bin.ts', 'tsconfig.json'])

		const pkg = JSON.parse(files[0]!.content)
		expect(pkg.main).toBe('./dist/index.js')
		expect(pkg.scripts.build).toBe('tsc -p tsconfig.json')
		expect(pkg.bin['my-cli']).toBe('./dist/bin.js')
		expect(files[1]!.content).toContain('export default cli')
		expect(files[2]!.content).toContain("from './index.js'")
	})

	it('uses the provided version', () => {
		const files = getInitFiles({
			name: 'my-cli',
			version: '2.3.4',
			template: TEMPLATES.ts,
		})
		const pkg = JSON.parse(files[0]!.content)
		expect(pkg.version).toBe('2.3.4')
		expect(files[1]!.content).toContain('"version": "2.3.4"')
	})

	it('embeds converted data', () => {
		const files = getInitFiles({
			name: 'my-cli',
			description: 'Converted CLI',
			template: TEMPLATES.ts,
			data: {
				desc: 'Converted description',
				flags: {
					verbose: {
						type: 'boolean',
						desc: 'Verbose',
					},
				},
			},
		})

		const pkg = JSON.parse(files[0]!.content)
		expect(pkg.description).toBe('Converted CLI')
		expect(files[1]!.content).toContain('"verbose"')
		expect(files[1]!.content).toContain('"help"')
	})
})
