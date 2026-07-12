#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CONFIG_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'config');

function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Recursively merges override into base. Plain objects merge key by key;
 * arrays and scalars from the override replace the base value entirely,
 * so a browser config can fully redefine lists like permissions.
 */
export function deepMerge(base, override) {
    const result = { ...base };
    for (const [key, value] of Object.entries(override)) {
        result[key] = isPlainObject(result[key]) && isPlainObject(value)
            ? deepMerge(result[key], value)
            : value;
    }
    return result;
}

/**
 * Builds the manifest for a browser by layering config/<browser>.json
 * on top of config/common.json.
 */
export function mergeConfigs(browser) {
    const common = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'common.json'), 'utf8'));
    const specific = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, `${browser}.json`), 'utf8'));
    return deepMerge(common, specific);
}

/**
 * Sanity-checks a merged manifest. Returns a list of human readable
 * problems; an empty list means the manifest is valid.
 */
export function validateManifest(manifest, browser) {
    const errors = [];

    if (manifest.manifest_version !== 3) {
        errors.push(`manifest_version must be 3, got ${manifest.manifest_version}`);
    }
    for (const key of ['name', 'version', 'description']) {
        if (!manifest[key]) errors.push(`missing required field: ${key}`);
    }
    if (!manifest.action?.default_popup) {
        errors.push('missing action.default_popup');
    }
    if (!manifest.icons?.['128']) {
        errors.push('missing 128px icon (required by extension stores)');
    }

    const isGecko = browser === 'firefox' || browser === 'tor';
    if (isGecko) {
        if (!manifest.browser_specific_settings?.gecko?.id) {
            errors.push('Firefox based browsers need browser_specific_settings.gecko.id');
        }
        if (!manifest.background?.scripts?.length) {
            errors.push('Firefox based browsers need background.scripts (event page), not a service worker');
        }
    } else if (!manifest.background?.service_worker) {
        errors.push('Chromium based browsers and Safari need background.service_worker');
    }

    const csp = manifest.content_security_policy;
    if (csp && typeof csp !== 'object') {
        errors.push('MV3 content_security_policy must be an object with an extension_pages key');
    }
    if (csp?.extension_pages?.includes('unsafe-eval')) {
        errors.push("'unsafe-eval' is rejected by all extension stores");
    }

    return errors;
}
