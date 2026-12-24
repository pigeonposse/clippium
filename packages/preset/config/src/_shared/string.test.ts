import { describe, expect, it } from 'vitest'

import { getStringType, isPath } from './string'

describe('isPath', () => {
	it('detects explicit relative paths', () => {
		expect(isPath('./config.json')).toBe(true)
		expect(isPath('../config.json')).toBe(true)
	})

	it('detects absolute paths', () => {
		expect(isPath('/home/user/config.json')).toBe(true)
		expect(isPath('C:\\Users\\user\\config.json')).toBe(true)
	})

	it('detects relative paths without a leading dot', () => {
		expect(isPath('src/config.json')).toBe(true)
		expect(isPath('packages/toolkit/test/example-data.js')).toBe(true)
	})

	it('detects bare file names', () => {
		expect(isPath('config.json')).toBe(false)
		expect(isPath('./cli.yaml')).toBe(true)
		expect(isPath('/data.js')).toBe(true)
	})

	it('does not detect plain text or unsupported extensions', () => {
		expect(isPath('hello world')).toBe(false)
		expect(isPath('pigeonposse.com is a awesome web!')).toBe(false)
		expect(isPath('README.txt is a path')).toBe(false)
		expect(isPath('hello')).toBe(false)
		expect(isPath('proyect/README.txt')).toBe(true)
		expect(isPath('README.txt')).toBe(false)
		expect(isPath('')).toBe(false)
	})
})

describe('getStringType', () => {
	it('detects URLs', () => {
		expect(getStringType('https://example.com/data.json')).toBe('url')
	})

	it('detects paths', () => {
		expect(getStringType('packages/toolkit/test/example-data.js')).toBe('path')
		expect(getStringType('config.json')).toBe('text')
		expect(getStringType('./config.json')).toBe('path')
	})

	it('falls back to text', () => {
		expect(getStringType('hello world')).toBe('text')
	})
})
