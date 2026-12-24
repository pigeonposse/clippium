/**
 * Internationalization.
 *
 * @description Internationalize your CLI.
 */

import i18next from 'i18next'

import { I18nextCLILanguageDetector } from './detector'

import type { I18nOpts } from './types'
import type { InitOptions, i18n as I18nInstance } from 'i18next'

/**
 * Export types that can be used from outside.
 *
 */
export type { I18nOpts }

/**
 * Initializes the i18n library with the provided options and returns an i18n object with helper methods.
 *
 * @param   {import('./types.ts').I18nOpts} opts - Options for configuring i18n.
 * @returns {Promise<object>}                    - An object with helper methods for managing localization.
 * @example
 * import { i18n } from '@clippium/i18n'
 *
 * const I18N = await i18n({
 *   locales: {
 *     en: { general: { greet: '🇬🇧 Hello pigeon' } },
 *     es: { general: { greet: '🇪🇸 Hola paloma' } }
 *   },
 * });
 *
 * const currentLang = I18N.getCurrentLang();
 * const availableLangs = I18N.getLangs();
 * const translatedString = I18N._('general:greet');
 *
 * console.log(
 *   currentLang,
 *   availableLangs,  // returns ['es', 'en']
 *   translatedString
 * )
 *
 * // change lang to spanish
 * I18N.changeLang('es')
 *
 * console.log(I18N.getCurrentLang()) // returns 'es'
 */
export async function i18n<Opts extends I18nOpts>(opts: Opts) {
	type GetLang<L> = L extends Record<infer U extends string, L[keyof L]> ? `${U}` : string
	type Lang = GetLang<Opts['locales']>

	type GetTParams<L> =
		L extends Record<infer U extends string, infer V>
			? V extends Record<infer W extends string, infer X>
				? X extends Record<infer I extends string, unknown>
					? `${U}:${W}:${I}`
					: `${U}:${W}`
				: string
			: string
	type TParam = GetTParams<Opts['locales'][keyof Opts['locales']]>

	const instance: I18nInstance = i18next.createInstance()
	const lang = opts.defaultLocale || Object.keys(opts.locales)[0]
	const options: InitOptions = {
		initAsync: false,
		resources: opts.locales as InitOptions['resources'],
		fallbackLng: lang,
	}

	if (!opts.defaultLocale) await instance.use(I18nextCLILanguageDetector).init(options)
	else
		await instance.init({
			...options,
			lng: opts.defaultLocale,
		})

	const translate = instance.t.bind(instance) as unknown as (key: string, tOpts?: Record<string, unknown>) => string
	const langs = Object.keys(opts.locales) as Lang[]
	const getCurrentLang = (): Lang => {
		const curr = instance.language as Lang | undefined
		if (curr && langs.includes(curr)) return curr
		if (curr) {
			const matchedLang = langs.find(lang => curr.startsWith(lang))
			if (matchedLang) return matchedLang
		}
		return langs[0]
	}

	return {
		/**
		 * Retrieves the object with the current language translations.
		 *
		 * @returns {string} - The object with the current language translations.
		 * @example
		 * const { getCurrentLocales } = await i18n({
		 *   // your config
		 * })
		 * const locales = await getCurrentLocales();
		 * console.log(locales)
		 */
		getCurrentLocales: async () => opts.locales[getCurrentLang()],
		/**
		 * Retrieves the object with the current language translations.
		 *
		 * @param   {string} lang - Lang string.
		 * @returns {string}      - The object with the current language translations.
		 * @example
		 * const { getLocales } = await i18n({
		 *   // your config
		 * })
		 * const locales = await getLocales();
		 * console.log(locales)
		 */
		getLocales: async (lang?: Lang) => (lang ? opts.locales[lang] : opts.locales),
		/**
		 * Retrieves the ID of the current locale.
		 *
		 * @returns {string} - The ID of the current locale.
		 * @example
		 * const { getCurrentLang } = await i18n({
		 *   // your config
		 * })
		 * const currentLang = getCurrentLang();
		 * console.log(currentLang) // Returns for example: 'es'
		 */
		getCurrentLang: (): Lang => getCurrentLang(),
		/**
		 * Retrieves an array of available locales.
		 *
		 * @returns {string[]} - An array of available locales.
		 * @example
		 * const { getLangs } = await i18n({
		 *   // your config
		 * })
		 * const appLocales = getLangs()
		 * console.log(appLocales) // Returns for example: ['en', 'es', 'de']
		 */
		getLangs: (): Lang[] => langs,
		/**
		 * Translates a given string key to the current locale.
		 *
		 * @param   {string} value - The key to translate.
		 * @param   {object} opts  - The opts to translate.
		 * @returns {string}       - The translated string.
		 * @example
		 * const { t } = await i18n({
		 * // your config
		 * })
		 * console.log( t('general:greet') )
		 */
		t: (value: TParam, tOpts?: Record<string, unknown>): string => translate(value, tOpts),
		/**
		 * Change language.
		 *
		 * @param   {string}           lang - Lang string.
		 * @returns {Promise<boolean>}      - Returns `true` if is changed.
		 * @example
		 * const { changeLanguage } = yourI18nInstance
		 * // change lang to spanish
		 * const isChanged = changeLang('es')
		 */
		changeLang: async (lang: Lang) => {
			if (!langs.includes(lang)) return false
			try {
				await instance.changeLanguage(lang)
				return true
			} catch {
				return false
			}
		},
	}
}
