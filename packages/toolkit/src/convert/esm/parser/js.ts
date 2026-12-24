import { parse as acornParse } from 'acorn'
import * as acornWalk from 'acorn-walk'
import { parse as parseJSDoc } from 'comment-parser'

import type {
	AnonymousFunctionDeclaration,
	ArrowFunctionExpression,
	Comment,
	FunctionDeclaration,
	FunctionExpression,
	Pattern,
} from 'acorn'
import type { FunctionInfo } from './types'

type FunctionNode = FunctionDeclaration | AnonymousFunctionDeclaration | FunctionExpression | ArrowFunctionExpression

const getParamName = (param: Pattern): string => {
	if (param.type === 'Identifier') return param.name
	if (param.type === 'AssignmentPattern' && param.left.type === 'Identifier') return param.left.name
	return 'unknown'
}

const getCommentText = (code: string, comments: Comment[], nodeStart: number): string | undefined => {
	const comment = comments.filter(c => c.end < nodeStart && c.type === 'Block' && c.value.startsWith('*')).at(-1)
	if (!comment) return undefined
	const between = code.slice(comment.end, nodeStart).trim()
	if (!/^(export(\s+(default|async))*)?\s*$/.test(between)) return undefined
	return `/*${comment.value}*/`
}

export const parseFunctionsJavascript = async (code: string, targetFunctionName?: string): Promise<FunctionInfo[]> => {
	const comments: Comment[] = []
	const ast = acornParse(code, {
		ecmaVersion: 'latest',
		sourceType: 'module',
		locations: true,
		onComment: comments,
	})

	const functions: FunctionInfo[] = []

	const extractFromFunctionNode = (node: FunctionNode, name: string, jsdocText?: string) => {
		const jsdoc = jsdocText ? parseJSDoc(jsdocText)[0] : null

		const params = node.params.map(param => {
			const paramName = getParamName(param)
			const doc = jsdoc?.tags?.find(t => t.tag === 'param' && t.name === paramName)
			return {
				name: paramName,
				jsDocType: doc?.type,
				description: doc?.description,
			}
		})

		const returnDoc = jsdoc?.tags?.find(t => t.tag === 'returns' || t.tag === 'return')

		functions.push({
			name,
			params,
			returns: {
				jsDocType: returnDoc?.type,
				description: returnDoc?.description,
			},
		})
	}

	acornWalk.simple(ast, {
		FunctionDeclaration(node) {
			const name = node.id?.name
			if (!name || (targetFunctionName && name !== targetFunctionName)) return

			const jsdocText = getCommentText(code, comments, node.start)
			extractFromFunctionNode(node, name, jsdocText)
		},

		ExportNamedDeclaration(node) {
			const decl = node.declaration
			if (!decl) return

			if (decl.type === 'FunctionDeclaration') {
				const name = decl.id?.name
				if (!name || (targetFunctionName && name !== targetFunctionName)) return
				const jsdocText = getCommentText(code, comments, node.start)
				extractFromFunctionNode(decl, name, jsdocText)
			}

			if (decl.type === 'VariableDeclaration') {
				for (const d of decl.declarations) {
					if (d.id.type !== 'Identifier') continue
					const name = d.id.name
					const init = d.init
					if (init && (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression')) {
						if (targetFunctionName && name !== targetFunctionName) continue
						const jsdocText = getCommentText(code, comments, node.start)
						extractFromFunctionNode(init, name, jsdocText)
					}
				}
			}
		},

		ExportDefaultDeclaration(node) {
			const func = node.declaration
			if (
				func.type === 'FunctionDeclaration' ||
				func.type === 'FunctionExpression' ||
				func.type === 'ArrowFunctionExpression'
			) {
				if (targetFunctionName && targetFunctionName !== 'default') return
				const jsdocText = getCommentText(code, comments, node.start)
				extractFromFunctionNode(func, 'default', jsdocText)
			}
		},
	})

	const seen = new Set<string>()
	return functions.filter(fn => {
		if (seen.has(fn.name)) return false
		seen.add(fn.name)
		return true
	})
}
export const parseFunctionJavascript = async (code: string, targetFunctionName: string = 'default') => {
	const functions = await parseFunctionsJavascript(code, targetFunctionName)
	const res = functions.find(f => f.name === targetFunctionName)
	if (!res) throw new Error(`Function "${targetFunctionName}" not found in code`)
	return res
}
