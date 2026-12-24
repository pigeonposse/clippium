import type { Plugins } from '../plugin'
import type { ClippiumData } from 'clippium'

export type PluginFlags = Record<string, unknown>

const getPlugin = (plugins: Plugins, key: string) => {
	const plugin = plugins[key]
	if (!plugin) throw new Error(`Plugin "${key}" not found`)
	return plugin
}

export const getToDataPlugin = (plugins: Plugins, key: string) => {
	const plugin = getPlugin(plugins, key)
	if (!plugin.convert?.toData) throw new Error(`Plugin "${key}" does not support toData conversion`)
	return plugin.convert.toData
}

export const getFromDataPlugin = (plugins: Plugins, key: string) => {
	const plugin = getPlugin(plugins, key)
	if (!plugin.convert?.fromData) throw new Error(`Plugin "${key}" does not support fromData conversion`)
	return plugin.convert.fromData
}

export const getDocsPlugin = (plugins: Plugins, key: string) => {
	const plugin = getPlugin(plugins, key)
	if (!plugin.docs) throw new Error(`Plugin "${key}" does not support docs`)
	return plugin.docs
}

const pluginUtils = (flags: PluginFlags, utils?: unknown) => ({
	flags,
	utils: utils ?? { parsedArgv: { _: [] } },
})

export const convertToData = async (opts: {
	plugins: Plugins
	key: string
	input: string
	flags?: PluginFlags
	utils?: unknown
}): Promise<ClippiumData> => {
	const plugin = getToDataPlugin(opts.plugins, opts.key)
	return await plugin.fn({
		input: opts.input,
		...pluginUtils(opts.flags ?? {}, opts.utils),
	} as Parameters<typeof plugin.fn>[0])
}

export const convertFromData = async (opts: {
	plugins: Plugins
	key: string
	input: ClippiumData
	flags?: PluginFlags
	utils?: unknown
}): Promise<string> => {
	const plugin = getFromDataPlugin(opts.plugins, opts.key)
	return await plugin.fn({
		input: opts.input,
		...pluginUtils(opts.flags ?? {}, opts.utils),
	} as Parameters<typeof plugin.fn>[0])
}

export const getConverters = (plugins: Plugins) => Object.keys(plugins).filter(key => !!plugins[key]?.convert?.toData)
