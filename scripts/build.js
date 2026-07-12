#!/usr/bin/env node

// Builds the extension in three passes:
//   1. Extension pages (popup.html, options.html) via vite.config.ts
//   2. background.js as a single-file IIFE bundle
//   3. content.js as a single-file IIFE bundle
//
// Background and content scripts are bundled separately because module
// support differs across browsers: Chromium runs the background as a
// service worker, Firefox runs it as an event page, and content scripts
// are never ES modules. A plain IIFE works everywhere.

import { build } from 'vite';

const STANDALONE_SCRIPTS = [
    { name: 'background', entry: 'src/background/index.ts' },
    { name: 'content', entry: 'src/content/index.ts' }
];

await build({});

for (const { name, entry } of STANDALONE_SCRIPTS) {
    await build({
        configFile: false,
        logLevel: 'info',
        build: {
            outDir: 'dist',
            emptyOutDir: false,
            target: ['chrome109', 'firefox115', 'safari16'],
            lib: {
                entry,
                formats: ['iife'],
                name: `__${name}`,
                fileName: () => `${name}.js`
            }
        }
    });
}
