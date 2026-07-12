import { browser } from './browser'

export interface Settings {
    badgeEnabled: boolean
    nickname: string
}

export const DEFAULT_SETTINGS: Settings = {
    badgeEnabled: true,
    nickname: ''
}

const SETTINGS_KEY = 'settings'

export async function loadSettings(): Promise<Settings> {
    const stored = await browser.storage.local.get(SETTINGS_KEY)
    return { ...DEFAULT_SETTINGS, ...(stored[SETTINGS_KEY] as Partial<Settings> | undefined) }
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
    const next = { ...(await loadSettings()), ...patch }
    await browser.storage.local.set({ [SETTINGS_KEY]: next })
    return next
}

/** Invokes the callback with fresh settings whenever they change in storage. */
export function onSettingsChanged(callback: (settings: Settings) => void): void {
    browser.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes[SETTINGS_KEY]) {
            const value = changes[SETTINGS_KEY].newValue as Partial<Settings> | undefined
            callback({ ...DEFAULT_SETTINGS, ...value })
        }
    })
}
