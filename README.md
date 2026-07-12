# CDC Browser Plugin Starter Kit

A cross-browser WebExtension (Manifest V3) starter kit built with Preact, Tailwind CSS and TypeScript. One codebase, packaged for Chrome, Edge, Firefox, Safari and Tor Browser.

| Light | Dark |
| --- | --- |
| ![Popup light](assets/popup-light.png) | ![Popup dark](assets/popup-dark.png) |

## Features

- Manifest V3 for every target, generated per browser from `config/`
- Popup, options page, background script and content script, all wired up
- Unified `browser` API layer that absorbs Chrome/Firefox/Safari differences
- Token based design system (light/dark automatic) with reusable UI components
- Typed message contracts between popup, content and background
- Cross-platform build and release pipeline (Linux, macOS, Windows)
- Web preview mode: `npm run dev` runs the popup in a normal tab with HMR
- Vitest test suite covering manifests, icons, settings and UI components

## Quick start

```bash
pnpm install          # or npm install

npm run dev           # popup in a browser tab with HMR (mocked extension APIs)
npm test              # run the test suite

npm run dev:chrome    # build + manifest, then load dist/ as unpacked extension
npm run release:all   # store-ready zips for all browsers in release/
```

Per-browser variants exist for both commands: `dev:chrome`, `dev:edge`, `dev:firefox`, `dev:safari`, `dev:tor` and matching `release:*` scripts. See [README_BROWSER.md](README_BROWSER.md) for loading and store submission steps per browser.

## Project structure

```text
config/                Manifest fragments; common.json + <browser>.json are deep merged
public/icons/          Extension icons, copied into dist/ (regenerate: npm run icons)
scripts/
  build.js             Three-pass build: pages, background.js, content.js
  merge-config.js      Manifest merge + validation
  dev-setup.js         Writes dist/manifest.json for a browser
  release-browser.js   Packages release/<name>.<browser>.zip (cross-platform)
  generate-icons.js    Dependency-free PNG icon generator
src/
  popup/               Toolbar popup (Preact)
  options/             Options page (Preact)
  background/          Service worker (Chromium/Safari) or event page (Firefox/Tor)
  content/             Content script demo (https://example.com/*)
  shared/
    browser.ts         Unified extension API + web preview mock
    settings.ts        Typed settings on top of storage.local
    messages.ts        Typed runtime message contracts
  ui/                  Design system: tokens.css + Button, Card, Switch, Badge, TextField
popup.html options.html
tests/                 Vitest suite
```

## How the pieces talk

```text
popup --scripting.executeScript--> active tab      (page inspection demo)
popup/options --settings.ts--> storage.local --onChanged--> background (badge update)
content script --runtime.sendMessage--> background (page-visited)
options --runtime.sendMessage(get-status)--> background --sendResponse--> options
```

Messages are typed in `src/shared/messages.ts`:

```ts
type Message =
    | { type: 'get-status' }
    | { type: 'page-visited'; url: string; wordCount: number }
```

## Cross-browser compatibility nuances

The starter absorbs these; keep them in mind when extending it:

- **API namespaces**: Firefox/Safari expose promise based `browser`, Chromium exposes `chrome` (also promise based under MV3). `src/shared/browser.ts` picks the right one; no polyfill dependency needed.
- **Background model**: Chromium and Safari want `background.service_worker`; Firefox and Tor want `background.scripts` (event page). Handled by the per-browser configs, and `background.js` is built as a plain IIFE so it runs in both models.
- **onMessage replies**: Chromium ignores promises returned from listeners. Use `sendResponse` and `return true` (see `src/background/index.ts`).
- **Content script host permissions**: under Firefox MV3 they are opt-in; users may need to grant site access before manifest-declared content scripts run. The popup's inspect feature uses `activeTab` + `scripting` instead, which works everywhere on user gesture.
- **Popup size**: browsers cap popups around 800x600; the width is fixed at 360px on `body.popup`.
- **Minimum versions**: Chrome/Edge 109, Firefox 115 ESR, Safari 16, Tor Browser 14 (Firefox 128 ESR). Build target matches in `vite.config.ts`.
- **Firefox listing**: AMO requires a `browser_specific_settings.gecko.id` and, for new submissions, a data collection declaration; both are in `config/firefox.json`.

Chromium-family browsers (Opera, Brave, Vivaldi, Arc, Kiwi on Android) install the Chrome package as-is.

## Design system

Design tokens live in `src/ui/tokens.css` as CSS custom properties (colors, radii, typography, shadows) with automatic light/dark via `prefers-color-scheme`. Tailwind maps them to semantic utilities in `tailwind.config.js`, so components say `bg-surface text-muted` and never hardcode colors. See [DESIGN.md](DESIGN.md) for the token reference and component APIs.

## Testing

```bash
npm test              # single run
npm run test:watch    # watch mode
```

Covers manifest generation and validation for all five browsers, the PNG icon generator, the settings layer (against a fake storage implementation) and the rendered output of every UI component.

## License

MIT
