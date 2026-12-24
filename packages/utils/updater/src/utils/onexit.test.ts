import { afterEach, describe, expect, it, vi } from 'vitest'

type Listener = () => void

const loadOnExit = async (isBrowser: boolean) => {
	vi.resetModules()
	vi.doMock('./sys', () => ({ isBrowser }))
	return (await import('./onexit')).onExit
}

const createBrowserEnv = () => {
	const windowListeners: Record<string, Listener[]> = {}
	const documentListeners: Record<string, Listener[]> = {}

	const windowMock = {
		addEventListener: vi.fn((type: string, listener: Listener) => {
			;(windowListeners[type] ??= []).push(listener)
		}),
	}
	const documentMock = {
		visibilityState: 'visible' as DocumentVisibilityState,
		addEventListener: vi.fn((type: string, listener: Listener) => {
			;(documentListeners[type] ??= []).push(listener)
		}),
	}

	vi.stubGlobal('window', windowMock)
	vi.stubGlobal('document', documentMock)

	return {
		windowMock,
		documentMock,
		windowListeners,
		documentListeners,
		fireWindow: (type: string) => windowListeners[type]?.forEach(listener => listener()),
		fireDocument: (type: string) => documentListeners[type]?.forEach(listener => listener()),
	}
}

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	vi.doUnmock('./sys')
})

describe('onExit (node)', () => {
	it('registers a beforeExit listener', async () => {
		const onSpy = vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)
		const cb = vi.fn()

		await onExit(cb)

		expect(onSpy).toHaveBeenCalledWith('beforeExit', expect.any(Function))
	})

	it('does not call the callback when registering', async () => {
		vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)
		const cb = vi.fn()

		await onExit(cb)

		expect(cb).not.toHaveBeenCalled()
	})

	it('calls the callback when the exit listener is emitted', async () => {
		const onSpy = vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)
		const cb = vi.fn()

		await onExit(cb)
		const listener = onSpy.mock.calls[0]?.[1] as unknown as Listener
		listener()

		expect(cb).toHaveBeenCalledTimes(1)
	})

	it('supports async callbacks', async () => {
		const onSpy = vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)
		let called = false

		await onExit(async () => {
			await Promise.resolve()
			called = true
		})
		const listener = onSpy.mock.calls[0]?.[1] as unknown as Listener
		listener()
		await Promise.resolve()

		expect(called).toBe(true)
	})

	it('resolves after registering the listener', async () => {
		vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)

		await expect(onExit(() => {})).resolves.toBeUndefined()
	})

	it('catches and logs callback errors', async () => {
		const onSpy = vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)
		const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

		await onExit(() => {
			throw new Error('boom')
		})
		const listener = onSpy.mock.calls[0]?.[1] as unknown as Listener
		listener()
		await Promise.resolve()

		expect(spy).toHaveBeenCalledWith('Error in onExit callback:', expect.any(Error))
	})

	it('registers one listener per call (known limitation)', async () => {
		const onSpy = vi.spyOn(process, 'once').mockReturnValue(process)
		const onExit = await loadOnExit(false)

		await onExit(() => {})
		await onExit(() => {})

		expect(onSpy).toHaveBeenCalledTimes(2)
	})
})

describe('onExit (browser)', () => {
	it('registers beforeunload and visibilitychange listeners', async () => {
		const env = createBrowserEnv()
		const onExit = await loadOnExit(true)

		await onExit(() => {})

		expect(env.windowMock.addEventListener).toHaveBeenCalledWith('beforeunload', expect.any(Function))
		expect(env.documentMock.addEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
	})

	it('calls the callback on beforeunload', async () => {
		const env = createBrowserEnv()
		const onExit = await loadOnExit(true)
		const cb = vi.fn()

		await onExit(cb)
		env.fireWindow('beforeunload')

		expect(cb).toHaveBeenCalledTimes(1)
	})

	it('calls the callback when the document becomes hidden', async () => {
		const env = createBrowserEnv()
		const onExit = await loadOnExit(true)
		const cb = vi.fn()

		await onExit(cb)
		env.fireDocument('visibilitychange')
		expect(cb).not.toHaveBeenCalled()

		env.documentMock.visibilityState = 'hidden'
		env.fireDocument('visibilitychange')

		expect(cb).toHaveBeenCalledTimes(1)
	})

	it('calls the callback only once', async () => {
		const env = createBrowserEnv()
		const onExit = await loadOnExit(true)
		const cb = vi.fn()

		await onExit(cb)
		env.documentMock.visibilityState = 'hidden'
		env.fireWindow('beforeunload')
		env.fireDocument('visibilitychange')
		env.fireWindow('beforeunload')

		expect(cb).toHaveBeenCalledTimes(1)
	})

	it('catches callback errors and logs them', async () => {
		const env = createBrowserEnv()
		const onExit = await loadOnExit(true)
		const error = new Error('boom')
		const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

		await onExit(() => {
			throw error
		})
		env.fireWindow('beforeunload')
		await Promise.resolve()

		expect(spy).toHaveBeenCalledWith('Error in onExit callback:', error)
	})

	it('supports async callbacks', async () => {
		const env = createBrowserEnv()
		const onExit = await loadOnExit(true)
		let called = false

		await onExit(async () => {
			await Promise.resolve()
			called = true
		})
		env.fireWindow('beforeunload')
		await Promise.resolve()

		expect(called).toBe(true)
	})

	it('resolves after registering the listeners', async () => {
		createBrowserEnv()
		const onExit = await loadOnExit(true)

		await expect(onExit(() => {})).resolves.toBeUndefined()
	})
})
