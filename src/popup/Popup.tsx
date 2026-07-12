import { useEffect, useState } from 'preact/hooks'
import { browser, isExtension } from '../shared/browser'
import { loadSettings, saveSettings } from '../shared/settings'
import { Badge, Button, Card, Switch } from '../ui'

interface PageInfo {
    title: string
    headings: number
    words: number
}

/** Runs inside the inspected page via scripting.executeScript. */
function collectPageInfo(): PageInfo {
    return {
        title: document.title,
        headings: document.querySelectorAll('h1, h2, h3').length,
        words: (document.body?.innerText ?? '').split(/\s+/).filter(Boolean).length
    }
}

export function Popup() {
    const [count, setCount] = useState(0)
    const [badgeEnabled, setBadgeEnabled] = useState(true)
    const [pageInfo, setPageInfo] = useState<PageInfo | null>(null)
    const [pageError, setPageError] = useState<string | null>(null)
    const version = browser.runtime.getManifest().version

    useEffect(() => {
        void loadSettings().then(settings => setBadgeEnabled(settings.badgeEnabled))
    }, [])

    const toggleBadge = (checked: boolean) => {
        setBadgeEnabled(checked)
        void saveSettings({ badgeEnabled: checked })
    }

    const inspectPage = async () => {
        setPageError(null)
        setPageInfo(null)
        try {
            const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
            if (tab?.id == null || tab.id < 0) throw new Error('No inspectable tab found.')
            const [result] = await browser.scripting.executeScript({
                target: { tabId: tab.id },
                func: collectPageInfo
            })
            if (!result?.result) throw new Error('The page did not respond.')
            setPageInfo(result.result)
        } catch (error) {
            // Browser pages (chrome://, about:) and store pages refuse injection.
            setPageError(error instanceof Error ? error.message : 'This page cannot be inspected.')
        }
    }

    return (
        <div class="p-4 space-y-3">
            <header class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-accent" aria-hidden="true" />
                    <h1 class="text-base font-semibold">Plugin Starter</h1>
                </div>
                <Badge tone={isExtension ? 'accent' : 'neutral'}>
                    {isExtension ? `v${version}` : 'web preview'}
                </Badge>
            </header>

            <Card title="Counter">
                <div class="flex items-center justify-between">
                    <span class="text-3xl font-bold tabular-nums">{count}</span>
                    <div class="flex gap-2">
                        <Button size="sm" onClick={() => setCount(count + 1)}>Increment</Button>
                        <Button size="sm" variant="ghost" onClick={() => setCount(0)}>Reset</Button>
                    </div>
                </div>
            </Card>

            <Card title="Current page">
                <Button size="sm" variant="secondary" onClick={() => void inspectPage()}>
                    Inspect page
                </Button>
                {pageInfo && (
                    <dl class="mt-3 space-y-1 text-sm">
                        <div class="flex justify-between gap-4">
                            <dt class="text-muted shrink-0">Title</dt>
                            <dd class="truncate">{pageInfo.title || 'Untitled'}</dd>
                        </div>
                        <div class="flex justify-between">
                            <dt class="text-muted">Headings</dt>
                            <dd class="tabular-nums">{pageInfo.headings}</dd>
                        </div>
                        <div class="flex justify-between">
                            <dt class="text-muted">Words</dt>
                            <dd class="tabular-nums">{pageInfo.words}</dd>
                        </div>
                    </dl>
                )}
                {pageError && <p class="mt-3 text-xs text-danger">{pageError}</p>}
            </Card>

            <Card>
                <Switch
                    checked={badgeEnabled}
                    onChange={toggleBadge}
                    label="Toolbar badge"
                    description="Show a badge on the extension icon"
                />
            </Card>

            <footer class="flex items-center justify-between text-xs text-muted">
                <span>Edit src/popup/Popup.tsx</span>
                <Button size="sm" variant="ghost" onClick={() => void browser.runtime.openOptionsPage()}>
                    Settings
                </Button>
            </footer>
        </div>
    )
}
