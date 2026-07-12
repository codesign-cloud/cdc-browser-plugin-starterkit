import { describe, expect, it } from 'vitest'
import { isMessage } from '../src/shared/messages'

describe('isMessage', () => {
    it('accepts known message types', () => {
        expect(isMessage({ type: 'get-status' })).toBe(true)
        expect(isMessage({ type: 'page-visited', url: 'https://example.com', wordCount: 3 })).toBe(true)
    })

    it('rejects unknown or malformed values', () => {
        expect(isMessage({ type: 'unknown' })).toBe(false)
        expect(isMessage({})).toBe(false)
        expect(isMessage(null)).toBe(false)
        expect(isMessage('get-status')).toBe(false)
        expect(isMessage(42)).toBe(false)
    })
})
