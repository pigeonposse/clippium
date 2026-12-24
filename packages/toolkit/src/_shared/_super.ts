import { JSONSchema7 } from 'json-schema'

export type CommonObj = Record<Any, Any> | Record<Any, Any>[] | unknown[]

export type Any = any

export type Satisfies<From, To extends From> = To

export type Prettify<T> = {
	[K in keyof T]: T[K]
} & {}

export const isBrowser = typeof window !== 'undefined'

export const catchError = async <T>(promise: Promise<T>): Promise<[undefined, T] | [Error]> => {
	return promise.then(value => [undefined, value] as unknown as [undefined, T]).catch(error => [error])
}

export const joinPath = (...paths: string[]): string => {
	return paths
		.filter(Boolean)
		.map((segment, index) => {
			if (index === 0) return segment.replace(/\/+$/, '')
			return segment.replace(/^\/+|\/+$/g, '')
		})
		.filter(Boolean)
		.join('/')
}

export * from './parser'
export * from './string'
export { jsonExtension } from './json'
export { tomlExtension } from './toml'
export { yamlExtension } from './yaml'
export { jsExtension, tsExtension } from './js'

export type JSONSchema = JSONSchema7
