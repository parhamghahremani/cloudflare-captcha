# Decisions — Cloudflare Captcha

## 2026-12-03: Project Initialization Decisions

### Decision: Canonical Name "cloudflare-captcha"
- **Context**: Original script was "Turnstile Companion"
- **Decision**: Rename to "Cloudflare Captcha — Turnstile Companion" for clarity
- **Reasoning**: More descriptive; users searching for "Cloudflare captcha" will find it; "Turnstile Companion" retained in subtitle for continuity
- **Impact**: Folder name, source filename, dist filename, GitHub repo name, package.json name all use "cloudflare-captcha"

### Decision: Namespace "local.cloudflare-captcha"
- **Context**: Original used `local.turnstile-companion`
- **Decision**: Change to match new canonical name
- **Reasoning**: Consistency with project identity; avoids potential namespace collision
- **Impact**: Userscript managers treat this as a different script (won't auto-update from old namespace)

### Decision: Instance Key `__tmCloudflareCaptcha_v103__`
- **Context**: Original used `__tmTurnstileCompanion_v103__`
- **Decision**: Update to match new name, keep version suffix
- **Reasoning**: Prevents duplicate instances if both old and new scripts somehow run; version suffix allows future updates to coexist during transition
- **Impact**: No functional change

### Decision: Host Element ID `tm-cloudflare-captcha-host`
- **Context**: Original used `tm-turnstile-companion-host`
- **Decision**: Update for consistency
- **Reasoning**: Avoids CSS/selector conflicts; clear ownership
- **Impact**: CSS rules updated accordingly

### Decision: Console Prefix `[Cloudflare Captcha]`
- **Context**: Original used `[Turnstile Companion]`
- **Decision**: Update for consistency
- **Reasoning**: Clear identification in browser console
- **Impact**: Debug/warn messages reflect new name

### Decision: GitHub Repository Public by Default
- **Context**: Workspace rules specify Public for Tampermonkey auto-update compatibility
- **Decision**: Create as Public repository
- **Reasoning**: `@updateURL`/`@downloadURL` require public raw.githubusercontent.com access for auto-update to work without authentication
- **Impact**: All code, history, and releases visible publicly

### Decision: Main Branch for GitHub
- **Context**: Workspace standard is `main` (not `master`)
- **Decision**: Use `main` as default branch
- **Reasoning**: Consistency across all projects; GitHub default
- **Impact**: Build script generates URLs with `/main/`

### Decision: Build Script Generates Production URLs Only in dist/
- **Context**: Architecture requires source to not contain production URLs
- **Decision**: `build.js` injects `@updateURL` and `@downloadURL` pointing to `raw.githubusercontent.com/parhamghahremani/cloudflare-captcha/main/dist/cloudflare-captcha.user.js`
- **Reasoning**: Source stays clean and portable; distribution has correct auto-update URLs; version archives are exact source copies
- **Impact**: Preview builds also get production URLs (but are not the stable distribution)

### Decision: No External Dependencies
- **Context**: Original script used only browser APIs + GM_addStyle
- **Decision**: Keep zero dependencies
- **Reasoning**: Minimal attack surface; no supply chain risk; simpler build; works in all userscript managers
- **Impact**: Build script uses only Node.js built-ins (fs, path, crypto)

### Decision: Single Source File (No Modules)
- **Context**: Tampermonkey userscripts are single files
- **Decision**: Keep all logic in one IIFE in `src/cloudflare-captcha.user.js`
- **Reasoning**: Directly installable; no build step needed for source; standard userscript pattern
- **Impact**: Source file is ~500 lines; manageable for this scope

### Decision: Per-Widget Completion Tracking (Not Global)
- **Context**: Original v1.0.2 had bug where any response field suppressed all detections
- **Decision**: v1.0.3 fix associates response with widget's form or nearby ancestor (depth ≤ 3)
- **Reasoning**: Allows multiple independent Turnstiles on one page; completed widget doesn't hide new challenges
- **Impact**: Core detection logic preserved from original v1.0.3

### Decision: 300ms Debounce for Scanning
- **Context**: MutationObserver fires frequently
- **Decision**: Debounce at 300ms via `scheduleScan()`
- **Reasoning**: Balances responsiveness with performance; prevents excessive `inspectPage()` calls
- **Impact**: Slight delay in detection, but negligible for user perception

### Decision: 1.8s Grace Period Before Hide
- **Context**: Challenge may briefly disappear during resolution
- **Decision**: `hideAlertAfterGracePeriod()` waits 1.8s before hiding
- **Reasoning**: Prevents UI flicker during challenge resolution; gives user time to notice
- **Impact**: Alert stays visible briefly after challenge completes

### Decision: 1s Resolution Polling While Alert Visible
- **Context**: Programmatic response field changes don't emit DOM events
- **Decision**: `setInterval` at 1000ms while alert shown
- **Reasoning**: Catches completion without relying on input/change events; low overhead (only runs when alert visible)
- **Impact**: Detects auto-complete or programmatic token injection

### Decision: Attribute Filter for MutationObserver (10 Attributes)
- **Context**: Observing all attributes is expensive
- **Decision**: Filter to: src, title, name, id, class, style, hidden, aria-hidden, data-sitekey, data-cf-turnstile
- **Reasoning**: Covers all relevant Turnstile/challenge indicators; ignores irrelevant attribute changes
- **Impact**: Reduced observer callback volume

### Decision: isOwnMutation() Filter
- **Context**: Script's own UI mutations would trigger re-scans
- **Decision**: Filter out mutations originating from `#tm-cloudflare-captcha-host` subtree
- **Reasoning**: Prevents infinite scan loops from own UI updates
- **Impact**: Self-contained UI doesn't trigger detection cycles

### Decision: @noframes = true
- **Context**: Script runs on all pages including iframes
- **Decision**: Add `@noframes` to prevent execution inside iframes
- **Reasoning**: Parent frame can detect iframe Turnstile via attributes; duplicate execution wastes resources
- **Impact**: Single instance per top-level page

### Decision: Fallback CSS Injection
- **Context**: Some userscript managers lack GM_addStyle
- **Decision**: Try GM_addStyle first, fallback to `<style>` element creation
- **Reasoning**: Maximum compatibility; graceful degradation
- **Impact**: Works in Violentmonkey, Greasemonkey, others

### Decision: No Automated Tests
- **Context**: Userscript behavior requires real browser + Tampermonkey
- **Decision**: Manual testing only; maintain MANUAL_TEST_PLAN.md
- **Reasoning**: Playwright doesn't share user's Firefox profile/Tampermonkey; automated userscript testing is complex and low-value
- **Impact**: Relies on user verification before release

### Decision: Preview → Manual Test → Release Workflow
- **Context**: Need verification before stable distribution
- **Decision**: Preview build to `backups/candidates/`, user tests, then release build
- **Reasoning**: Prevents pushing broken versions to auto-update; user controls quality gate
- **Impact**: Extra step but ensures reliability

### Decision: Version Archives Are Exact Source Copies
- **Context**: `versions/vX.Y.Z.user.js` should be immutable history
- **Decision**: Archive exact source bytes (no URL injection, no modification)
- **Reasoning**: Historical accuracy; can always rebuild dist from source; checksums verifiable
- **Impact**: Dist and archive differ only in @updateURL/@downloadURL

### Decision: Never Delete Backups
- **Context**: Local backups are primary recovery mechanism
- **Decision**: Permanent retention with unique timestamps
- **Reasoning**: GitHub is secondary; local drive failure is only risk; disk space managed by user
- **Impact**: Backups accumulate; user notified if space concern

---

## Future Decisions (Pending)

### Decision: Firefox Android Verification
- **Status**: Pending
- **Options**: Test on device / rely on engine parity / document as untested
- **Blocker**: Need physical device or cloud test environment

### Decision: Additional Userscript Manager Testing
- **Status**: Pending
- **Options**: Test Violentmonkey, Greasemonkey / document as compatible
- **Blocker**: Time/effort vs. value

### Decision: Auto-Update Verification
- **Status**: Pending first release
- **Options**: Verify @updateURL works after GitHub push / monitor Tampermonkey update check
- **Blocker**: Requires published release