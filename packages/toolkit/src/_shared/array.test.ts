import { describe, expect, it } from 'vitest'

import { getNext } from './array'

describe('getNext', () => {
	it('returns the next element', () => {
		expect(getNext(['a', 'b', 'c'], 'a')).toBe('b')
		expect(getNext(['a', 'b', 'c'], 'b')).toBe('c')
	})

	it('returns undefined for the last element', () => {
		expect(getNext(['a', 'b', 'c'], 'c')).toBeUndefined()
	})

	it('returns undefined when the element is not present', () => {
		expect(getNext(['a', 'b', 'c'], 'z')).toBeUndefined()
	})

	it('returns undefined for an empty array', () => {
		expect(getNext([], 'a')).toBeUndefined()
	})

	it('returns undefined for a single element array', () => {
		expect(getNext(['a'], 'a')).toBeUndefined()
	})

	it('works with numbers and objects', () => {
		expect(getNext([1, 2, 3], 2)).toBe(3)

		const first = { id: 1 }
		const second = { id: 2 }
		expect(getNext([first, second], first)).toBe(second)
	})

	it('uses the first occurrence when there are duplicates (known limitation)', () => {
		expect(getNext(['a', 'b', 'a', 'c'], 'a')).toBe('b')
	})
})
