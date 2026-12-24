import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { I18nextCLILanguageDetector } from './detector'

const envKeys = ['LC_ALL', 'LC_MESSAGES', 'LANG', 'LANGUAGE']
const supported = ['en', 'es', 'fr', 'de']
const services = {
	languageUtils: {
		isSupportedCode: (code: string) => supported.includes(code.split('-')[0]),
		formatLanguageCode: (code: string) => code,
	},
}

const createDetector = (fallbackLng?: string | string[]) => {
	const detector = new I18nextCLILanguageDetector()
	detector.init(services as never, {}, { fallbackLng })
	return detector
}

describe('I18nextCLILanguageDetector', () => {
	let originalEnv: Record<string, string | undefined>

	beforeEach(() => {
		originalEnv = Object.fromEntries(envKeys.map(key => [key, process.env[key]]))
		for (const key of envKeys) delete process.env[key]
	})

	afterEach(() => {
		for (const key of envKeys) {
			const value = originalEnv[key]
			if (value === undefined) delete process.env[key]
			else process.env[key] = value
		}
	})

	it('exposes the language detector type', () => {
		expect(I18nextCLILanguageDetector.type).toBe('languageDetector')
		expect(new I18nextCLILanguageDetector().type).toBe('languageDetector')
	})

	it('detects the language from LC_ALL', () => {
		process.env.LC_ALL = 'es_ES.UTF-8'
		expect(createDetector().detect()).toBe('es-ES')
	})

	it('gives priority to LC_ALL over the other variables', () => {
		process.env.LC_ALL = 'fr_FR.UTF-8'
		process.env.LANG = 'es_ES.UTF-8'
		expect(createDetector().detect()).toBe('fr-FR')
	})

	it('falls back to LC_MESSAGES', () => {
		process.env.LC_MESSAGES = 'de_DE.UTF-8'
		expect(createDetector().detect()).toBe('de-DE')
	})

	it('falls back to LANG', () => {
		process.env.LANG = 'es_ES.UTF-8'
		expect(createDetector().detect()).toBe('es-ES')
	})

	it('falls back to LANGUAGE', () => {
		process.env.LANGUAGE = 'fr_FR.UTF-8'
		expect(createDetector().detect()).toBe('fr-FR')
	})

	it('detects multiple languages', () => {
		process.env.LC_ALL = 'es_ES.UTF-8:fr_FR.UTF-8'
		expect(createDetector().detect()).toEqual(['es-ES', 'fr-FR'])
	})

	it('returns an empty list for unsupported locales (known limitation)', () => {
		process.env.LC_ALL = 'it_IT.UTF-8'
		expect(createDetector().detect()).toEqual([])
	})

	it('returns an empty list for the C locale (known limitation)', () => {
		process.env.LC_ALL = 'C'
		expect(createDetector('en').detect()).toEqual([])
	})

	it('uses the string fallback', () => {
		expect(createDetector('en').detect()).toBe('en')
	})

	it('uses the array fallback', () => {
		expect(createDetector(['en', 'es']).detect()).toEqual(['en', 'es'])
	})

	it('returns undefined without locale or fallback', () => {
		expect(createDetector().detect()).toBeUndefined()
	})

	it('does not persist the language', () => {
		expect(createDetector().cacheUserLanguage()).toBeUndefined()
	})
})
