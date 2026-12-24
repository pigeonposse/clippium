import { describe, expect, it } from 'vitest'

import { ParserArgv } from './core'

describe('ParserArgv', () => {
	describe('positionals', () => {
		it('returns an empty list when there are no arguments', () => {
			expect(new ParserArgv([]).run()).toEqual({ _: [] })
		})

		it('keeps positional arguments in order', () => {
			expect(new ParserArgv(['one', 'two', 'three']).run()).toEqual({
				_: ['one', 'two', 'three'],
			})
		})

		it('keeps empty positional arguments', () => {
			expect(new ParserArgv(['']).run()).toEqual({ _: [''] })
		})

		it('keeps unicode positional arguments', () => {
			expect(new ParserArgv(['ñandú', '日本語', '🚀']).run()).toEqual({
				_: ['ñandú', '日本語', '🚀'],
			})
		})
	})

	describe('long flags', () => {
		it('parses a lone boolean flag', () => {
			expect(new ParserArgv(['--verbose']).run()).toEqual({
				_: [],
				verbose: true,
			})
		})

		it('parses a flag with a separated value', () => {
			expect(new ParserArgv(['--name', 'clippium']).run()).toEqual({
				_: [],
				name: 'clippium',
			})
		})

		it('parses a flag with an equals value', () => {
			expect(new ParserArgv(['--name=clippium']).run()).toEqual({
				_: [],
				name: 'clippium',
			})
		})

		it('parses an empty equals value', () => {
			expect(new ParserArgv(['--name=']).run()).toEqual({
				_: [],
				name: '',
			})
		})

		it('keeps extra equals signs in the value', () => {
			expect(new ParserArgv(['--query=a=b=c']).run()).toEqual({
				_: [],
				query: 'a=b=c',
			})
		})

		it('parses consecutive boolean flags', () => {
			expect(new ParserArgv(['--verbose', '--force']).run()).toEqual({
				_: [],
				verbose: true,
				force: true,
			})
		})

		it('consumes the next positional as a value, even for boolean-like long flags (known limitation)', () => {
			expect(new ParserArgv(['build', '--minify', 'src', '--out=dist']).run()).toEqual({
				_: ['build'],
				minify: 'src',
				out: 'dist',
			})
		})

		it('keeps the last value when a flag is repeated', () => {
			expect(new ParserArgv(['--count', '1', '--count', '2']).run()).toEqual({
				_: [],
				count: '2',
			})
		})

		it('does not consume a value that looks like a flag', () => {
			expect(new ParserArgv(['--verbose', '--name', 'x']).run()).toEqual({
				_: [],
				verbose: true,
				name: 'x',
			})
		})
	})

	describe('short flags', () => {
		it('parses a lone boolean short flag', () => {
			expect(new ParserArgv(['-v']).run()).toEqual({
				_: [],
				v: true,
			})
		})

		it('parses a short flag with a separated value', () => {
			expect(new ParserArgv(['-n', 'clippium']).run()).toEqual({
				_: [],
				n: 'clippium',
			})
		})

		it('parses grouped boolean short flags', () => {
			expect(new ParserArgv(['-abc']).run()).toEqual({
				_: [],
				a: true,
				b: true,
				c: true,
			})
		})

		it('parses a short flag with an equals value', () => {
			expect(new ParserArgv(['-n=clippium']).run()).toEqual({
				_: [],
				n: 'clippium',
			})
		})

		it('parses a multi character short flag with an equals value', () => {
			expect(new ParserArgv(['-name=clippium']).run()).toEqual({
				_: [],
				name: 'clippium',
			})
		})

		it('consumes the next positional as a value, even for boolean-like short flags (known limitation)', () => {
			expect(new ParserArgv(['-v', 'build', '-o', 'dist']).run()).toEqual({
				_: [],
				v: 'build',
				o: 'dist',
			})
		})
	})

	describe('strings and edge cases', () => {
		it('splits quoted strings with escaped quotes and escapes', () => {
			expect(new ParserArgv('--msg "hello \\"world\\""').run()).toEqual({
				_: [],
				msg: 'hello "world"',
			})
			expect(new ParserArgv("--msg 'hello world'").run()).toEqual({
				_: [],
				msg: 'hello world',
			})
			expect(new ParserArgv('--msg hello\\ world').run()).toEqual({
				_: [],
				msg: 'hello world',
			})
			expect(new ParserArgv('').run()).toEqual({ _: [] })
		})

		it('supports dash values and options after --', () => {
			expect(new ParserArgv(['--name', '-']).run()).toEqual({ _: [], name: '-' })
			expect(new ParserArgv(['-n=foo=bar']).run()).toEqual({ _: [], n: 'foo=bar' })
			expect(new ParserArgv(['-', '--', '-v']).run()).toEqual({ _: ['-', '-v'] })
		})
	})

	describe('known limitations (characterization)', () => {
		it('splits string input honoring quotes', () => {
			expect(new ParserArgv('--msg "hello world"').run()).toEqual({
				_: [],
				msg: 'hello world',
			})
		})

		it('keeps negative numbers as values', () => {
			expect(new ParserArgv(['--port', '-1']).run()).toEqual({
				_: [],
				port: '-1',
			})
			expect(new ParserArgv(['-1']).run()).toEqual({ _: ['-1'] })
		})

		it('does not support --no-foo negation', () => {
			expect(new ParserArgv(['--no-color']).run()).toEqual({
				_: [],
				'no-color': true,
			})
		})

		it('does not support attached short flag values', () => {
			expect(new ParserArgv(['-nclippium']).run()).toEqual({
				_: [],
				n: true,
				c: true,
				l: true,
				i: true,
				p: true,
				u: true,
				m: true,
			})
		})

		it('treats -- as end of options', () => {
			expect(new ParserArgv(['--', '--verbose']).run()).toEqual({
				_: ['--verbose'],
			})
		})

		it('keeps arguments after -- as positionals', () => {
			expect(new ParserArgv(['--', 'file.txt', '-v']).run()).toEqual({
				_: ['file.txt', '-v'],
			})
		})

		it('does not consume a flag-like value for long flags', () => {
			expect(new ParserArgv(['--pattern', '-foo']).run()).toEqual({
				_: [],
				pattern: true,
				f: true,
				o: true,
			})
		})
	})
})
