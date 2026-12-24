/**
 * Return the element that comes after `current` in `arr`.
 *
 * @template                 T
 * @param    {T[]}           arr     - Array to search in.
 * @param    {T}             current - Element whose next sibling is requested.
 * @returns  {T | undefined}         The next element, or `undefined` when `current` is the last element or is not present in `arr`.
 * @example
 * getNext( [ 'a', 'b', 'c' ], 'a' ) // 'b'
 * getNext( [ 'a', 'b', 'c' ], 'c' ) // undefined
 * getNext( [ 'a', 'b', 'c' ], 'z' ) // undefined
 */
export const getNext = <T>(arr: T[], current: T): T | undefined => {
	const index = arr.indexOf(current)
	if (index === -1 || index === arr.length - 1) return undefined
	return arr[index + 1]
}
