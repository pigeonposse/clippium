import { compileErrors, parse, validate } from '@readme/openapi-parser'

import type { ParserOptions } from '@readme/openapi-parser'
import type { Input } from '../../_shared/file'
import { createPlugin } from '../../plugin'
import { file2object, object2String } from '../_super'

import type { Any, JSONSchema } from '../../_shared/_super'
import type { CreateInterface } from '../_super'
import type { ClippiumData } from 'clippium'

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'])

type CliFlag = NonNullable<ClippiumData['flags']>[string]

const getFlagType = (schemaType?: string): NonNullable<ClippiumData['flags']>[string]['type'] => {
	if (schemaType === 'integer' || schemaType === 'number') return 'number'
	if (schemaType === 'boolean') return 'boolean'
	if (schemaType === 'array') return 'array'
	if (schemaType === 'object') return 'object'
	return 'string'
}

export class OpenAPI implements CreateInterface {
	async validate(i: Any): Promise<JSONSchema> {
		const result = await validate(i)

		if (!result.valid) throw new Error(compileErrors(result))

		if (result.warnings.length) {
			console.warn('🚸 The API is valid but has some warnings.')
			console.warn(result.warnings)
		}

		return i
	}

	async convertToData(i: Input, opts?: ParserOptions): Promise<ClippiumData> {
		const data = await this.validate(await file2object<JSONSchema>(i))
		const api = await parse(data as Parameters<typeof parse>[0], opts)

		if (!api.paths) throw new Error('No paths found in the API')
		const res: ClippiumData = {
			desc: api.info.description,
			version: api.info.version,
		}
		for (const key in api.paths) {
			const value = api.paths[key]
			if (!value) continue

			const commandName = key
				.replaceAll('/', '-')
				.replaceAll('{', '')
				.replaceAll('}', '')
				.replaceAll(':', '-')
				.replaceAll(' ', '-')
				.replaceAll('?', '')
				.replace(/^[-]+/, '')

			if (!res.commands) res.commands = {}

			const cmd: NonNullable<ClippiumData['commands']>[number] = { desc: `Path: ${key}` }

			for (const method of Object.keys(value)) {
				// Ignore path level metadata (summary, parameters, servers, $ref...)
				if (!HTTP_METHODS.has(method)) continue

				const childCmd: NonNullable<ClippiumData['commands']>[number] = { desc: `Method: ${method}` }
				const op = value[method as keyof typeof value]

				if (!op || typeof op !== 'object') continue

				if ('parameters' in op && Array.isArray(op.parameters)) {
					for (const param of op.parameters) {
						if (typeof param === 'object' && 'name' in param) {
							const p = param
							if (!childCmd.flags) childCmd.flags = {}
							const schema =
								'schema' in p && typeof p.schema === 'object' && p.schema ? p.schema : undefined
							const type = getFlagType(schema && 'type' in schema ? String(schema.type) : undefined)
							const choices =
								schema && 'enum' in schema && Array.isArray(schema.enum)
									? (schema.enum as (string | number)[])
									: undefined
							childCmd.flags[p.name as string] = {
								desc: (p.description as string | undefined) ?? '',
								required: (p.required as boolean | undefined) ?? false,
								type: choices ? 'choices' : type,
								...(choices ? { choices } : {}),
							} as CliFlag
						}
					}
				}

				if ('requestBody' in op && op.requestBody && typeof op.requestBody === 'object') {
					const requestBody = op.requestBody
					const content =
						'content' in requestBody && typeof requestBody.content === 'object' && requestBody.content
							? requestBody.content
							: undefined
					const media = content && 'application/json' in content ? content['application/json'] : undefined
					const schema =
						media && typeof media === 'object' && 'schema' in media && media.schema
							? media.schema
							: undefined
					const flagName = childCmd.flags && 'body' in childCmd.flags ? 'requestBody' : 'body'
					if (!childCmd.flags) childCmd.flags = {}
					childCmd.flags[flagName] = {
						desc:
							'description' in requestBody && typeof requestBody.description === 'string'
								? requestBody.description
								: 'Request body',
						required:
							'required' in requestBody && typeof requestBody.required === 'boolean'
								? requestBody.required
								: false,
						type: getFlagType(
							schema && typeof schema === 'object' && 'type' in schema ? String(schema.type) : undefined,
						),
					} as CliFlag
				}

				if (!cmd.commands) cmd.commands = {}
				cmd.commands[method] = childCmd
			}

			res.commands![commandName] = cmd
		}

		return res
	}

	async convertFromData(
		input: ClippiumData,
		opts?: {
			output?: string
			openapiVersion?: string
		},
	): Promise<string> {
		const paths: Record<string, Record<string, unknown>> = {}

		const flagSchema = (flag: CliFlag): Record<string, unknown> => {
			const schema: Record<string, unknown> = {}
			if (flag.type === 'choices') {
				const choices = flag.choices ?? []
				const allNumbers = choices.length > 0 && choices.every(choice => typeof choice === 'number')
				schema.type = allNumbers ? 'number' : 'string'
				schema.enum = choices
			} else if (flag.type === 'array') {
				schema.type = 'array'
				schema.items = { type: 'string' }
			} else schema.type = flag.type
			if (flag.desc) schema.description = flag.desc
			if (flag.default !== undefined) schema.default = flag.default
			return schema
		}

		const buildOperation = (node: NonNullable<ClippiumData['commands']>[string]): Record<string, unknown> => {
			const parameters: Record<string, unknown>[] = []
			let requestBody: Record<string, unknown> | undefined

			for (const [name, positional] of Object.entries(node.positionals ?? {})) {
				if (positional.hidden) continue
				parameters.push({
					name,
					in: 'path',
					required: true,
					description: positional.desc,
					schema: {
						type: positional.type,
						...(positional.type === 'choices' ? { enum: positional.choices } : {}),
					},
				})
			}

			for (const [name, flag] of Object.entries(node.flags ?? {})) {
				if (flag.hidden) continue
				if (name === 'body' || name === 'requestBody') {
					requestBody = {
						description: flag.desc,
						required: flag.required ?? false,
						content: {
							'application/json': { schema: flagSchema(flag) },
						},
					}
					continue
				}
				parameters.push({
					name,
					in: 'query',
					required: flag.required ?? false,
					description: flag.desc,
					schema: flagSchema(flag),
				})
			}

			const operation: Record<string, unknown> = {
				description: node.desc || 'Generated operation',
				responses: { 200: { description: 'OK' } },
			}
			if (parameters.length) operation.parameters = parameters
			if (requestBody) operation.requestBody = requestBody
			return operation
		}

		const addPath = (
			name: string,
			node: NonNullable<ClippiumData['commands']>[string],
			parentParts: string[] = [],
		) => {
			const positionals = Object.keys(node.positionals ?? {})
				.filter(key => !node.positionals?.[key]?.hidden)
				.map(key => `{${key}}`)
			const parts = [...parentParts, name, ...positionals]
			const path = '/' + parts.join('/')

			const commands = node.commands ?? {}
			const methodKeys = Object.keys(commands).filter(key => HTTP_METHODS.has(key.toLowerCase()))
			const otherKeys = Object.keys(commands).filter(key => !HTTP_METHODS.has(key.toLowerCase()))

			if (methodKeys.length) {
				if (!paths[path]) paths[path] = {}
				for (const method of methodKeys) {
					const methodNode = commands[method]
					if (!methodNode) continue
					paths[path][method.toLowerCase()] = buildOperation(methodNode)
				}
			} else if (!otherKeys.length || node.flags || node.positionals) {
				paths[path] = { post: buildOperation(node) }
			}

			for (const key of otherKeys) {
				const child = commands[key]
				if (child) addPath(key, child, parts)
			}
		}

		for (const [name, command] of Object.entries(input.commands ?? {})) {
			if (command.hidden) continue
			addPath(name, command)
		}

		if (!Object.keys(paths).length) {
			paths['/'] = {
				post: buildOperation({
					desc: input.desc || `${input.name || 'CLI'} command`,
					flags: input.flags,
					positionals: input.positionals,
				}),
			}
		}

		const document = {
			openapi: opts?.openapiVersion || '3.0.3',
			info: {
				title: input.name || 'CLI',
				version: input.version || '0.0.0',
				...(input.desc ? { description: input.desc } : {}),
			},
			paths,
		}

		return await object2String(opts?.output || 'openapi.json', document)
	}
}

export const openapi = new OpenAPI()

export const openapiPlugin = createPlugin({
	desc: 'Converter utils for OpenAPI documents',
	convert: {
		toData: {
			fn: async data => {
				return await openapi.convertToData(data.input)
			},
		},
		fromData: {
			flags: {
				version: {
					type: 'choices',
					desc: 'OpenAPI version',
					choices: ['3.0.3', '3.1.0'],
					default: '3.0.3',
				},
			},
			fn: ({ input, flags }) => {
				const output = (flags as Record<string, unknown>).output
				return openapi.convertFromData(input, {
					output: typeof output === 'string' ? output : undefined,
					openapiVersion: typeof flags.version === 'string' ? flags.version : undefined,
				})
			},
		},
	},
})
