import { useEffect, useState } from 'preact/hooks'
import { browser, isExtension } from '../shared/browser'
import { loadSettings, saveSettings, type Settings } from '../shared/settings'
import type { StatusResponse } from '../shared/messages'
import { Badge, Card, Switch, TextField } from '../ui'

export function Options() {
    const [settings, setSettings] = useState<Settings | null>(null)
    const [status, setStatus] = useState<StatusResponse | null>(null)

    useEffect(() => {
        void loadSettings().then(setSettings)
        if (isExtension) {
            void browser.runtime
                .sendMessage({ type: 'get-status' })
                .then(response => setStatus(response as StatusResponse))
                .catch(() => setStatus(null))
        }
    }, [])

    const update = (patch: Partial<Settings>) => {
        setSettings(previous => (previous ? { ...previous, ...patch } : previous))
        void saveSettings(patch)
    }

    if (!settings) return null

    return (
        <div class="max-w-xl mx-auto p-6 space-y-4">
            <header class="flex items-center justify-between">
                <h1 class="text-xl font-semibold">Settings</h1>
                <Badge tone="neutral">{browser.runtime.getManifest().name}</Badge>
            </header>

            <Card title="General">
                <div class="space-y-4">
                    <TextField
                        label="Nickname"
                        value={settings.nickname}
                        placeholder="How should we greet you?"
                        onInput={nickname => update({ nickname })}
                    />
                    <Switch
                        checked={settings.badgeEnabled}
                        onChange={badgeEnabled => update({ badgeEnabled })}
                        label="Toolbar badge"
                        description="Show a badge on the extension icon"
                    />
                </div>
            </Card>

            <Card title="About">
                <dl class="space-y-1 text-sm">
                    <div class="flex justify-between">
                        <dt class="text-muted">Version</dt>
                        <dd>{status?.version ?? browser.runtime.getManifest().version}</dd>
                    </div>
                    <div class="flex justify-between">
                        <dt class="text-muted">Installed</dt>
                        <dd>
                            {status?.installedAt
                                ? new Date(status.installedAt).toLocaleDateString()
                                : 'unknown'}
                        </dd>
                    </div>
                </dl>
            </Card>

            <p class="text-xs text-muted">
                Settings persist via browser.storage.local and sync live to the
                background script, which updates the toolbar badge.
            </p>
        </div>
    )
}
