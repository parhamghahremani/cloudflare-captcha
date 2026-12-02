# Development Log — Cloudflare Captcha

## 2026-12-03 — Initial Project Setup

### Imported Original Script
- **Source**: `D:\Downloads\Turnstile-Companion-Tampermonkey-v1.0.3.zip`
- **Original Name**: Turnstile Companion v1.0.3
- **Preserved in**: `backups/imported-original/Turnstile-Companion-Tampermonkey-v1.0.3/`
- **Files**: Turnstile-Companion.user.js, README_FA.md

### Project Created
- **Canonical Name**: cloudflare-captcha
- **Folder**: D:\Desktop\project\scripts\cloudflare-captcha
- **Architecture**: src/, dist/, versions/, docs/, backups/, build.js, package.json

### Changes from Original
1. Renamed: "Turnstile Companion" → "Cloudflare Captcha — Turnstile Companion"
2. Namespace: `local.turnstile-companion` → `local.cloudflare-captcha`
3. Instance key: `__tmTurnstileCompanion_v103__` → `__tmCloudflareCaptcha_v103__`
4. Host ID: `tm-turnstile-companion-host` → `tm-cloudflare-captcha-host`
5. Console prefix: `[Turnstile Companion]` → `[Cloudflare Captcha]`
6. Button text: Unchanged ("CF")
7. Build script: Created with preview/release modes
7. GitHub URLs: Point to `parhamghahremani/cloudflare-captcha` on `main` branch

### Preserved Logic (from original v1.0.3)
- Shadow DOM recursive scanning (open roots only)
- Per-widget/form response association (fixes v1.0.2 bug)
- All visible containers inspected (not just first)
- Expanded iframe detection patterns
- Full-page challenge heuristics (text + markers + scripts)
- 300ms debounced scanning via MutationObserver
- 1.8s grace period before hide
- 1s resolution polling while alert visible
- GM_addStyle with fallback CSS injection
- No auto-click, no auto-solve, no network requests

### Documentation Created
- README.md, CHANGELOG.md, CLAUDE.md, PROJECT_STATUS.md, BACKUP_MANIFEST.md
- docs/SPECIFICATION.md, ARCHITECTURE.md, DEVELOPMENT_GUIDE.md
- docs/CONFIGURATION_AND_PERMISSIONS.md, COMPATIBILITY.md, MANUAL_TEST_PLAN.md

### Next Steps
- Run preview build
- Manual test in Firefox + Tampermonkey
- If pass: release build, Git init, GitHub repo creation, push