# Browser Setup Guide

How to load, test and ship the extension in each supported browser. All commands produce output in `dist/` (development) or `release/` (packages).

## Chrome

```bash
npm run dev:chrome      # development build + manifest in dist/
npm run release:chrome  # store-ready zip in release/
```

- **Load for development**: open `chrome://extensions`, enable Developer mode, click "Load unpacked", select `dist/`.
- **Reload after changes**: rerun `npm run dev:chrome`, then click the refresh icon on the extension card.
- **Ship**: upload the zip to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/).
- The Chrome package also installs unchanged on Opera, Brave, Vivaldi, Arc, Yandex and Kiwi Browser (Android).

## Edge

```bash
npm run dev:edge
npm run release:edge
```

- **Load for development**: open `edge://extensions`, enable Developer mode, click "Load unpacked", select `dist/`.
- **Ship**: upload to the [Microsoft Edge Add-ons Dashboard](https://partner.microsoft.com/dashboard/microsoftedge/). Edge accepts the Chrome package too; the dedicated config exists so you can diverge later (e.g. different name or permissions).

## Firefox

```bash
npm run dev:firefox
npm run release:firefox
```

- **Load for development**: open `about:debugging#/runtime/this-firefox`, click "Load Temporary Add-on...", select `dist/manifest.json`. Temporary add-ons disappear on restart.
- **Ship**: upload the zip to [Mozilla Add-ons](https://addons.mozilla.org/developers/); signing happens during review.
- **MV3 nuances**:
  - The background runs as an event page (`background.scripts`), not a service worker.
  - Content script host permissions are opt-in: users grant site access via the extension's Permissions tab. `activeTab` features work without any grant.
  - AMO requires the `browser_specific_settings.gecko.id` and data collection declaration already present in `config/firefox.json`.
- Covers Firefox Developer Edition, Nightly and ESR (115+).

## Safari

```bash
npm run dev:safari      # builds dist/ with a Safari manifest
npm run release:safari  # keeps release/safari/ unpacked for Xcode
```

Safari wraps web extensions in a native app, so distribution needs Xcode on macOS:

```bash
xcrun safari-web-extension-converter release/safari
# open the generated Xcode project, build, then enable the extension
# in Safari > Settings > Extensions
```

- Enable `Develop > Allow Unsigned Extensions` in Safari for local testing.
- Requires Safari 16+ (first release with usable MV3 support).
- **Ship**: archive the app in Xcode and submit through App Store Connect.

## Tor Browser

```bash
npm run dev:tor
npm run release:tor
```

- **Load for development**: open `about:debugging#/runtime/this-firefox` inside Tor Browser, click "Load Temporary Add-on...", select `dist/manifest.json`.
- Tor Browser follows Firefox ESR (config targets 128 ESR / Tor Browser 14).
- **Privacy notes**: keep permissions minimal, make no remote requests, and never persist data that could deanonymize users. The strict CSP (no `unsafe-eval`) is enforced by the manifest validation in `scripts/merge-config.js`.
- **Ship**: Tor users install manually; distribute the zip through a trusted channel or AMO.

## Compatibility matrix

| Browser | Package | Background | Min version |
| --- | --- | --- | --- |
| Chrome | chrome | service worker | 109 |
| Edge | edge (or chrome) | service worker | 109 |
| Opera / Brave / Vivaldi / Arc / Kiwi | chrome | service worker | current |
| Firefox / Dev / Nightly / ESR | firefox | event page | 115 |
| Safari (macOS, iOS 15+ via Xcode) | safari | service worker | 16 |
| Tor Browser | tor | event page | 14 (FF 128 ESR) |

Not supported: Chrome for Android and Safari on iOS without the Xcode wrapper (no sideloading), legacy Edge (EdgeHTML) and Internet Explorer.

## Debugging

- **Chromium family**: `chrome://extensions` > Details > Inspect views (service worker, popup). Popup devtools: right click inside the popup > Inspect.
- **Firefox/Tor**: `about:debugging#/runtime/this-firefox` > Inspect. Browser console: `Ctrl+Shift+J`.
- **Safari**: Develop menu > Web Extension Background Content.
- Content script logs appear in the inspected page's console, not the extension console.
