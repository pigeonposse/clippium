import type { Any, Prettify } from '../_shared/_super'
import type { Clippium } from 'clippium'
import type { ClippiumData, Parsed } from 'clippium'

export type AnyPlugin = Plugin<Any, Any, Any>
export type Plugins = Record<string, AnyPlugin>

export const createPlugin = <
	To extends ClippiumData['flags'],
	From extends ClippiumData['flags'],
	Docs extends ClippiumData['flags'],
>(
	plugin: Plugin<To, From, Docs>,
): Plugin<To, From, Docs> => plugin

type ParsedFlags<F extends ClippiumData['flags']> = Pick<Parsed<{ flags: F }>, 'flags'>
type PluginUtils<F extends ClippiumData['flags']> = Prettify<
	Omit<Parameters<Clippium<ClippiumData>['fn']>[0], 'flags' | 'commands' | 'positionals'> & ParsedFlags<F>
>
type PluginCmdSharedOpts = Pick<ClippiumData, 'more' | 'examples'>

export type Plugin<
	To extends ClippiumData['flags'],
	From extends ClippiumData['flags'],
	Docs extends ClippiumData['flags'],
> = Prettify<
	PluginCmdSharedOpts & {
		/**
		 * Plugin description
		 */
		desc?: string
		/**
		 * Docs function for plugin
		 *
		 */
		docs?: Prettify<
			PluginCmdSharedOpts & {
				/**
				 * Add custom flags for use in plugin command
				 */
				flags?: Docs
				fn: (utils: PluginUtils<Docs> & { input: ClippiumData }) => Promise<string>
			}
		>
		/**
		 * Convert function for plugin
		 *
		 */
		convert?: {
			toData?: Prettify<
				PluginCmdSharedOpts & {
					/**
					 * Add custom flags for use in plugin command
					 */
					flags?: To
					fn: (utils: PluginUtils<To> & { input: string }) => Promise<ClippiumData>
				}
			>
			fromData?: Prettify<
				PluginCmdSharedOpts & {
					/**
					 * Add custom flags for use in plugin command
					 */
					flags?: From
					fn: (utils: PluginUtils<From> & { input: ClippiumData }) => Promise<string>
				}
			>
		}
	}
>
