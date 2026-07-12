#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeConfigs, validateManifest } from './merge-config.js';

export const ROOT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SUPPORTED_BROWSERS = ['chrome', 'edge', 'firefox', 'safari', 'tor'];

/**
 * Validates a browser argument from the command line.
 * Exits the process with a helpful message on invalid input.
 */
export function validateBrowser(browser) {
    if (!browser) {
        console.error(`Please specify a browser: ${SUPPORTED_BROWSERS.join(', ')}`);
        process.exit(1);
    }
    if (!SUPPORTED_BROWSERS.includes(browser)) {
        console.error(`Unsupported browser: ${browser}. Supported browsers: ${SUPPORTED_BROWSERS.join(', ')}`);
        process.exit(1);
    }
    return browser;
}

export function ensureDirectoryExists(dirPath) {
    fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Verifies that the build output exists and contains the expected entry files.
 * Exits with a message pointing at "npm run build" when something is missing.
 */
export function ensureDistDirectory() {
    const distDir = path.join(ROOT_DIR, 'dist');
    const expected = ['popup.html', 'options.html', 'background.js', 'content.js'];
    const missing = expected.filter(file => !fs.existsSync(path.join(distDir, file)));

    if (missing.length > 0) {
        console.error(`Build output incomplete (missing: ${missing.join(', ')}). Run "npm run build" first.`);
        process.exit(1);
    }
    return distDir;
}

/**
 * Generates and writes a validated manifest.json for the given browser.
 */
export function createManifest(browser, targetDir) {
    console.log(`Creating ${browser} manifest...`);
    const manifest = mergeConfigs(browser);
    const errors = validateManifest(manifest, browser);
    if (errors.length > 0) {
        throw new Error(`Invalid ${browser} manifest:\n  ${errors.join('\n  ')}`);
    }
    fs.writeFileSync(path.join(targetDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}
