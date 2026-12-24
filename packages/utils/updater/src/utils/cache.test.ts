import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

const home = vi.hoisted(() => ({ dir: '' }))

vi.mock('node:os', async importOriginal => {
	const actual = await importOriginal<typeof import('node:os')>()
	return {
		...actual,
		homedir: () => home.dir,
	}
})

import { Cache } from './cache'

type Data = {
	boolean: boolean
	number: number
	string: string
	array: number[]
	nonExistent: string
}

let originalXdg: string | undefined

const ids = new Set<string>()

const createCache = () => {
	const id = `clippium-updater-test-${Math.random().toString(36).slice(2)}`
	ids.add(id)
	return {
		id,
		cache: new Cache<Data>(id),
	}
}

const getCacheFile = (id: string) => {
	if (process.platform === 'darwin') return join(home.dir, 'Library', 'Caches', `${id}.json`)

	if (process.platform === 'win32')
		return join(process.env.LOCALAPPDATA ?? join(home.dir, 'AppData', 'Local'), `${id}.json`, 'Cache')

	return join(process.env.XDG_CACHE_HOME ?? join(home.dir, '.cache'), `${id}.json`)
}

beforeAll(async () => {
	home.dir = await mkdtemp(join(tmpdir(), 'clippium-updater-cache-'))
	originalXdg = process.env.XDG_CACHE_HOME
	process.env.XDG_CACHE_HOME = join(home.dir, '.cache-xdg')

	await mkdir(join(home.dir, 'Library', 'Caches'), { recursive: true })
	await mkdir(join(home.dir, '.cache'), { recursive: true })
	await mkdir(join(home.dir, '.cache-xdg'), { recursive: true })
})

afterEach(async () => {
	for (const id of ids) await rm(getCacheFile(id), { force: true })
	ids.clear()
	vi.restoreAllMocks()
})

afterAll(async () => {
	if (originalXdg === undefined) delete process.env.XDG_CACHE_HOME
	else process.env.XDG_CACHE_HOME = originalXdg
	await rm(home.dir, {
		recursive: true,
		force: true,
	})
})

describe('Cache', () => {
	it('returns undefined for non existing keys', async () => {
		const { cache } = createCache()
		expect(await cache.get('nonExistent')).toBeUndefined()
	})

	it('stores and retrieves a boolean', async () => {
		const { cache } = createCache()
		await cache.set('boolean', true)
		expect(await cache.get('boolean')).toBe(true)
		await cache.set('boolean', false)
		expect(await cache.get('boolean')).toBe(false)
	})

	it('stores and retrieves a number', async () => {
		const { cache } = createCache()
		await cache.set('number', 12)
		expect(await cache.get('number')).toBe(12)
	})

	it('stores and retrieves a string', async () => {
		const { cache } = createCache()
		await cache.set('string', 'es')
		expect(await cache.get('string')).toBe('es')
	})

	it('stores and retrieves arrays', async () => {
		const { cache } = createCache()
		await cache.set('array', [0, 1, 2, 4])
		expect(await cache.get('array')).toEqual([0, 1, 2, 4])
	})

	it('overwrites existing values', async () => {
		const { cache } = createCache()
		await cache.set('string', 'first')
		await cache.set('string', 'second')
		expect(await cache.get('string')).toBe('second')
	})

	it('persists values between instances with the same id', async () => {
		const { id, cache } = createCache()
		await cache.set('string', 'persisted')

		const other = new Cache<Data>(id)
		expect(await other.get('string')).toBe('persisted')
	})

	it('does not share values between different ids', async () => {
		const first = createCache()
		const second = createCache()

		await first.cache.set('string', 'first')
		expect(await second.cache.get('string')).toBeUndefined()
	})

	it('writes a JSON file with the cached records', async () => {
		const { id, cache } = createCache()
		await cache.set('number', 12)

		const content = await readFile(getCacheFile(id), 'utf-8')
		expect(JSON.parse(content)).toEqual({ number: { value: 12 } })
	})

	describe('ttl', () => {
		it('returns the value before it expires', async () => {
			const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(1_000)
			const { cache } = createCache()

			await cache.set('string', 'temporary', 100)
			nowSpy.mockReturnValue(1_099)

			expect(await cache.get('string')).toBe('temporary')
		})

		it('returns undefined after it expires', async () => {
			const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(1_000)
			const { cache } = createCache()

			await cache.set('string', 'temporary', 100)
			nowSpy.mockReturnValue(1_101)

			expect(await cache.get('string')).toBeUndefined()
		})

		it('removes the expired value from the cache file', async () => {
			const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(1_000)
			const { id, cache } = createCache()

			await cache.set('string', 'temporary', 100)
			nowSpy.mockReturnValue(1_101)
			await cache.get('string')

			const content = JSON.parse(await readFile(getCacheFile(id), 'utf-8'))
			expect(content).not.toHaveProperty('string')
		})

		it('does not expire without ttl', async () => {
			const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(1_000)
			const { cache } = createCache()

			await cache.set('string', 'forever')
			nowSpy.mockReturnValue(9_999_999_999)

			expect(await cache.get('string')).toBe('forever')
		})
	})

	describe('clear', () => {
		it('removes a single key', async () => {
			const { cache } = createCache()
			await cache.set('string', 'value')
			await cache.set('number', 12)

			await cache.clear('string')

			expect(await cache.get('string')).toBeUndefined()
			expect(await cache.get('number')).toBe(12)
		})

		it('removes all keys', async () => {
			const { id, cache } = createCache()
			await cache.set('string', 'value')
			await cache.set('number', 12)

			await cache.clear()

			expect(await cache.get('string')).toBeUndefined()
			expect(await cache.get('number')).toBeUndefined()
			await expect(access(getCacheFile(id))).rejects.toThrow()
		})

		it('does not throw when the cache file does not exist', async () => {
			const { cache } = createCache()
			await expect(cache.clear()).resolves.toBeUndefined()
			await expect(cache.clear('string')).resolves.toBeUndefined()
		})

		it('ignores unknown keys', async () => {
			const { cache } = createCache()
			await cache.set('string', 'value')

			await cache.clear('nonExistent')

			expect(await cache.get('string')).toBe('value')
		})
	})

	it('recovers from a corrupted cache file', async () => {
		const { id, cache } = createCache()
		await writeFile(getCacheFile(id), 'not valid json', 'utf-8')

		expect(await cache.get('string')).toBeUndefined()

		await cache.set('string', 'recovered')
		expect(await cache.get('string')).toBe('recovered')
	})
})
