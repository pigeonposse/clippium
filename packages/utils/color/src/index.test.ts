import { describe, expect, it } from 'vitest'

import color, { Chalk, supportsColor } from './index'

describe('@clippium/color', () => {
	it('re-exports chalk as default', () => {
		expect(typeof color.red).toBe('function')
		expect(color.red('hello')).toContain('hello')
	})

	it('supports creating instances with disabled colors', () => {
		const plain = new Chalk({ level: 0 })
		expect(plain.red('hello')).toBe('hello')
	})

	it('exposes color support detection', () => {
		expect(['object', 'boolean', 'undefined']).toContain(typeof supportsColor)
	})
})
