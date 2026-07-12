#!/usr/bin/env node

// Packages the built extension for one browser (or all of them with --all).
// Cross-platform: uses Node's fs for copying and adm-zip for archiving,
// so it works the same on Linux, macOS and Windows.

import fs from 'node:fs';
import path from 'node:path';
import AdmZip from 'adm-zip';
import {
    ROOT_DIR,
    SUPPORTED_BROWSERS,
    validateBrowser,
    ensureDistDirectory,
    ensureDirectoryExists,
    createManifest
} from './shared-utils.js';

const arg = process.argv[2];
const browsers = arg === '--all' ? SUPPORTED_BROWSERS : [validateBrowser(arg)];

const distDir = ensureDistDirectory();
const releaseDir = path.join(ROOT_DIR, 'release');
ensureDirectoryExists(releaseDir);

for (const browser of browsers) {
    console.log(`\nCreating release package for ${browser}...`);

    const stagingDir = path.join(releaseDir, browser);
    fs.rmSync(stagingDir, { recursive: true, force: true });
    fs.cpSync(distDir, stagingDir, { recursive: true });
    createManifest(browser, stagingDir);

    const packageName = `cdc-browser-plugin-starterkit.${browser}.zip`;
    const packagePath = path.join(releaseDir, packageName);
    fs.rmSync(packagePath, { force: true });

    const zip = new AdmZip();
    zip.addLocalFolder(stagingDir);
    zip.writeZip(packagePath);

    if (browser === 'safari') {
        // Safari distribution goes through Xcode, which needs the unpacked
        // folder as input for safari-web-extension-converter.
        console.log(`Kept unpacked folder for Xcode: release/safari/`);
        console.log('Next: xcrun safari-web-extension-converter release/safari (macOS only)');
    } else {
        fs.rmSync(stagingDir, { recursive: true, force: true });
    }

    console.log(`${browser} release package created: release/${packageName}`);
}
