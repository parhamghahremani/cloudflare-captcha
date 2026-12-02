# Changelog

All notable changes to this project will be documented in this format.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.3] - 2026-12-03

### Added
- Initial import of Turnstile Companion v1.0.3 as "Cloudflare Captcha"
- Complete project architecture with `src/`, `dist/`, `versions/`, `build.js`
- Build system with preview and release modes
- GitHub repository configuration for auto-update
- Documentation: README, CLAUDE.md, PROJECT_STATUS.md, BACKUP_MANIFEST.md

### Changed
- Renamed from "Turnstile Companion" to "Cloudflare Captcha — Turnstile Companion"
- Updated namespace from `local.turnstile-companion` to `local.cloudflare-captcha`
- Updated instance key to `__tmCloudflareCaptcha_v103__`
- Updated host element ID to `tm-cloudflare-captcha-host`
- Updated console debug prefix to `[Cloudflare Captcha]`
- Build script generates production URLs pointing to `main` branch on GitHub

### Preserved from Original v1.0.3
- Shadow DOM scanning for open roots
- Per-widget/form response association (fixed v1.0.2 bug)
- Full-page challenge detection with text heuristics
- MutationObserver-based scanning with 300ms debounce
- Grace period (1.8s) before hiding alert
- Resolution polling (1s interval) while alert is visible
- `GM_addStyle` with fallback CSS injection
- No auto-click, no auto-solve, no network requests

## [1.0.2] - 2026-11-XX (Original Turnstile Companion)

### Fixed
- Critical bug: a populated response field anywhere on the page no longer suppresses all detections
- Response association now scoped to widget's form or nearby ancestor

### Changed
- All visible Turnstile containers inspected (not just the first)
- Expanded iframe detection for Cloudflare challenge frames

## [1.0.1] - 2026-11-XX (Original Turnstile Companion)

### Added
- Fallback for environments without `GM_addStyle`

## [1.0.0] - 2026-11-XX (Original Turnstile Companion)

### Added
- Initial release: Cloudflare Turnstile and challenge detection with bottom-right alert