import { expectTypeOf, test } from 'vitest'

import { defineData } from './index'

import type { InferFlag, InferFlags, InferPositional, InferPositionals } from './_shared/data'

const data = defineData({
	name: 'cli',
	flags: {
		str: {
			type: 'string',
			desc: 'String',
		},
		required: {
			type: 'string',
			desc: 'Required',
			required: true,
		},
		bool: {
			type: 'boolean',
			desc: 'Boolean',
		},
		num: {
			type: 'number',
			desc: 'Number',
			default: 0,
		},
		arr: {
			type: 'array',
			desc: 'Array',
		},
		obj: {
			type: 'object',
			desc: 'Object',
		},
		choice: {
			type: 'choices',
			desc: 'Choice',
			choices: ['a', 'b'],
		},
	},
	positionals: {
		file: {
			type: 'string',
			desc: 'File',
		},
		level: {
			type: 'number',
			desc: 'Level',
			default: 1,
		},
	},
	commands: {
		build: {
			desc: 'Build',
			flags: {
				minify: {
					type: 'boolean',
					desc: 'Minify',
				},
			},
		},
	},
})

test('infers flag types', () => {
	expectTypeOf<InferFlag<typeof data.flags.str>>().toEqualTypeOf<string | undefined>()
	expectTypeOf<InferFlag<typeof data.flags.required>>().toEqualTypeOf<string>()
	expectTypeOf<InferFlag<typeof data.flags.bool>>().toEqualTypeOf<boolean | undefined>()
	expectTypeOf<InferFlag<typeof data.flags.num>>().toEqualTypeOf<number>()
	expectTypeOf<InferFlag<typeof data.flags.arr>>().toEqualTypeOf<(string | number)[] | undefined>()
	expectTypeOf<InferFlag<typeof data.flags.obj>>().toEqualTypeOf<Record<string, unknown> | undefined>()
	expectTypeOf<InferFlag<typeof data.flags.choice>>().toEqualTypeOf<string>()
})

test('infers positional types', () => {
	expectTypeOf<InferPositional<typeof data.positionals.file>>().toEqualTypeOf<string | undefined>()
	expectTypeOf<InferPositional<typeof data.positionals.level>>().toEqualTypeOf<number>()
})

test('infers all flags, including commands', () => {
	type Flags = InferFlags<typeof data>
	expectTypeOf<Flags['str']>().toEqualTypeOf<string | undefined>()
	expectTypeOf<Flags['required']>().toEqualTypeOf<string>()
	expectTypeOf<Flags['minify']>().toEqualTypeOf<boolean | undefined>()
})

test('infers all positionals', () => {
	type Positionals = InferPositionals<typeof data>
	expectTypeOf<Positionals['file']>().toEqualTypeOf<string | undefined>()
	expectTypeOf<Positionals['level']>().toEqualTypeOf<number>()
})

test('keeps the command keys', () => {
	expectTypeOf<keyof NonNullable<typeof data.commands>>().toEqualTypeOf<'build'>()
})

test('defineData keeps the given object type', () => {
	expectTypeOf(data).toMatchTypeOf<{
		name: string
		flags: Record<string, unknown>
	}>()
})
