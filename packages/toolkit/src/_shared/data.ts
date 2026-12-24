import { file2object } from '../convert/_super'

import type { ClippiumData } from 'clippium'

/**
 * Read a Clippium data object from a path, URL or inline content.
 * Throws when the content is not a Clippium data object.
 *
 * @param input
 */
export const readClippiumData = async (input: string): Promise<ClippiumData> => {
	try {
		const data = await file2object<ClippiumData>(input)
		if (!data || typeof data !== 'object' || Array.isArray(data))
			throw new Error('Invalid input: expected a Clippium data object')

		return data
	} catch (e) {
		throw new Error(`Error reading input file: ${e instanceof Error ? e.message : 'Unknown error'}`, { cause: e })
	}
}
