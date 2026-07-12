#!/usr/bin/env node

import { validateBrowser, ensureDistDirectory, createManifest } from './shared-utils.js';

const LOAD_INSTRUCTIONS = {
    chrome: 'Open chrome://extensions, enable Developer mode, click "Load unpacked" and select dist/.',
    edge: 'Open edge://extensions, enable Developer mode, click "Load unpacked" and select dist/.',
    firefox: 'Open about:debugging#/runtime/this-firefox, click "Load Temporary Add-on..." and select dist/manifest.json.',
    safari: 'Run: xcrun safari-web-extension-converter dist/ (requires Xcode on macOS), then build the generated app.',
    tor: 'Open about:debugging#/runtime/this-firefox in Tor Browser, click "Load Temporary Add-on..." and select dist/manifest.json.'
};

const browser = validateBrowser(process.argv[2]);

console.log(`Setting up development environment for ${browser}...`);

const distDir = ensureDistDirectory();
createManifest(browser, distDir);

console.log(`Development setup complete for ${browser}.`);
console.log(LOAD_INSTRUCTIONS[browser]);
