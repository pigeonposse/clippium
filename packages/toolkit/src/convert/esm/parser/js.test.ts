import { describe, expect, it } from 'vitest'

import { parseFunctionJavascript, parseFunctionsJavascript } from './js'

const code = `
/**
 * Add two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} - Sum result
 */
export function add( a, b ) {
	return a + b
}

/**
 * Greet someone
 * @param {string} name - Person name
 * @returns {string} - Greeting
 */
export const greet = ( name ) => \`Hello \${name}\`

/**
 * Default function
 * @param {string} value
 */
export default ( value ) => value

/**
 * Internal function
 */
function internal( x ) {
	return x
}

const notAFunction = 1
`

describe('parseFunctionsJavascript', () => {
	it('parses exported function declarations with jsdoc', async () => {
		const functions = await parseFunctionsJavascript(code)
		expect(functions.find(f => f.name === 'add')).toEqual({
			name: 'add',
			params: [
				{
					name: 'a',
					jsDocType: 'number',
					description: '- First number',
				},
				{
					name: 'b',
					jsDocType: 'number',
					description: '- Second number',
				},
			],
			returns: {
				jsDocType: 'number',
				description: 'Sum result',
			},
		})
	})

	it('does not duplicate exported functions', async () => {
		const functions = await parseFunctionsJavascript(code)
		expect(functions.filter(f => f.name === 'add')).toHaveLength(1)
		expect(functions.map(f => f.name)).toEqual(['add', 'greet', 'default', 'internal'])
	})

	it('parses exported arrow functions', async () => {
		const functions = await parseFunctionsJavascript(code)
		expect(functions.find(f => f.name === 'greet')).toEqual({
			name: 'greet',
			params: [
				{
					name: 'name',
					jsDocType: 'string',
					description: '- Person name',
				},
			],
			returns: {
				jsDocType: 'string',
				description: 'Greeting',
			},
		})
	})

	it('parses default exported functions', async () => {
		const functions = await parseFunctionsJavascript(code)
		expect(functions.find(f => f.name === 'default')).toEqual({
			name: 'default',
			params: [
				{
					name: 'value',
					jsDocType: 'string',
					description: '',
				},
			],
			returns: {
				jsDocType: undefined,
				description: undefined,
			},
		})
	})

	it('parses non exported function declarations', async () => {
		const functions = await parseFunctionsJavascript(code)
		expect(functions.find(f => f.name === 'internal')).toEqual({
			name: 'internal',
			params: [
				{
					name: 'x',
					jsDocType: undefined,
					description: undefined,
				},
			],
			returns: {
				jsDocType: undefined,
				description: undefined,
			},
		})
	})

	it('ignores variables that are not functions', async () => {
		const functions = await parseFunctionsJavascript(code)
		expect(functions.map(f => f.name)).not.toContain('notAFunction')
	})

	it('filters by function name', async () => {
		const functions = await parseFunctionsJavascript(code, 'add')
		expect(functions).toHaveLength(1)
		expect(functions[0]?.name).toBe('add')
	})

	it('uses the left side of default parameters', async () => {
		const functions = await parseFunctionsJavascript('export function withDefault( a = 1 ) {}')
		expect(functions[0]?.params).toEqual([
			{
				name: 'a',
				jsDocType: undefined,
				description: undefined,
			},
		])
	})

	it('returns unknown for destructured parameters (known limitation)', async () => {
		const functions = await parseFunctionsJavascript('export function destructured( { a, b } ) {}')
		expect(functions[0]?.params).toEqual([
			{
				name: 'unknown',
				jsDocType: undefined,
				description: undefined,
			},
		])
	})

	it('returns an empty list when there are no functions', async () => {
		expect(await parseFunctionsJavascript('const value = 1')).toEqual([])
	})

	it('throws for invalid syntax', async () => {
		await expect(parseFunctionsJavascript('export function {')).rejects.toThrow()
	})
})

describe('parseFunctionJavascript', () => {
	it('returns the default function', async () => {
		const fn = await parseFunctionJavascript(code)
		expect(fn.name).toBe('default')
	})

	it('returns a function by name', async () => {
		const fn = await parseFunctionJavascript(code, 'add')
		expect(fn.name).toBe('add')
	})

	it('throws when the function is not found', async () => {
		await expect(parseFunctionJavascript(code, 'nope')).rejects.toThrow('Function "nope" not found in code')
	})
})
