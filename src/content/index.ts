// Content script. Declared in the manifest for https://example.com/* as a
// demo; widen the matches in config/common.json for real projects.
//
// Compatibility nuance: Firefox treats content script host permissions as
// opt-in under MV3, so users may need to grant site access in the
// extension's settings before this runs there. Chromium injects
// automatically on matching pages.

import { browser } from '../shared/browser'
import type { Message } from '../shared/messages'

const wordCount = (document.body?.innerText ?? '').split(/\s+/).filter(Boolean).length

const message: Message = {
    type: 'page-visited',
    url: location.href,
    wordCount
}

void browser.runtime.sendMessage(message).catch(() => {
    // The background worker may be asleep or unavailable; nothing to do.
})
