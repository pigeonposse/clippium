import { describe, expect, it } from 'vitest'

import { parseFunctionsTypescript, parseFunctionTypescript } from './ts'

const code = `
/**
 * Add two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} - Sum result
 */
export function add( a: number, b: number = 2 ): number {
	return a + b
}

/**
 * Configure
 * @param opts - Options object
 */
export const configure = ( opts: { a: number; b: string } ) => opts

/**
 * Default function
 */
export default ( value: string ) => value
`

describe('parseFunctionsTypescript', () => {
	it('parses function declarations with types, defaults and jsdoc', async () => {
		const functions = await parseFunctionsTypescript(code)
		expect(functions.find(f => f.name === 'add')).toEqual({
			name: 'add',
			params: [
				{
					name: 'a',
					tsType: 'number',
					jsDocType: 'number',
					description: '- First number',
					params: undefined,
					defaultValue: undefined,
				},
				{
					name: 'b',
					tsType: 'number',
					jsDocType: 'number',
					description: '- Second number',
					params: undefined,
					defaultValue: '2',
				},
			],
			returns: {
				tsType: 'number',
				jsDocType: 'number',
				description: 'Sum result',
			},
		})
	})

	it('extracts nested object properties', async () => {
		const functions = await parseFunctionsTypescript(code)
		const opts = functions.find(f => f.name === 'configure')?.params[0]

		expect(opts?.name).toBe('opts')
		expect(opts?.jsDocType).toBe('')
		expect(opts?.description).toBe('- Options object')
		expect(opts?.params).toEqual([
			{
				name: 'a',
				tsType: 'number',
			},
			{
				name: 'b',
				tsType: 'string',
			},
		])
	})

	it('extracts interface properties', async () => {
		const functions = await parseFunctionsTypescript(`
interface Options {
	a: number
	enabled?: boolean
}
export function withInterface( opts: Options ) {}
`)
		const opts = functions[0]?.params[0]

		expect(opts?.tsType).toBe('Options')
		expect(opts?.params).toEqual([
			{
				name: 'a',
				tsType: 'number',
			},
			{
				name: 'enabled',
				tsType: 'boolean | undefined',
			},
		])
	})

	it('parses default exported arrow functions', async () => {
		const functions = await parseFunctionsTypescript(code)
		const fn = functions.find(f => f.name === 'default')

		expect(fn?.params[0]).toMatchObject({
			name: 'value',
			tsType: 'string',
			jsDocType: undefined,
			description: undefined,
			defaultValue: undefined,
		})
	})

	it('leaves the return type undefined when it is inferred', async () => {
		const functions = await parseFunctionsTypescript('export function inferred( a: number ) { return a }')
		expect(functions[0]?.returns?.tsType).toBeUndefined()
	})

	it('keeps string default values as source text', async () => {
		const functions = await parseFunctionsTypescript("export function withDefault( value: string = 'hello' ) {}")
		expect(functions[0]?.params[0]?.defaultValue).toBe("'hello'")
	})

	it('filters by function name', async () => {
		const functions = await parseFunctionsTypescript(code, 'add')
		expect(functions).toHaveLength(1)
		expect(functions[0]?.name).toBe('add')
	})

	it('returns an empty list when there are no functions', async () => {
		expect(await parseFunctionsTypescript('const value: number = 1')).toEqual([])
	})

	it('throws for invalid syntax', async () => {
		const functions = await parseFunctionsTypescript('export function {')
		expect(functions).toEqual([])
	})
})

describe('parseFunctionTypescript', () => {
	it('returns the default function', async () => {
		const fn = await parseFunctionTypescript(code)
		expect(fn.name).toBe('default')
	})

	it('returns a function by name', async () => {
		const fn = await parseFunctionTypescript(code, 'add')
		expect(fn.name).toBe('add')
	})

	it('throws when the function is not found', async () => {
		await expect(parseFunctionTypescript(code, 'nope')).rejects.toThrow('Function "nope" not found in code')
	})
})
