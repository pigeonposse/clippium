import { createPlugin } from '../../plugin'
import { file2object, object2String } from '../_super'

import type { Input } from '../../_shared/file'
import type { CreateInterface } from '../_super'
import type { ClippiumData } from 'clippium'

type PostmanQueryParam = {
	key?: string
	value?: string
	description?: string
	disabled?: boolean
}

type PostmanUrl = {
	raw?: string
	host?: string[]
	path?: string[] | string
	query?: PostmanQueryParam[]
	variable?: {
		key?: string
		value?: string
		description?: string
	}[]
}

type PostmanRequest = {
	method?: string
	description?: string
	header?: {
		key?: string
		value?: string
		type?: string
	}[]
	url?: PostmanUrl | string
	body?: {
		mode?: string
		raw?: string
		options?: {
			raw?: { language?: string }
		}
	}
}

type PostmanItem = {
	name?: string
	description?: string
	item?: PostmanItem[]
	request?: PostmanRequest
}

type PostmanCollection = {
	info?: {
		name?: string
		description?: string
		version?: string
		schema?: string
	}
	item?: PostmanItem[]
}

type Command = NonNullable<ClippiumData['commands']>[string]
type Flag = NonNullable<ClippiumData['flags']>[string]
type Positional = NonNullable<ClippiumData['positionals']>[string]

const toCommandName = (value: string): string => {
	const name = value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
	return name || 'command'
}

const uniqueName = (name: string, used: Set<string>): string => {
	if (!used.has(name)) {
		used.add(name)
		return name
	}
	let index = 2
	while (used.has(`${name}-${index}`)) index++
	const result = `${name}-${index}`
	used.add(result)
	return result
}

const getBodyFlag = (raw?: string): Flag | undefined => {
	if (!raw) return undefined
	let type: Flag['type'] = 'string'
	try {
		const parsed = JSON.parse(raw)
		if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) type = 'object'
	} catch {
		// keep string body
	}
	return {
		type,
		desc: 'Request body',
	}
}

export class Postman implements CreateInterface {
	async convertToData(i: Input): Promise<ClippiumData> {
		const collection = await file2object<PostmanCollection>(i)
		if (!collection || typeof collection !== 'object' || !Array.isArray(collection.item))
			throw new Error('Invalid Postman collection: missing "item" array')

		const buildCommands = (items: PostmanItem[]): NonNullable<ClippiumData['commands']> => {
			const commands: NonNullable<ClippiumData['commands']> = {}
			const used = new Set<string>()

			for (const item of items) {
				if (!item || typeof item !== 'object') continue
				const rawName = item.name?.trim() || 'command'
				const name = uniqueName(toCommandName(rawName), used)

				if (Array.isArray(item.item)) {
					const children = buildCommands(item.item)
					const command: Command = {
						desc: item.description || rawName,
					}
					if (Object.keys(children).length) command.commands = children
					commands[name] = command
					continue
				}

				const request = item.request ?? {}
				const url = typeof request.url === 'string' ? { raw: request.url } : (request.url ?? {})
				const command: Command = {
					desc: item.description || request.description || rawName,
				}

				const flags: NonNullable<ClippiumData['flags']> = {}
				for (const parameter of url.query ?? []) {
					if (!parameter?.key || parameter.disabled) continue
					const flag: Flag = {
						type: 'string',
						desc: parameter.description || '',
					}
					if (parameter.value && !parameter.value.includes('{{')) flag.default = parameter.value
					flags[parameter.key] = flag
				}

				const variableNames = new Set<string>()
				const pathParts = Array.isArray(url.path)
					? url.path
					: typeof url.path === 'string'
						? url.path.split('/')
						: []
				for (const part of pathParts) {
					if (typeof part === 'string' && part.startsWith(':') && part.length > 1)
						variableNames.add(part.slice(1))
				}
				for (const variable of url.variable ?? []) {
					if (variable?.key) variableNames.add(variable.key)
				}

				const positionals: NonNullable<ClippiumData['positionals']> = {}
				for (const variableName of variableNames) {
					const positional: Positional = {
						type: 'string',
						desc: `Path variable ${variableName}`,
						required: true,
					}
					positionals[variableName] = positional
				}

				if (request.body?.mode === 'raw') {
					const body = getBodyFlag(request.body.raw)
					if (body) flags.body = body
				}

				if (Object.keys(flags).length) command.flags = flags
				if (Object.keys(positionals).length) command.positionals = positionals
				commands[name] = command
			}

			return commands
		}

		const commands = buildCommands(collection.item)
		const result: ClippiumData = {}
		if (collection.info?.name) result.name = collection.info.name
		if (collection.info?.description) result.desc = collection.info.description
		if (collection.info?.version) result.version = collection.info.version
		if (Object.keys(commands).length) result.commands = commands
		return result
	}

	async convertFromData(input: ClippiumData, opts?: { output?: string }): Promise<string> {
		const buildItems = (
			commands: NonNullable<ClippiumData['commands']>,
			parentPath: string[] = [],
		): PostmanItem[] => {
			const items: PostmanItem[] = []

			for (const [name, command] of Object.entries(commands)) {
				if (command.hidden) continue

				if (command.commands && Object.keys(command.commands).length) {
					items.push({
						name,
						...(command.desc ? { description: command.desc } : {}),
						item: buildItems(command.commands, [...parentPath, name]),
					})
					continue
				}

				const query: PostmanQueryParam[] = []
				let body: PostmanRequest['body']
				for (const [flagName, flag] of Object.entries(command.flags ?? {})) {
					if (flag.hidden) continue
					if (flagName === 'body' || flagName === 'requestBody') {
						body = {
							mode: 'raw',
							raw: flag.default !== undefined ? String(flag.default) : '{}',
							options: { raw: { language: 'json' } },
						}
						continue
					}
					query.push({
						key: flagName,
						value: flag.default !== undefined ? String(flag.default) : '',
						description: flag.desc,
					})
				}

				const positionals = Object.entries(command.positionals ?? {}).filter(([, value]) => !value.hidden)
				const pathParts = [...parentPath, name, ...positionals.map(([key]) => `:${key}`)]
				const url: PostmanUrl = {
					raw: `/${pathParts.join('/')}`,
					host: ['{{baseUrl}}'],
					path: pathParts,
				}
				if (query.length) url.query = query
				if (positionals.length)
					url.variable = positionals.map(([key, value]) => ({
						key,
						value: value.default !== undefined ? String(value.default) : '',
						description: value.desc,
					}))

				const request: PostmanRequest = {
					method: 'POST',
					header: [],
					url,
				}
				if (command.desc) request.description = command.desc
				if (body) request.body = body

				items.push({
					name,
					...(command.desc ? { description: command.desc } : {}),
					request,
				})
			}

			return items
		}

		const info: NonNullable<PostmanCollection['info']> = {
			name: input.name || 'CLI',
			description: input.desc || '',
			schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
		}
		if (input.version) info.version = input.version

		const collection: PostmanCollection = {
			info,
			item: buildItems(input.commands ?? {}),
		}
		return await object2String(opts?.output || 'postman.json', collection)
	}
}

export const postman = new Postman()

export const postmanPlugin = createPlugin({
	desc: 'Converter utils for Postman collections',
	convert: {
		toData: {
			examples: [
				{
					value: '$0 -i ./collection.postman_collection.json -o ./clippium-data.ts',
					desc: 'Convert a Postman collection to clippium data',
				},
			],
			fn: ({ input }) => postman.convertToData(input),
		},
		fromData: {
			examples: [
				{
					value: '$0 -i ./clippium-data.ts -o ./collection.postman_collection.json',
					desc: 'Convert clippium data to a Postman collection',
				},
			],
			fn: ({ input, flags }) => {
				const output = (flags as Record<string, unknown>).output
				return postman.convertFromData(input, {
					output: typeof output === 'string' ? output : undefined,
				})
			},
		},
	},
})
