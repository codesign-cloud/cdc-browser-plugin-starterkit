// Unified WebExtension API entry point.
//
// Compatibility nuances this file absorbs:
// - Firefox, Tor Browser and Safari expose the promise based `browser`
//   namespace. Chromium exposes `chrome`, whose MV3 APIs are also promise
//   based, so aliasing is enough and no polyfill dependency is needed.
// - When neither namespace exists (plain `npm run dev` in a browser tab),
//   a lightweight mock backed by localStorage is used so the popup and
//   options pages stay usable with HMR during UI development.

export interface Tab {
    id?: number
    title?: string
    url?: string
    active: boolean
}

export interface StorageChange {
    oldValue?: unknown
    newValue?: unknown
}

export interface BrowserApi {
    runtime: {
        getManifest(): { name: string; version: string }
        sendMessage(message: unknown): Promise<unknown>
        openOptionsPage(): Promise<void>
        onMessage: {
            addListener(
                callback: (
                    message: unknown,
                    sender: unknown,
                    sendResponse: (response?: unknown) => void
                ) => boolean | void
            ): void
        }
        onInstalled: {
            addListener(callback: (details: { reason: string }) => void): void
        }
    }
    storage: {
        local: {
            get(keys?: string | string[] | null): Promise<Record<string, unknown>>
            set(items: Record<string, unknown>): Promise<void>
        }
        onChanged: {
            addListener(
                callback: (changes: Record<string, StorageChange>, area: string) => void
            ): void
        }
    }
    tabs: {
        query(info: { active?: boolean; currentWindow?: boolean }): Promise<Tab[]>
    }
    scripting: {
        executeScript<T>(injection: {
            target: { tabId: number }
            func: () => T
        }): Promise<Array<{ result?: T }>>
    }
    action: {
        setBadgeText(details: { text: string }): Promise<void>
        setBadgeBackgroundColor(details: { color: string }): Promise<void>
    }
}

const globals = globalThis as { browser?: BrowserApi; chrome?: BrowserApi }

function createWebPreviewMock(): BrowserApi {
    const STORAGE_KEY = 'cdc-starter-mock-storage'
    const readAll = (): Record<string, unknown> =>
        JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')

    return {
        runtime: {
            getManifest: () => ({ name: 'CDC Browser Plugin Starter', version: 'dev' }),
            sendMessage: async () => undefined,
            openOptionsPage: async () => {
                location.href = '/options.html'
            },
            onMessage: { addListener: () => {} },
            onInstalled: { addListener: () => {} }
        },
        storage: {
            local: {
                get: async keys => {
                    const all = readAll()
                    if (keys == null) return all
                    const wanted = Array.isArray(keys) ? keys : [keys]
                    return Object.fromEntries(wanted.filter(k => k in all).map(k => [k, all[k]]))
                },
                set: async items => {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readAll(), ...items }))
                }
            },
            onChanged: { addListener: () => {} }
        },
        tabs: {
            query: async () => [{ id: -1, title: document.title, url: location.href, active: true }]
        },
        scripting: {
            executeScript: async () => {
                throw new Error('Page inspection needs the extension runtime. Load the build in a browser to try it.')
            }
        },
        action: {
            setBadgeText: async () => {},
            setBadgeBackgroundColor: async () => {}
        }
    }
}

// Ordinary web pages in Chromium expose a stub window.chrome object, so
// probing for a real API member is required, not just the namespace.
function pickExtensionApi(): BrowserApi | undefined {
    for (const candidate of [globals.browser, globals.chrome]) {
        if (typeof candidate?.runtime?.getManifest === 'function') return candidate
    }
    return undefined
}

const api = pickExtensionApi()

/** True when running inside a real extension context. */
export const isExtension = api !== undefined

export const browser: BrowserApi = api ?? createWebPreviewMock()
