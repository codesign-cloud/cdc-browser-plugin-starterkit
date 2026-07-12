#!/usr/bin/env node

// Generates placeholder extension icons as real PNGs at every size the
// stores require. No image library needed: a PNG is just zlib-compressed
// scanlines plus a few CRC-checked chunks, which Node can produce natively.
//
// Output: public/icons/icon{16,32,48,128}.png (copied into dist/ by Vite).
// Replace these with real branding before shipping; rerun with "npm run icons".

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const ICON_SIZES = [16, 32, 48, 128];

const BACKGROUND = [24, 24, 27]; // matches the --color-bg design token (dark)
const ACCENT = [99, 102, 241];   // matches the --color-accent design token

function crc32(buffer) {
    let crc = 0xffffffff;
    for (const byte of buffer) {
        crc ^= byte;
        for (let i = 0; i < 8; i++) {
            crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(typeAndData));
    return Buffer.concat([length, typeAndData, crc]);
}

/**
 * Encodes an RGBA pixel buffer (size * size * 4 bytes) as a PNG.
 */
export function encodePng(size, pixels) {
    const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(size, 0);
    ihdr.writeUInt32BE(size, 4);
    ihdr[8] = 8;  // bit depth
    ihdr[9] = 6;  // color type: RGBA

    // Each scanline is prefixed with filter byte 0 (no filter)
    const raw = Buffer.alloc(size * (size * 4 + 1));
    for (let y = 0; y < size; y++) {
        pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
    }

    return Buffer.concat([
        signature,
        chunk('IHDR', ihdr),
        chunk('IDAT', zlib.deflateSync(raw)),
        chunk('IEND', Buffer.alloc(0))
    ]);
}

/**
 * Draws the placeholder artwork: an accent colored disc on a dark
 * rounded background, anti-aliased by distance from the disc edge.
 */
export function drawIcon(size) {
    const pixels = Buffer.alloc(size * size * 4);
    const center = (size - 1) / 2;
    const radius = size * 0.34;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const dist = Math.hypot(x - center, y - center);
            const coverage = Math.min(1, Math.max(0, radius - dist + 0.5));
            const offset = (y * size + x) * 4;
            for (let c = 0; c < 3; c++) {
                pixels[offset + c] = Math.round(BACKGROUND[c] + (ACCENT[c] - BACKGROUND[c]) * coverage);
            }
            pixels[offset + 3] = 255;
        }
    }
    return pixels;
}

export function generateIcons(outputDir) {
    fs.mkdirSync(outputDir, { recursive: true });
    for (const size of ICON_SIZES) {
        const png = encodePng(size, drawIcon(size));
        fs.writeFileSync(path.join(outputDir, `icon${size}.png`), png);
        console.log(`Wrote icon${size}.png (${png.length} bytes)`);
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
    generateIcons(path.join(root, 'public', 'icons'));
}
