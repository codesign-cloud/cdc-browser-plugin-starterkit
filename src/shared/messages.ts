// Typed message contracts between the popup, content scripts and the
// background script. Keeping them in one place makes runtime messages
// as safe as regular function calls.

export type Message =
    | { type: 'get-status' }
    | { type: 'page-visited'; url: string; wordCount: number }

export interface StatusResponse {
    version: string
    installedAt: number | null
}

export function isMessage(value: unknown): value is Message {
    if (typeof value !== 'object' || value === null) return false
    const { type } = value as { type?: unknown }
    return type === 'get-status' || type === 'page-visited'
}
