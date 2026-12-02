# Cloudflare Captcha — Turnstile Companion

**Version:** 1.0.3  
**Author:** parhamghahremani  
**License:** MIT

## Purpose

A Tampermonkey userscript that detects visible Cloudflare Turnstile widgets and Cloudflare challenge pages (including open Shadow DOM) and shows a local alert in the bottom-right corner of the page. **It never clicks, solves, or interacts with challenges** — it only alerts you that a challenge is present.

## Features

- Detects Cloudflare Turnstile iframes and containers on any page
- Detects full-page Cloudflare challenge/interstitial pages
- Scans open Shadow DOM roots for embedded widgets
- Associates challenge completion per widget/form (not globally) — an old completed response won't hide new challenges
- Shows a non-intrusive "CF" button with a details panel
- Works on all sites (`*://*/*`) with `@noframes` to avoid duplicate execution in iframes
- Fallback CSS injection if `GM_addStyle` is unavailable

## Installation

### From GitHub (auto-update enabled)

1. Install [Tampermonkey](https://www.tampermonkey.net/) in Firefox
2. Click the install link: **https://raw.githubusercontent.com/parhamghahremani/cloudflare-captcha/main/dist/cloudflare-captcha.user.js**
3. Tampermonkey will prompt to install — confirm
4. The script will auto-update when new versions are released

### Manual installation (for testing)

1. Download a candidate build from `backups/candidates/`
2. Open the `.user.js` file in your browser
3. Tampermonkey will prompt to install

## Usage

- When a Cloudflare challenge is detected, a small orange **"CF"** button appears in the bottom-right corner
- Click the button to expand a panel with detection details (kind, confidence, reason)
- Click "Close" to dismiss the alert for the current detection
- The alert auto-hides after a grace period if the challenge disappears

## Configuration

No configuration required. The script runs automatically on all pages.

### Metadata

| Field | Value |
|-------|-------|
| `@name` | Cloudflare Captcha — Turnstile Companion |
| `@namespace` | local.cloudflare-captcha |
| `@version` | 1.0.3 |
| `@match` | `*://*/*` |
| `@run-at` | `document-idle` |
| `@noframes` | true |
| `@grant` | `GM_addStyle` |

## Development

### Project Structure

```
cloudflare-captcha/
├── src/
│   └── cloudflare-captcha.user.js    # Editable source of truth
├── dist/
│   └── cloudflare-captcha.user.js    # Generated stable distribution (auto-update target)
├── versions/
│   └── v1.0.3.user.js                # Immutable release archives (exact source copies)
├── build.js                          # Build script (preview/release)
├── package.json
├── README.md
├── CHANGELOG.md
├── CLAUDE.md
├── PROJECT_STATUS.md
├── BACKUP_MANIFEST.md
├── .gitignore
├── docs/
└── backups/
```

### Build Commands

```bash
# Preview build — generates a test candidate in backups/candidates/
npm run build:preview
# or: node build.js preview

# Stable release build — generates dist/ and versions/ archive
npm run build:release
# or: node build.js release
```

**Important:** Only run `build:release` after manual testing confirms the preview candidate works correctly. The release build creates the permanent version archive and updates the distribution file with production `@updateURL`/`@downloadURL` pointing to the GitHub raw URL.

### GitHub Synchronization

1. After a successful release build, review `git diff`
2. Commit and tag: `git add -A && git commit -m "release: v1.0.3" && git tag v1.0.3`
3. Push: `git push origin main --tags`
4. The script becomes available at the auto-update URL immediately

## Compatibility

- **Firefox Desktop** (Windows, Linux, macOS) — tested
- **Firefox for Android** — should work (same engine)
- **Tampermonkey** — primary target
- **Other userscript managers** — may work (uses `GM_addStyle` with fallback)

## Limitations

- Cannot inspect cross-origin iframe content or closed Shadow DOM
- Some Cloudflare implementations may not expose sufficient DOM indicators
- Detection is based on DOM/text heuristics — not guaranteed for all sites
- Does not read, store, or transmit challenge tokens/responses

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history.

## License

MIT — see LICENSE file (not included, standard MIT terms apply).