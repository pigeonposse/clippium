import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { ts, tsPlugin, TypeScript } from '.'

import type { ClippiumData } from 'clippium'

let dir: string

const typesFile = () => join(dir, 'types.ts')
const tsconfigFile = () => join(dir, 'tsconfig.json')

const source = `
export enum Color {
	Red,
	Blue,
}

export type Config = {
	/** @description Name of the CLI */
	name: string
	/** @default 3 */
	count?: number
	/** @default true */
	verbose: boolean
	mode: 'a' | 'b'
	maybe?: 'x' | 'y'
	list: string[]
	nested: { a: number }
	color: Color
	/** @default 'fast' */
	speed?: string
	unknownValue: unknown
}
`

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), 'clippium-toolkit-ts-'))
	await writeFile(
		tsconfigFile(),
		JSON.stringify(
			{
				compilerOptions: {
					strict: true,
					target: 'ES2022',
					module: 'ESNext',
					moduleResolution: 'Bundler',
					skipLibCheck: true,
				},
				include: ['*.ts'],
			},
			null,
			2,
		),
	)
	await writeFile(typesFile(), source)
})

afterAll(async () => {
	await rm(dir, {
		recursive: true,
		force: true,
	})
})

const convert = () =>
	new TypeScript().convertToData(typesFile(), {
		type: 'Config',
		tsconfig: tsconfigFile(),
	})

describe('TypeScript.convertToData', () => {
	it('converts primitive properties to flags', async () => {
		const { flags } = await convert()

		expect(flags?.name).toEqual({
			desc: 'Name of the CLI',
			required: true,
			choices: undefined,
			default: undefined,
			type: 'string',
		})
		expect(flags?.verbose).toMatchObject({
			desc: 'verbose flag',
			type: 'boolean',
			default: true,
		})
	})

	it('marks optional properties as not required', async () => {
		const { flags } = await convert()
		expect(flags?.count?.required).toBeUndefined()
		expect(flags?.speed?.required).toBeUndefined()
	})

	it('converts number defaults', async () => {
		const { flags } = await convert()
		expect(flags?.count).toMatchObject({
			type: 'number',
			default: 3,
		})
	})

	it('converts string defaults', async () => {
		const { flags } = await convert()
		expect(flags?.speed).toMatchObject({
			type: 'string',
			default: 'fast',
		})
	})

	it('converts literal unions to choices', async () => {
		const { flags } = await convert()
		expect(flags?.mode).toMatchObject({
			type: 'choices',
			choices: ['a', 'b'],
			required: true,
		})
	})

	it('converts optional literal unions to choices', async () => {
		const { flags } = await convert()
		expect(flags?.maybe).toMatchObject({
			type: 'choices',
			choices: ['x', 'y'],
		})
		expect(flags?.maybe?.required).toBeUndefined()
	})

	it('converts arrays and objects', async () => {
		const { flags } = await convert()
		expect(flags?.list?.type).toBe('array')
		expect(flags?.nested?.type).toBe('object')
	})

	it('converts enums to choices', async () => {
		const { flags } = await convert()
		expect(flags?.color).toMatchObject({
			type: 'choices',
			choices: ['Red', 'Blue'],
		})
	})

	it('ignores unsupported types', async () => {
		const { flags } = await convert()
		expect(flags).not.toHaveProperty('unknownValue')
	})

	it('throws for non string input', async () => {
		await expect(
			new TypeScript().convertToData(1 as never, {
				type: 'Config',
				tsconfig: tsconfigFile(),
			}),
		).rejects.toThrow('Invalid input. Must be a string')
	})

	it('throws when the type is not an object', async () => {
		await writeFile(join(dir, 'primitive.ts'), 'export type Primitive = string')
		await expect(
			new TypeScript().convertToData(join(dir, 'primitive.ts'), {
				type: 'Primitive',
				tsconfig: tsconfigFile(),
			}),
		).rejects.toThrow('Type must be an object')
	})
})

describe('TypeScript.convertFromData', () => {
	const data: ClippiumData = {
		name: 'my-cli',
		flags: {
			verbose: {
				type: 'boolean',
				desc: 'Verbose',
			},
		},
	}

	it('generates a TypeScript type', async () => {
		const res = await new TypeScript().convertFromData(data, {})
		expect(res).toMatch(/^export type ClippiumData = /)
		expect(res).toContain('name: string;')
		expect(res).toContain('verbose: {')
	})

	it('uses a custom type name', async () => {
		const res = await new TypeScript().convertFromData(data, { type: 'Config' })
		expect(res).toMatch(/^export type Config = /)
	})

	it('generates literal types with asConst', async () => {
		const res = await new TypeScript().convertFromData(data, { asConst: true })
		expect(res).toContain('name: "my-cli";')
		expect(res).toContain('type: "boolean";')
	})
})

describe('ts plugins', () => {
	it('exposes an instance', () => {
		expect(ts).toBeInstanceOf(TypeScript)
	})

	it('exposes plugin flags', () => {
		expect(tsPlugin.convert?.toData?.flags?.type).toMatchObject({
			type: 'string',
			required: true,
		})
		expect(tsPlugin.convert?.fromData?.flags?.type).toMatchObject({
			type: 'string',
			alias: ['t'],
		})
	})

	it('converts to data through the plugin', async () => {
		const fn = tsPlugin.convert?.toData?.fn
		expect(fn).toBeTypeOf('function')

		const res = await fn!({
			input: typesFile(),
			flags: {
				type: 'Config',
				tsconfig: tsconfigFile(),
			},
			utils: { parsedArgv: { _: [] } },
		} as never)
		expect(res.flags?.name?.type).toBe('string')
	})

	it('converts from data through the plugin', async () => {
		const fn = tsPlugin.convert?.fromData?.fn
		expect(fn).toBeTypeOf('function')

		const res = await fn!({
			input: { name: 'my-cli' },
			flags: {
				type: 'Custom',
				'as-const': true,
			},
			utils: { parsedArgv: { _: [] } },
		} as never)
		expect(res).toMatch(/^export type Custom = /)
	})
})
