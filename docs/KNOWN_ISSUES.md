# Known Issues — Cloudflare Captcha

## Current Version: 1.0.3

---

## Open Issues

### ISSUE-01: Firefox Android Not Verified
- **Status**: Open
- **Severity**: Medium
- **Description**: Script has not been tested on Firefox for Android with Tampermonkey
- **Impact**: Unknown compatibility on mobile
- **Workaround**: None — needs physical device testing
- **Reproduction**: Install on Firefox Android, visit Turnstile page
- **Related**: COMPATIBILITY.md, MANUAL_TEST_PLAN.md TC-13

### ISSUE-02: Cross-Origin Iframe Content Not Accessible
- **Status**: Known Limitation (Won't Fix)
- **Severity**: Low
- **Description**: Cannot inspect content of cross-origin iframes due to browser Same-Origin Policy
- **Impact**: Turnstile inside cross-origin iframe detected only by iframe attributes (src, title, etc.), not internal state
- **Workaround**: Detection relies on iframe attributes which are accessible from parent
- **Reason**: Browser security boundary; cannot be bypassed from userscript

### ISSUE-03: Closed Shadow DOM Not Accessible
- **Status**: Known Limitation (Won't Fix)
- **Severity**: Low
- **Description**: Cannot access closed Shadow DOM roots
- **Impact**: Turnstile rendered in closed Shadow DOM won't be detected via container scanning
- **Workaround**: Most Turnstile implementations use open Shadow DOM or iframes; iframe attributes still detectable
- **Reason**: JavaScript specification; closed roots are intentionally inaccessible

### ISSUE-04: Some Cloudflare Challenge Variants May Not Be Detected
- **Status**: Open
- **Severity**: Medium
- **Description**: Newer Cloudflare challenge page layouts may not match current heuristics
- **Impact**: False negatives on some challenge pages
- **Workaround**: Heuristics cover text patterns, marker elements, and script sources; update patterns as needed
- **Mitigation**: Detection prioritizes iframe/container detection (high confidence) over page heuristics (medium)

### ISSUE-05: Panel May Overflow on Very Narrow Viewports
- **Status**: Open
- **Severity**: Low
- **Description**: On very narrow mobile screens (< 320px), panel max-width calculation may not prevent overflow
- **Impact**: Horizontal scroll or clipped content on tiny screens
- **Workaround**: Panel uses `max-width: min(285px, calc(100vw - 28px))`; 28px margin should handle most cases
- **Fix Idea**: Add media query for very narrow screens, or make panel full-width on mobile

### ISSUE-06: No Detection for Server-Side Only Challenges
- **Status**: Known Limitation (Won't Fix)
- **Severity**: Low
- **Description**: Challenges that don't render any DOM indicators (pure server-side) cannot be detected
- **Impact**: Script only detects client-side rendered challenges
- **Reason**: No DOM presence = nothing to detect

---

## Resolved Issues (from Original Turnstile Companion)

### RESOLVED-01: Global Response Field Suppression (v1.0.2 Bug)
- **Status**: Fixed in v1.0.3 (original)
- **Severity**: Critical
- **Description**: Any populated `cf-turnstile-response` field anywhere on page suppressed ALL detections
- **Fix**: Per-widget completion check via `hasResponseForElement()` — associates response with widget's form or ancestor (depth ≤ 3)
- **Verification**: TC-04, TC-05 in MANUAL_TEST_PLAN.md

### RESOLVED-02: Only First Container Inspected
- **Status**: Fixed in v1.0.3 (original)
- **Severity**: High
- **Description**: v1.0.1 only checked first `.cf-turnstile` container
- **Fix**: All visible containers inspected and filtered for completion
- **Verification**: TC-05 in MANUAL_TEST_PLAN.md

### RESOLVED-03: GM_addStyle Unavailable in Some Managers
- **Status**: Fixed in v1.0.1 (original)
- **Severity**: Medium
- **Description**: Script failed to inject styles in userscript managers without GM_addStyle
- **Fix**: Fallback to `<style>` element creation with try/catch
- **Verification**: TC-14 in MANUAL_TEST_PLAN.md

---

## Monitoring

### Watch For
- Cloudflare Turnstile API changes (new attributes, iframe patterns)
- Firefox Tampermonkey API changes (GM_addStyle behavior)
- New Cloudflare challenge page layouts
- User reports of false positives/negatives

### Update Triggers
- New Turnstile version release
- Cloudflare challenge platform update
- Firefox major version with userscript changes
- Verified false negative on popular site