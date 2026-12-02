# Cloudflare Captcha — Project Instructions

**Project Root**: `D:\Desktop\project\scripts\cloudflare-captcha`  
**Canonical Name**: `cloudflare-captcha`  
**GitHub Repo**: `parhamghahremani/cloudflare-captcha` (Public)  
**Main Branch**: `main`

---

## Source of Truth

- **Editable source**: `src/cloudflare-captcha.user.js` — **Only edit this file**
- **Generated distribution**: `dist/cloudflare-captcha.user.js` — Generated ONLY by `build.js`, never edit manually
- **Version archives**: `versions/vX.Y.Z.user.js` — Immutable, exact byte-for-byte copies of source at release time

---

## Build Commands

```bash
# Preview build (for manual testing)
npm run build:preview
# or: node build.js preview
# Output: backups/candidates/cloudflare-captcha-preview-<version>-<timestamp>.user.js

# Stable release build (after manual verification)
npm run build:release
# or: node build.js release
# Output: dist/cloudflare-captcha.user.js + versions/v<version>.user.js
```

**Rule**: Never manually edit `dist/` or `versions/`. Always edit `src/` and rebuild.

---

## Git Workflow

```bash
# Check status
git status

# After preview testing and before release build
git diff src/

# After successful release build
git add -A
git commit -m "release: v1.0.3"
git tag v1.0.3
git push origin main --tags
```

- Local commits at meaningful milestones
- **Push to GitHub ONLY after stable release + manual test + explicit approval**
- Never force-push, rewrite history, or push preview candidates

---

## Backup Protocol

Before any logical change batch:
1. `git status` to identify uncommitted changes
2. Create timestamped full snapshot in `backups/full-snapshots/`
3. Record in `BACKUP_MANIFEST.md` with SHA-256
4. Verify backup integrity

After stable release:
1. Create release ZIP in `backups/releases/`
2. Create Git bundle in `backups/git-bundles/`
3. Update `BACKUP_MANIFEST.md`

**Never delete backups automatically.**

---

## Version Management

- Version lives in `src/cloudflare-captcha.user.js` `@version` metadata
- Must match `package.json` version
- Must match CHANGELOG entry
- Git tag format: `vX.Y.Z` (e.g., `v1.0.3`)
- Version archive: `versions/vX.Y.Z.user.js` (exact source copy)

---

## Architecture Constraints

1. **Single source file** — All code in `src/cloudflare-captcha.user.js`
2. **No external dependencies** — Uses only browser APIs and `GM_addStyle`
3. **No build step required for source** — Source is directly installable (without production URLs)
4. **Production URLs only in dist/** — `build.js` injects `@updateURL` and `@downloadURL` pointing to:
   `https://raw.githubusercontent.com/parhamghahremani/cloudflare-captcha/main/dist/cloudflare-captcha.user.js`
5. **Shadow DOM scanning** — Only open roots, recursive collection
6. **Per-widget completion tracking** — Response fields associated with widget's form/ancestor, not global page

---

## Testing Policy

- **No automated test suite** — Manual testing in real Firefox + Tampermonkey only
- **Preview candidate** → User tests in Firefox → Reports result → Release build if approved
- **Playwright MCP** — For website research only, NOT for userscript testing
- Maintain `docs/MANUAL_TEST_PLAN.md` with reproducible test steps

---

## Documentation Files (keep current)

- `README.md` — Install, usage, development
- `CHANGELOG.md` — Version history
- `CLAUDE.md` — This file
- `PROJECT_STATUS.md` — Current state, version, backups, next steps
- `BACKUP_MANIFEST.md` — Snapshot/ZIP/bundle records with checksums
- `docs/SPECIFICATION.md` — Requirements, behavior, acceptance criteria
- `docs/ARCHITECTURE.md` — Modules, data flow, site integration
- `docs/DEVELOPMENT_GUIDE.md` — Editing, building, backup, release process
- `docs/CONFIGURATION_AND_PERMISSIONS.md` — Metadata, grants, connect hosts
- `docs/COMPATIBILITY.md` — Verified browsers, platform differences
- `docs/MANUAL_TEST_PLAN.md` — Reproducible test steps
- `docs/DEVELOPMENT_LOG.md` — Milestones and diagnosed problems
- `docs/DECISIONS.md` — Important technical decisions
- `docs/KNOWN_ISSUES.md` — Confirmed defects, workarounds
- `docs/REFERENCES.md` — Official docs and research sources

---

## Key Implementation Details

### Detection Logic (`inspectPage()`)
1. Collect all open Shadow DOM roots recursively
2. Find response fields: `input[name="cf-turnstile-response"]`, `textarea[name="cf-turnstile-response"]`
3. Find iframe candidates: src/title/name/id/class matching Cloudflare/Turnstile patterns
4. Find container candidates: `.cf-turnstile`, `[data-cf-turnstile]`
5. Filter visible elements (width/height ≥ 2px, not display:none, not visibility:hidden, opacity > 0)
6. **Per-widget completion check**: `hasResponseForElement()` associates response with widget's form or nearby ancestor (depth ≤ 3)
7. Return detection object with kind, reason, visibility, confidence

### UI (`createUI()`, `showAlert()`)
- Fixed position bottom-right, z-index 2147483647
- "CF" button (50×50px) with expandable panel (285px wide)
- ARIA attributes for accessibility
- Click to expand, "Close" button to dismiss
- Auto-hide after 1.8s grace period if no detection
- Resolution polling (1s) while visible to catch programmatic changes

### Scanning (`scan()`, `scheduleScan()`)
- 300ms debounced scan via `MutationObserver` on all open roots
- Observes: subtree, childList, attributes (filtered), characterData
- Triggers on: load, pageshow, popstate, hashchange, resize, input, change, visibilitychange
- Ignores mutations originating from script's own UI

---

## Constraints & Non-Goals

- ❌ No auto-click, auto-solve, or auto-submit
- ❌ No network requests (no telemetry, no external API calls)
- ❌ No token/response reading or storage
- ❌ No cross-origin iframe content access
- ❌ No closed Shadow DOM access
- ❌ No configuration UI or settings storage
- ❌ No dependency on external libraries

---

## References

- Tampermonkey API: https://www.tampermonkey.net/documentation.php
- Cloudflare Turnstile: https://developers.cloudflare.com/turnstile/
- MDN MutationObserver: https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
- MDN Shadow DOM: https://developer.mozilla.org/en-US/docs/Web/API/ShadowRoot