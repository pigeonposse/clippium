import { describe, expect, it } from 'vitest'

import { getObjectFromString, getStringFromObject, getTypeFromExtension, validExtensions } from './object'

describe('getTypeFromExtension', () => {
	it('maps known extensions to their type', () => {
		expect(getTypeFromExtension('json')).toBe('json')
		expect(getTypeFromExtension('yaml')).toBe('yaml')
		expect(getTypeFromExtension('yml')).toBe('yaml')
		expect(getTypeFromExtension('toml')).toBe('toml')
		expect(getTypeFromExtension('ts')).toBe('ts')
	})

	it('returns undefined for unknown extensions', () => {
		expect(getTypeFromExtension('txt')).toBeUndefined()
	})

	it('exposes the valid extensions', () => {
		expect(validExtensions).toHaveProperty('json')
		expect(validExtensions).toHaveProperty('yaml')
		expect(validExtensions).toHaveProperty('toml')
		expect(validExtensions).toHaveProperty('js')
		expect(validExtensions).toHaveProperty('ts')
	})
})

describe('getStringFromObject', () => {
	const input = {
		name: 'cli',
		flags: { verbose: true },
	}

	it('serializes JSON', async () => {
		expect(await getStringFromObject(input, 'json')).toBe(JSON.stringify(input, null, 2))
	})

	it('serializes YAML', async () => {
		const res = await getStringFromObject(input, 'yaml')
		expect(res).toContain('name: cli')
	})

	it('serializes TOML', async () => {
		const res = await getStringFromObject(input, 'toml')
		expect(res).toContain('name = "cli"')
	})

	it('serializes JS modules', async () => {
		const res = await getStringFromObject(input, 'js')
		expect(res).toContain('export default')
		expect(res).toContain('"name": "cli"')
	})

	it('serializes TS modules', async () => {
		const res = await getStringFromObject(input, 'ts')
		expect(res).toContain('export default')
		expect(res).toContain('as const')
	})
})

describe('getObjectFromString', () => {
	it('deserializes JSON', async () => {
		expect(await getObjectFromString('{"name":"cli"}', 'json')).toEqual({ name: 'cli' })
	})

	it('deserializes YAML', async () => {
		expect(await getObjectFromString('name: cli\n', 'yaml')).toEqual({ name: 'cli' })
	})

	it('deserializes TOML', async () => {
		expect(await getObjectFromString('name = "cli"\n', 'toml')).toEqual({ name: 'cli' })
	})

	it('detects the format when no type is given', async () => {
		expect(await getObjectFromString('{"name":"cli"}')).toEqual({ name: 'cli' })
	})

	it('returns the raw string when the content is not an object (known limitation)', async () => {
		await expect(getObjectFromString('not { valid')).resolves.toBe('not { valid')
	})
})
