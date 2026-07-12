import { defineConfig } from 'vitest/config'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import preact from '@preact/preset-vite'

const rootDir = dirname(fileURLToPath(import.meta.url))

// Builds the extension pages (popup and options). The background and
// content scripts are bundled separately by scripts/build.js because
// they cannot be ES modules in every browser.
export default defineConfig({
    plugins: [preact()],
    build: {
        // Floor of the supported matrix: Chrome/Edge 109, Firefox 115 ESR,
        // Safari 16 (first with usable MV3 support).
        target: ['chrome109', 'firefox115', 'safari16'],
        outDir: 'dist',
        assetsDir: 'assets',
        rollupOptions: {
            input: {
                popup: resolve(rootDir, 'popup.html'),
                options: resolve(rootDir, 'options.html')
            },
            output: {
                entryFileNames: 'assets/[name]-[hash].js',
                chunkFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash].[ext]'
            }
        }
    },
    server: {
        open: '/popup.html'
    },
    test: {
        environment: 'node'
    }
})
