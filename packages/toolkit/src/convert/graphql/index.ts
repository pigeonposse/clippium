import { createPlugin } from '../../plugin'

import type { CreateInterface } from '../_super'
import type { ClippiumData } from 'clippium'

type Command = NonNullable<ClippiumData['commands']>[string]
type Flag = NonNullable<ClippiumData['flags']>[string]
type Positional = NonNullable<ClippiumData['positionals']>[string]

const sanitizeName = (value: string, fallback = 'field'): string => {
	let name = value.replace(/[^_0-9A-Za-z]/g, '_')
	if (/^[0-9]/.test(name)) name = `_${name}`
	return name || fallback
}

const toPascal = (value: string): string =>
	sanitizeName(value)
		.split(/[^0-9A-Za-z]+/)
		.filter(Boolean)
		.map(part => part[0]!.toUpperCase() + part.slice(1))
		.join('') || 'Value'

const toEnumValue = (value: string | number): string => {
	const name = String(value).replace(/[^0-9A-Za-z]+/g, '_')
	if (!name) return 'EMPTY'
	return /^[0-9]/.test(name) ? `_${name}` : name.toUpperCase()
}

const describe = (description?: string): string[] => {
	if (!description) return []
	const safe = description.replaceAll('"""', '\\"\\"\\"')
	return [`"""${safe}"""`]
}

export class GraphQL implements CreateInterface {
	async convertFromData(input: ClippiumData, _opts?: { output?: string }): Promise<string> {
		const enums = new Map<string, Set<string>>()
		const enumByChoices = new Map<string, string>()

		const getEnum = (owner: string, field: string, choices: (string | number)[]): string => {
			const key = JSON.stringify(choices)
			const existing = enumByChoices.get(key)
			if (existing) return existing
			let name = `${toPascal(owner)}${toPascal(field)}Enum`
			let index = 2
			while (enums.has(name)) name = `${toPascal(owner)}${toPascal(field)}${index++}Enum`
			enumByChoices.set(key, name)
			enums.set(name, new Set(choices.map(toEnumValue)))
			return name
		}

		const getScalarType = (
			type: Flag['type'],
			owner: string,
			field: string,
			choices?: (string | number)[],
		): string => {
			if (type === 'choices') return getEnum(owner, field, choices ?? [])
			if (type === 'number') return 'Float'
			if (type === 'boolean') return 'Boolean'
			if (type === 'array') return '[String!]'
			if (type === 'object') return 'JSON'
			return 'String'
		}

		const renderArgs = (
			owner: string,
			node: Command,
			rootFlags: NonNullable<ClippiumData['flags']> = {},
			rootPositionals: NonNullable<ClippiumData['positionals']> = {},
		): string => {
			const entries: string[] = []
			const usedNames = new Set<string>()
			const addArg = (rawName: string, meta: Flag | Positional, isPositional = false) => {
				if (meta.hidden) return
				const name = sanitizeName(rawName, 'arg')
				if (usedNames.has(name)) return
				usedNames.add(name)

				const choices = meta.type === 'choices' ? meta.choices : undefined
				let typeName = getScalarType(meta.type, owner, rawName, choices)
				const required = meta.required || (isPositional && 'required' in meta && meta.required)
				if (required) typeName = `${typeName}!`

				let line = `  ${name}: ${typeName}`
				if (
					meta.default !== undefined &&
					meta.type !== 'choices' &&
					meta.type !== 'array' &&
					meta.type !== 'object'
				)
					line += ` = ${JSON.stringify(meta.default)}`
				if (meta.deprecated) {
					const reason = typeof meta.deprecated === 'string' ? meta.deprecated : undefined
					line += reason ? ` @deprecated(reason: ${JSON.stringify(reason)})` : ' @deprecated'
				}
				const docs = describe(meta.desc)
				if (docs.length) entries.push(...docs)
				entries.push(line)
			}

			for (const [name, positional] of Object.entries(rootPositionals)) addArg(name, positional, true)
			for (const [name, flag] of Object.entries(rootFlags)) addArg(name, flag)
			for (const [name, positional] of Object.entries(node.positionals ?? {})) addArg(name, positional, true)
			for (const [name, flag] of Object.entries(node.flags ?? {})) addArg(name, flag)

			return entries.length ? `(\n${entries.join('\n')}\n)` : ''
		}

		const fields: string[] = []
		const usedFields = new Set<string>()

		const addField = (path: string[], node: Command) => {
			const description = node.desc || path.join(' ')
			let fieldName = sanitizeName(path.join('_'), 'command')
			if (usedFields.has(fieldName)) {
				let index = 2
				while (usedFields.has(`${fieldName}_${index}`)) index++
				fieldName = `${fieldName}_${index}`
			}
			usedFields.add(fieldName)
			const args = renderArgs(path.join('_'), node, input.flags, input.positionals)
			const docs = describe(description)
			fields.push(...docs, `  ${fieldName}${args}: JSON`)
		}

		const walk = (name: string, node: Command, parent: string[] = []) => {
			const path = [...parent, name]
			const children = Object.entries(node.commands ?? {}).filter(([, child]) => !child.hidden)
			const hasOwnArgs =
				Object.keys(node.flags ?? {}).length > 0 || Object.keys(node.positionals ?? {}).length > 0
			if (!children.length || hasOwnArgs) addField(path, node)
			for (const [childName, child] of children) walk(childName, child, path)
		}

		for (const [name, command] of Object.entries(input.commands ?? {})) {
			if (command.hidden) continue
			walk(name, command)
		}

		if (!fields.length) {
			const args = renderArgs('cli', { desc: '', flags: input.flags, positionals: input.positionals })
			fields.push(`  cli${args}: JSON`)
		}

		const lines: string[] = ['scalar JSON', '']
		for (const [name, values] of enums) {
			lines.push(`enum ${name} {`)
			for (const value of values) lines.push(`  ${value}`)
			lines.push('}', '')
		}
		lines.push('type Query {', ...fields, '}', '')
		return lines.join('\n')
	}
}

export const graphql = new GraphQL()

export const graphqlPlugin = createPlugin({
	desc: 'Converter utils for GraphQL schemas',
	convert: {
		fromData: {
			examples: [
				{
					value: '$0 -i ./clippium-data.ts -o ./schema.graphql',
					desc: 'Convert clippium data to a GraphQL schema',
				},
			],
			fn: ({ input }) => graphql.convertFromData(input),
		},
	},
})
