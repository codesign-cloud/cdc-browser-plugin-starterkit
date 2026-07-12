import { beforeEach, describe, expect, it, vi } from 'vitest'

type ChangeListener = (changes: Record<string, { oldValue?: unknown; newValue?: unknown }>, area: string) => void

/** Minimal in-memory stand-in for the chrome.storage API. */
function fakeChrome() {
    const store: Record<string, unknown> = {}
    const listeners: ChangeListener[] = []
    return {
        store,
        runtime: { getManifest: () => ({ name: 'test', version: '0.0.0' }) },
        storage: {
            local: {
                get: async (keys?: string | string[] | null) => {
                    if (keys == null) return { ...store }
                    const wanted = Array.isArray(keys) ? keys : [keys]
                    return Object.fromEntries(wanted.filter(k => k in store).map(k => [k, store[k]]))
                },
                set: async (items: Record<string, unknown>) => {
                    const changes: Record<string, { oldValue?: unknown; newValue?: unknown }> = {}
                    for (const [key, value] of Object.entries(items)) {
                        changes[key] = { oldValue: store[key], newValue: value }
                        store[key] = value
                    }
                    listeners.forEach(listener => listener(changes, 'local'))
                }
            },
            onChanged: { addListener: (cb: ChangeListener) => listeners.push(cb) }
        }
    }
}

async function importSettings(chrome: ReturnType<typeof fakeChrome>) {
    vi.resetModules()
    vi.stubGlobal('chrome', chrome)
    return import('../src/shared/settings')
}

describe('settings', () => {
    beforeEach(() => {
        vi.unstubAllGlobals()
    })

    it('returns defaults when storage is empty', async () => {
        const settings = await importSettings(fakeChrome())
        expect(await settings.loadSettings()).toEqual(settings.DEFAULT_SETTINGS)
    })

    it('persists a partial patch merged over existing values', async () => {
        const chrome = fakeChrome()
        const settings = await importSettings(chrome)

        await settings.saveSettings({ nickname: 'dj' })
        await settings.saveSettings({ badgeEnabled: false })

        expect(await settings.loadSettings()).toEqual({ nickname: 'dj', badgeEnabled: false })
    })

    it('fills in defaults for keys missing from stored settings', async () => {
        const chrome = fakeChrome()
        chrome.store['settings'] = { nickname: 'old' }
        const settings = await importSettings(chrome)

        expect(await settings.loadSettings()).toEqual({ nickname: 'old', badgeEnabled: true })
    })

    it('notifies listeners with complete settings on change', async () => {
        const settings = await importSettings(fakeChrome())
        const seen: unknown[] = []

        settings.onSettingsChanged(value => seen.push(value))
        await settings.saveSettings({ badgeEnabled: false })

        expect(seen).toEqual([{ badgeEnabled: false, nickname: '' }])
    })
})
