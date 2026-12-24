import { getContent, getTs } from './file'
import { getObjectFromString } from './object'
import { getExtension } from '../convert/_super'

import type { Input } from './file'
import type { ClippiumData } from 'clippium'

export type DetectedFormat = {
	key: 'openapi' | 'schema' | 'clippium' | 'type' | 'esm'
	data?: ClippiumData
	meta?: {
		types?: string[]
		exports?: string[]
		cliSchema?: boolean
	}
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	!!value && typeof value === 'object' && !Array.isArray(value)

const looksLikeClippiumData = (value: unknown): value is ClippiumData => {
	if (!isObject(value)) return false
	if ('openapi' in value || 'swagger' in value || '$schema' in value) return false
	return 'flags' in value || 'commands' in value || ('name' in value && !('properties' in value))
}

const isOpenAPI = (value: unknown) => isObject(value) && ('openapi' in value || 'swagger' in value) && 'paths' in value

const isJSONSchema = (value: unknown) =>
	isObject(value) && ('$schema' in value || (value.type === 'object' && isObject(value.properties)))

const cliSchemaWarning = (value: unknown) => {
	if (!isJSONSchema(value)) return false
	const properties = (value as Record<string, unknown>).properties
	if (!isObject(properties)) return false
	return ['flags', 'commands', 'positionals'].some(key => key in properties)
}

const readObject = async (input: Input): Promise<unknown> => {
	const { content, type } = await getContent(input)
	const ext = getExtension(input, type)

	if (ext === 'ts' || ext === 'mts' || ext === 'cts') {
		const ts = await getTs()
		const res = ts.transpileModule(content, {
			compilerOptions: {
				module: ts.ModuleKind.ESNext,
				target: ts.ScriptTarget.ES2022,
			},
		})
		return await getObjectFromString(res.outputText, 'js')
	}

	if (ext === 'js' || ext === 'mjs' || ext === 'cjs') return await getObjectFromString(content, 'js')

	return await getObjectFromString(content)
}

const detectTypescriptTypes = async (content: string) => {
	const ts = await getTs()
	const sourceFile = ts.createSourceFile('input.ts', content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
	const types: string[] = []

	sourceFile.forEachChild(node => {
		if (ts.isTypeAliasDeclaration(node)) types.push(node.name.text)
		if (ts.isInterfaceDeclaration(node)) types.push(node.name.text)
	})

	return types
}

const detectExports = async (content: string, ext?: string) => {
	const isTs = ext === 'ts' || ext === 'mts' || ext === 'cts'
	if (isTs) {
		const { parseFunctionsTypescript } = await import('../convert/esm/parser/ts')
		const fns = await parseFunctionsTypescript(content)
		return fns.map(f => f.name)
	}

	const { parseFunctionsJavascript } = await import('../convert/esm/parser/js')
	const fns = await parseFunctionsJavascript(content)
	return fns.map(f => f.name)
}

/**
 * Detect the format of a path, URL or inline content.
 * Returns the converter key and, for Clippium data, the parsed data.
 *
 * @param input
 */
export const detectFormat = async (input: Input): Promise<DetectedFormat | undefined> => {
	const { content, type } = await getContent(input)
	const ext = getExtension(input, type)

	// TypeScript / JavaScript sources
	if (['js', 'mjs', 'cjs', 'ts', 'mts', 'cts'].includes(ext ?? '')) {
		try {
			const data = await readObject(input)
			if (looksLikeClippiumData(data))
				return {
					key: 'clippium',
					data: data as ClippiumData,
				}
		} catch {
			// Try the next detection method
		}

		if (ext === 'ts' || ext === 'mts' || ext === 'cts') {
			const types = await detectTypescriptTypes(content)
			if (types.length)
				return {
					key: 'type',
					meta: { types },
				}
		}

		const exports = await detectExports(content, ext)
		if (exports.length)
			return {
				key: 'esm',
				meta: { exports },
			}

		return
	}

	let value: unknown
	try {
		value = await getObjectFromString(content, ext === 'json' ? 'json' : undefined)
	} catch {
		return
	}

	if (isOpenAPI(value)) return { key: 'openapi' }

	if (isJSONSchema(value))
		return {
			key: 'schema',
			meta: { cliSchema: cliSchemaWarning(value) },
		}

	if (looksLikeClippiumData(value))
		return {
			key: 'clippium',
			data: value as ClippiumData,
		}

	return
}

/**
 * Read a Clippium data file, including TypeScript files.
 *
 * @param input
 */
export const readClippiumDataFile = async (input: Input): Promise<ClippiumData> => {
	try {
		const value = await readObject(input)
		if (!looksLikeClippiumData(value)) throw new Error('Invalid input: expected a Clippium data object')

		return value
	} catch (e) {
		throw new Error(`Error reading input file: ${e instanceof Error ? e.message : 'Unknown error'}`, { cause: e })
	}
}
