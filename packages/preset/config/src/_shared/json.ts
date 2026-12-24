import { type CommonObj } from './_super'

export const getObjectFromJSONContent = async <Res extends CommonObj = CommonObj>(content: string) => {
	return JSON.parse(content) as Res
}
/**
 * The extension for JSON files.
 */
export const jsonExtension = { json: 'json' } as const
