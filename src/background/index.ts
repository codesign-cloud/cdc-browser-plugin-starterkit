// Background script. Runs as a service worker in Chromium and Safari,
// and as an event page in Firefox and Tor Browser. Both are ephemeral:
// never keep state in module scope, always persist to storage.

import { browser } from '../shared/browser'
import { isMessage, type StatusResponse } from '../shared/messages'
import { DEFAULT_SETTINGS, loadSettings, onSettingsChanged, type Settings } from '../shared/settings'

const INSTALLED_AT_KEY = 'installedAt'

async function applyBadge(settings: Settings): Promise<void> {
    await browser.action.setBadgeBackgroundColor({ color: '#6366f1' })
    await browser.action.setBadgeText({ text: settings.badgeEnabled ? 'on' : '' })
}

browser.runtime.onInstalled.addListener(async details => {
    if (details.reason === 'install') {
        await browser.storage.local.set({
            [INSTALLED_AT_KEY]: Date.now(),
            settings: DEFAULT_SETTINGS
        })
    }
    await applyBadge(await loadSettings())
})

onSettingsChanged(settings => {
    void applyBadge(settings)
})

// Compatibility nuance: Chromium ignores promises returned from onMessage
// listeners, so the portable pattern is sendResponse plus "return true"
// to keep the channel open for the async reply.
browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!isMessage(message)) return

    if (message.type === 'get-status') {
        void browser.storage.local.get(INSTALLED_AT_KEY).then(stored => {
            const response: StatusResponse = {
                version: browser.runtime.getManifest().version,
                installedAt: (stored[INSTALLED_AT_KEY] as number | undefined) ?? null
            }
            sendResponse(response)
        })
        return true
    }

    if (message.type === 'page-visited') {
        console.log(`[starter] content script reported ${message.wordCount} words on ${message.url}`)
    }
})
