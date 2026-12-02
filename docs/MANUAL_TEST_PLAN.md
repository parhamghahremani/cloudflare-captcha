# Manual Test Plan — Cloudflare Captcha

## Test Environment

- **Browser**: Firefox Desktop (Windows 11) / Firefox for Android
- **Userscript Manager**: Tampermonkey (latest)
- **Script Version**: 1.0.3 (candidate or release)

---

## Test Cases

### TC-01: Basic Turnstile Detection (iframe)
**Setup**: Visit a page with Cloudflare Turnstile widget (e.g., `https://turnstile.cloudflare.com/` or any site using Turnstile)
**Steps**:
1. Install script (candidate or release)
2. Navigate to test page
3. Wait for page load + Turnstile render
**Expected**:
- Orange "CF" button appears bottom-right within 2 seconds
- Click button → panel expands
- Panel shows: "Cloudflare Turnstile frame detected on this page."
- Confidence: "high" (if src includes challenges.cloudflare.com) or "medium"
- Reason mentions "Visible matching iframe URL or metadata"
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-02: Turnstile Container Detection
**Setup**: Visit page with Turnstile container (`.cf-turnstile` or `[data-cf-turnstile]`) before iframe loads
**Steps**:
1. Navigate to test page
2. Observe before iframe fully loads
**Expected**:
- "CF" button appears
- Panel shows: "Cloudflare Turnstile container detected on this page."
- Confidence: "high"
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-03: Full-Page Challenge Detection
**Setup**: Trigger a full-page Cloudflare challenge (interstitial)
**Steps**:
1. Visit a site with Cloudflare challenge page
2. Wait for challenge to render
**Expected**:
- "CF" button appears
- Panel shows: "Cloudflare challenge page" or "Cloudflare browser challenge"
- Confidence: "high" or "medium"
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-04: Completed Widget Should NOT Alert
**Setup**: Page with Turnstile that has already been solved (response token present)
**Steps**:
1. Complete a Turnstile challenge on a page
2. Stay on page (don't navigate away)
3. Refresh or re-trigger scan
**Expected**:
- NO "CF" button appears (or disappears quickly)
- No false alert for completed widget
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-05: Old Response Should NOT Suppress New Challenge
**Setup**: Page with multiple Turnstile widgets, one completed, one fresh
**Steps**:
1. Complete first Turnstile
2. Trigger second Turnstile (e.g., second form on same page)
**Expected**:
- "CF" button appears for second widget
- First widget's completion doesn't hide second
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-06: Shadow DOM Detection
**Setup**: Page with Turnstile inside open Shadow DOM
**Steps**:
1. Visit test page with Shadow DOM embedded Turnstile
2. Wait for render
**Expected**:
- "CF" button appears
- Detection works through open Shadow DOM
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-07: SPA Navigation (popstate/hashchange)
**Setup**: Single-page app with Turnstile on a route
**Steps**:
1. Navigate to route without Turnstile
2. Navigate to route with Turnstile (via SPA router, not full reload)
3. Observe
**Expected**:
- "CF" button appears after navigation
- No full page reload needed
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-08: BFCache Restore (pageshow)
**Setup**: Page with Turnstile
**Steps**:
1. Visit page with Turnstile → "CF" appears
2. Navigate away
3. Click browser Back button (bfcache restore)
**Expected**:
- "CF" button appears again (re-scanned on pageshow)
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-09: Tab Visibility Change
**Setup**: Page with Turnstile
**Steps**:
1. Visit page → "CF" appears
2. Switch to another tab (tab hidden)
3. Switch back (tab visible)
**Expected**:
- Re-scan triggered, "CF" remains or reappears
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-10: Alert Auto-Hide After Challenge Resolves
**Setup**: Page where challenge completes programmatically
**Steps**:
1. "CF" button visible
2. Complete challenge (or wait for auto-complete)
3. Wait 2+ seconds
**Expected**:
- Alert hides within ~1.8s after challenge disappears
- Resolution polling (1s) catches the change
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-11: UI Interaction
**Setup**: Any page with active detection
**Steps**:
1. Click "CF" button → panel expands
2. Click "CF" button again → panel collapses
3. Click "Close" button → panel collapses, alert hides
4. Click "CF" again → panel expands
**Expected**:
- Toggle works correctly
- ARIA attributes updated (`aria-expanded`)
- Focus management on close
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-12: Multiple Detections (Deduplication)
**Setup**: Page with Turnstile
**Steps**:
1. Let detection appear
2. Wait for multiple scan cycles (don't interact)
**Expected**:
- Only ONE alert shown (no duplicates)
- `lastDetectionKey` prevents re-alerting same detection
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-13: Firefox Android (if available)
**Setup**: Firefox for Android with Tampermonkey
**Steps**:
1. Install script
2. Run TC-01, TC-04, TC-11 on mobile
**Expected**:
- Same detection behavior
- Touch interaction works (50×50px target)
- Panel fits screen (max-width: calc(100vw - 28px))
**Pass/Fail**: ☐ Pass ☐ Fail ☐ N/A

### TC-14: GM_addStyle Fallback
**Setup**: Environment without GM_addStyle (or simulate by blocking)
**Steps**:
1. Test in userscript manager without GM_addStyle support
2. Or temporarily disable in Tampermonkey settings
**Expected**:
- Styles still applied via `<style>` element fallback
- UI appears correctly
- Console shows warning but not error
**Pass/Fail**: ☐ Pass ☐ Fail

### TC-15: No Frames Execution
**Setup**: Page with Turnstile inside iframe
**Steps**:
1. Visit page embedding Turnstile in iframe
2. Check if script runs in top frame only
**Expected**:
- Script runs in top frame (`@noframes`)
- Detects Turnstile in iframe from parent (attributes accessible)
- No duplicate execution inside iframe
**Pass/Fail**: ☐ Pass ☐ Fail

---

## Test Results Template

| Test Case | Date | Tester | Version | Result | Notes |
|-----------|------|--------|---------|--------|-------|
| TC-01 | | | | ☐ Pass ☐ Fail | |
| TC-02 | | | | ☐ Pass ☐ Fail | |
| TC-03 | | | | ☐ Pass ☐ Fail | |
| TC-04 | | | | ☐ Pass ☐ Fail | |
| TC-05 | | | | ☐ Pass ☐ Fail | |
| TC-06 | | | | ☐ Pass ☐ Fail | |
| TC-07 | | | | ☐ Pass ☐ Fail | |
| TC-08 | | | | ☐ Pass ☐ Fail | |
| TC-09 | | | | ☐ Pass ☐ Fail | |
| TC-10 | | | | ☐ Pass ☐ Fail | |
| TC-11 | | | | ☐ Pass ☐ Fail | |
| TC-12 | | | | ☐ Pass ☐ Fail | |
| TC-13 | | | | ☐ Pass ☐ Fail ☐ N/A | |
| TC-14 | | | | ☐ Pass ☐ Fail | |
| TC-15 | | | | ☐ Pass ☐ Fail | |

---

## Known Test Pages

| Page | Type | Notes |
|------|------|-------|
| `https://turnstile.cloudflare.com/` | Turnstile demo | Official demo page |
| `https://dash.cloudflare.com/` | Turnstile login | Cloudflare dashboard |
| Any Cloudflare-protected site | Challenge page | Varies by site |

---

## Regression Checklist (Run After Every Change)

- [ ] TC-01: Basic detection works
- [ ] TC-04: Completed widget doesn't alert (critical bug fix)
- [ ] TC-05: Old response doesn't suppress new (critical bug fix)
- [ ] TC-07: SPA navigation works
- [ ] TC-11: UI interaction works
- [ ] TC-15: @noframes respected

---

## Console Checks

During testing, verify no errors in browser console:
- [ ] No "Could not install styles" errors
- [ ] No "Could not observe a DOM root" errors (debug only)
- [ ] No uncaught exceptions
- [ ] No memory leaks (observers cleaned up on navigation)

---

## Sign-Off

**Tester**: _______________  
**Date**: _______________  
**Version Tested**: _______________  
**Overall Result**: ☐ All Pass ☐ Some Fail (document above)  
**Approved for Release**: ☐ Yes ☐ No