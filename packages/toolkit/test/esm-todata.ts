/**
 * Description NOT visible
 *
 * @param   {number} a - This description for "a" visible in clippiumData
 * @param   {number} b - This description for "b" visible in clippiumData
 * @returns {number}   - Return de "+" for the paramters (visible in clippiumData)
 */
export function add(a: number, b: number = 2): number {
	return a + b
}

export const object = {
	a: 1,
	b: 2,
}

export const fn = async (opts?: Partial<typeof object>) => opts

export const another = async (opts: { a: number; b: number }) => opts
