import { isBrowser, getCachePath } from './sys'

type CacheValue<T> = {
	value: T
	expiresAt?: number
}
type CacheRecord = Record<string, CacheValue<unknown>>

export class Cache<Data extends Record<string, unknown> = Record<string, unknown>> {
	readonly #id: string

	constructor(id: string) {
		this.#id = id
	}

	#getKey(key: keyof Data) {
		return `${this.#id}:${String(key)}`
	}

	async #getFile() {
		return await getCachePath(this.#id + '.json')
	}

	async #readFile(cacheFile: string): Promise<CacheRecord> {
		try {
			const { readFile } = await import('node:fs/promises')
			const content = await readFile(cacheFile, 'utf-8')
			const parsed = JSON.parse(content)
			return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
		} catch {
			return {}
		}
	}

	async #writeFile(cacheFile: string, cache: CacheRecord) {
		const { mkdir, rename, writeFile } = await import('node:fs/promises')
		const { dirname } = await import('node:path')
		await mkdir(dirname(cacheFile), { recursive: true })
		const tempFile = `${cacheFile}.${process.pid}.${Date.now()}.tmp`
		await writeFile(tempFile, JSON.stringify(cache, null, 2), 'utf-8')
		await rename(tempFile, cacheFile)
	}

	async set<K extends keyof Data>(key: K, value: Data[K], ttlMs?: number): Promise<void> {
		const record: CacheValue<Data[K]> = {
			value,
			expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
		}

		if (isBrowser) localStorage.setItem(this.#getKey(key), JSON.stringify(record))
		else {
			const cacheFile = await this.#getFile()
			const cache = await this.#readFile(cacheFile)
			cache[String(key)] = record
			await this.#writeFile(cacheFile, cache)
		}
	}

	async get<K extends keyof Data>(key: K): Promise<Data[K] | undefined> {
		const now = Date.now()

		if (isBrowser) {
			const item = localStorage.getItem(this.#getKey(key))
			if (!item) return undefined

			try {
				const record: CacheValue<Data[K]> = JSON.parse(item)
				if (record.expiresAt && record.expiresAt < now) {
					localStorage.removeItem(this.#getKey(key))
					return undefined
				}
				return record.value
			} catch {
				return undefined
			}
		}

		const cacheFile = await this.#getFile()
		const cache = await this.#readFile(cacheFile)
		const record = cache[String(key)] as CacheValue<Data[K]> | undefined
		if (!record) return undefined

		if (record.expiresAt && record.expiresAt < now) {
			delete cache[String(key)]
			await this.#writeFile(cacheFile, cache)
			return undefined
		}

		return record.value
	}

	async clear(key?: keyof Data): Promise<void> {
		if (isBrowser) {
			if (key) localStorage.removeItem(this.#getKey(key))
			else {
				const prefix = `${this.#id}:`
				const keys: string[] = []
				for (let i = 0; i < localStorage.length; i++) {
					const itemKey = localStorage.key(i)
					if (itemKey?.startsWith(prefix)) keys.push(itemKey)
				}
				for (const itemKey of keys) localStorage.removeItem(itemKey)
			}
			return
		}

		const { unlink } = await import('node:fs/promises')
		const cacheFile = await this.#getFile()

		try {
			if (key) {
				const cache = await this.#readFile(cacheFile)
				if (!(String(key) in cache)) return
				delete cache[String(key)]
				await this.#writeFile(cacheFile, cache)
			} else await unlink(cacheFile)
		} catch {
			// ignore missing cache file
		}
	}
}
