import { describe, expect, it } from 'vitest'
import { deepMerge, mergeConfigs, validateManifest } from '../scripts/merge-config.js'
import { SUPPORTED_BROWSERS } from '../scripts/shared-utils.js'

describe('deepMerge', () => {
    it('merges nested objects key by key', () => {
        const result = deepMerge(
            { a: { x: 1, y: 2 }, keep: true },
            { a: { y: 3, z: 4 } }
        )
        expect(result).toEqual({ a: { x: 1, y: 3, z: 4 }, keep: true })
    })

    it('replaces arrays instead of concatenating them', () => {
        const result = deepMerge({ permissions: ['a', 'b'] }, { permissions: ['c'] })
        expect(result.permissions).toEqual(['c'])
    })

    it('replaces scalars and does not mutate the base object', () => {
        const base = { version: '1.0.0', nested: { a: 1 } }
        const result = deepMerge(base, { version: '2.0.0', nested: { a: 2 } })
        expect(result.version).toBe('2.0.0')
        expect(base.version).toBe('1.0.0')
        expect(base.nested.a).toBe(1)
    })
})

describe('mergeConfigs', () => {
    it('produces a valid manifest for every supported browser', () => {
        for (const browser of SUPPORTED_BROWSERS) {
            const manifest = mergeConfigs(browser)
            expect(validateManifest(manifest, browser), browser).toEqual([])
        }
    })

    it('uses manifest v3 everywhere', () => {
        for (const browser of SUPPORTED_BROWSERS) {
            expect(mergeConfigs(browser).manifest_version, browser).toBe(3)
        }
    })

    it('gives Chromium browsers a background service worker', () => {
        for (const browser of ['chrome', 'edge']) {
            const manifest = mergeConfigs(browser)
            expect(manifest.background.service_worker).toBe('background.js')
            expect(manifest.background.scripts).toBeUndefined()
        }
    })

    it('gives Firefox based browsers an event page, gecko id and data collection declaration', () => {
        for (const browser of ['firefox', 'tor']) {
            const manifest = mergeConfigs(browser)
            expect(manifest.background.scripts).toEqual(['background.js'])
            expect(manifest.background.service_worker).toBeUndefined()
            expect(manifest.browser_specific_settings.gecko.id).toBeTruthy()
            expect(manifest.browser_specific_settings.gecko.data_collection_permissions.required).toEqual(['none'])
        }
    })

    it('gives firefox and tor distinct extension ids', () => {
        expect(mergeConfigs('firefox').browser_specific_settings.gecko.id)
            .not.toBe(mergeConfigs('tor').browser_specific_settings.gecko.id)
    })

    it('does not use the nonexistent minimum_edge_version key', () => {
        expect(mergeConfigs('edge').minimum_edge_version).toBeUndefined()
    })

    it('never allows unsafe-eval in any CSP', () => {
        for (const browser of SUPPORTED_BROWSERS) {
            const csp = mergeConfigs(browser).content_security_policy
            expect(JSON.stringify(csp), browser).not.toContain('unsafe-eval')
        }
    })
})

describe('validateManifest', () => {
    it('flags MV2 manifests', () => {
        const manifest = mergeConfigs('chrome')
        manifest.manifest_version = 2
        expect(validateManifest(manifest, 'chrome').join()).toContain('manifest_version')
    })

    it('flags a missing 128px icon', () => {
        const manifest = mergeConfigs('chrome')
        delete manifest.icons['128']
        expect(validateManifest(manifest, 'chrome').join()).toContain('128px icon')
    })

    it('flags a service worker manifest handed to Firefox', () => {
        const manifest = mergeConfigs('chrome')
        expect(validateManifest(manifest, 'firefox').length).toBeGreaterThan(0)
    })

    it('flags unsafe-eval in the CSP', () => {
        const manifest = mergeConfigs('chrome')
        manifest.content_security_policy.extension_pages = "script-src 'self' 'unsafe-eval'"
        expect(validateManifest(manifest, 'chrome').join()).toContain('unsafe-eval')
    })
})
