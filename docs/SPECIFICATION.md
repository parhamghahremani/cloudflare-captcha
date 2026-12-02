# Specification — Cloudflare Captcha

## Overview

A Tampermonkey userscript that detects visible Cloudflare Turnstile widgets and Cloudflare challenge pages on any website and displays a local, non-intrusive alert in the bottom-right corner. The script **never** clicks, solves, or interacts with challenges — it only alerts the user.

## Requirements

### Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | Detect Cloudflare Turnstile iframes on any page | Must |
| FR-02 | Detect Cloudflare Turnstile containers (`.cf-turnstile`, `[data-cf-turnstile]`) | Must |
| FR-03 | Detect full-page Cloudflare challenge/interstitial pages | Must |
| FR-04 | Scan open Shadow DOM roots recursively for embedded widgets | Must |
| FR-05 | Show bottom-right alert with "CF" button when detection occurs | Must |
| FR-06 | Expandable panel with detection details (kind, confidence, reason) | Must |
| FR-07 | Associate challenge completion per widget/form (not globally) | Must |
| FR-08 | Auto-hide alert after grace period if challenge disappears | Must |
| FR-09 | Resolution polling while alert visible to catch programmatic changes | Must |
| FR-10 | Work on all sites (`*://*/*`) with `@noframes` | Must |
| FR-11 | Fallback CSS injection if `GM_addStyle` unavailable | Must |

### Non-Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-01 | No auto-click, auto-solve, or auto-submit | Must |
| NFR-02 | No network requests (telemetry, external APIs) | Must |
| NFR-03 | No token/response reading or storage | Must |
| NFR-04 | No cross-origin iframe content access | Must |
| NFR-05 | No closed Shadow DOM access | Must |
| NFR-06 | No external dependencies (only browser APIs + GM_addStyle) | Must |
| NFR-07 | Single source file, no build step required for source | Must |
| NFR-08 | Production URLs only in generated dist/ file | Must |
| NFR-09 | Compatible with Firefox Desktop (Windows/Linux/macOS) | Must |
| NFR-10 | Compatible with Firefox for Android | Should |
| NFR-11 | Works with Tampermonkey (primary), other managers if possible | Should |

## Acceptance Criteria

### Detection Accuracy
- Turnstile iframe with `challenges.cloudflare.com` src → detected (high confidence)
- Turnstile iframe with `/cdn-cgi/challenge-platform/` in src → detected (high confidence)
- Visible `.cf-turnstile` container → detected (high confidence)
- Full-page challenge with "checking your browser" text + Cloudflare markers → detected (medium/high)
- Completed widget (response field has value) → **not** alerted
- Old completed response on page → does **not** suppress new challenge detection

### UI Behavior
- Alert appears bottom-right, 50×50px orange "CF" button
- Click expands panel (285px wide) with details
- Panel shows: kind, confidence, reason, visibility status, disclaimer
- "Close" button dismisses panel and alert
- Alert auto-hides 1.8s after last detection if no active challenge
- Resolution polling (1s interval) while alert visible

### Performance
- Scan debounced at 300ms
- MutationObserver on all open roots with attribute filter
- No memory leaks (observers disconnected on navigation not needed — page unload clears)

## Constraints

- **Single file**: All logic in `src/cloudflare-captcha.user.js`
- **No npm dependencies**: Build script uses only Node.js built-ins
- **Metadata**: `@grant GM_addStyle` only
- **Match pattern**: `*://*/*` with `@noframes`
- **Run at**: `document-idle`

## Out of Scope

- Auto-solving challenges
- Reading/storing challenge tokens
- Cross-origin iframe inspection
- Closed Shadow DOM inspection
- Configuration UI
- Telemetry/analytics
- Support for non-Firefox browsers (untested)