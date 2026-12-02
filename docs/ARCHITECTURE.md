# Architecture — Cloudflare Captcha

## High-Level Structure

```
src/cloudflare-captcha.user.js
├── Metadata Block (UserScript headers)
├── IIFE Wrapper (immediately invoked)
├── Constants & Configuration
├── CSS Styles (injected via GM_addStyle or fallback)
├── State Variables
├── Utility Functions
├── Core Detection Logic (inspectPage)
├── UI Management (createUI, showAlert, hideAlert)
├── Scanning & Scheduling (scan, scheduleScan)
├── MutationObserver Management (observeRoot, isOwnMutation)
├── Initialization (start)
└── Entry Point (document ready check)
```

## Module Breakdown

### 1. Constants & Configuration

| Constant | Value | Purpose |
|----------|-------|---------|
| `INSTANCE_KEY` | `__tmCloudflareCaptcha_v103__` | Prevents duplicate instances on script reload |
| `HOST_ID` | `tm-cloudflare-captcha-host` | Root UI element ID |
| `CLOUDFLARE_HOST` | `challenges.cloudflare.com` | Primary Cloudflare challenge domain |
| `CHALLENGE_PATH` | `/cdn-cgi/challenge-platform/` | Cloudflare challenge URL path |
| `ATTRIBUTE_FILTER` | Array of 10 attrs | MutationObserver attribute filter |

### 2. CSS Styles

Injected as a single string via `GM_addStyle` (with fallback). Scoped to `#${HOST_ID}` and descendants. Uses `all: initial !important` to prevent page style interference. Fixed positioning, high z-index (2147483647).

### 3. State Variables

| Variable | Type | Purpose |
|----------|------|---------|
| `host` | HTMLElement | Root UI container |
| `button` | HTMLButtonElement | "CF" trigger button |
| `panel` | HTMLElement | Expandable details panel |
| `copyNode` | HTMLElement | Detection kind text |
| `metaNode` | HTMLElement | Confidence/reason text |
| `scanTimer` | number | Debounce timer ID |
| `hideTimer` | number | Grace period timer ID |
| `lastDetectionKey` | string | Deduplication key |
| `activeDetection` | object|null | Current detection data |
| `resolutionPoll` | number | Polling interval ID |
| `observedRoots` | WeakSet | Tracked Shadow DOM roots |
| `rootObservers` | MutationObserver[] | Active observers |

### 4. Utility Functions

| Function | Purpose |
|----------|---------|
| `lower(value)` | Lowercase string conversion with null safety |
| `collectOpenRoots(root, output)` | Recursively collect document + all open Shadow DOM roots |
| `isVisible(element)` | Check element visibility (dimensions, computed style) |
| `hasResponseForElement(element, responseFields, candidateCount)` | Per-widget completion check (form/ancestor scoped) |

### 5. Core Detection Logic — `inspectPage()`

**Input**: None (uses global `document`, `location`)
**Output**: Detection object or `null`

**Detection Object Structure**:
```javascript
{
  kind: string,        // e.g., "Cloudflare Turnstile frame"
  reason: string,      // Human-readable detection reason
  visible: boolean,    // Always true for returned detections
  confidence: string   // "high" | "medium"
}
```

**Algorithm**:
1. Collect all open roots (document + Shadow DOM)
2. Find all response fields: `input[name="cf-turnstile-response"]`, `textarea[name="cf-turnstile-response"]`
3. Find iframe candidates: filter by src/title/name/id/class for Cloudflare/Turnstile patterns
4. Find container candidates: `.cf-turnstile`, `[data-cf-turnstile]`
5. Filter visible candidates (`isVisible()`)
6. **Per-widget completion filtering**: `hasResponseForElement()` checks widget's form or ancestor (depth ≤ 3)
7. Return first active detection by priority: frames → containers → challenge path → full-page heuristics

**Priority Order**:
1. Active Turnstile/challenge frames (high/medium confidence)
2. Active Turnstile containers (high confidence)
3. Challenge path in URL (high confidence)
4. Full-page challenge heuristics (text + markers + scripts) (medium/high confidence)

### 6. UI Management

| Function | Purpose |
|----------|---------|
| `createUI()` | Creates host, button, panel, heading, copy, meta, close button; appends to documentElement; sets up click handlers |
| `showAlert(detection)` | Updates copy/meta text, shows host, starts resolution polling if not running |
| `hideAlertAfterGracePeriod()` | 1.8s delay, re-checks before hiding, clears resolution polling |

**UI Hierarchy**:
```
#tm-cloudflare-captcha-host (fixed, bottom-right, z-index: 2147483647)
└── .tc-wrap
    ├── .tc-button (50×50px, "CF", click → toggle panel)
    └── .tc-panel (285px, bottom: 60px, initially hidden)
        ├── .tc-title ("Cloudflare detected")
        ├── .tc-copy (detection kind)
        ├── .tc-meta (confidence, reason, disclaimer)
        └── .tc-close (button, click → hide panel + alert)
```

### 7. Scanning & Scheduling

| Function | Purpose |
|----------|---------|
| `scan()` | Discovers new Shadow DOM roots, observes them, runs `inspectPage()`, shows/hides alert |
| `scheduleScan()` | 300ms debounced scan trigger (prevents excessive scans) |

**Scan Triggers** (passive listeners):
- `load` (once)
- `pageshow` (bfcache restore)
- `popstate` (SPA navigation)
- `hashchange` (SPA navigation)
- `resize` (layout changes)
- `input` / `change` (capture Turnstile response field population)
- `visibilitychange` (tab focus)

### 8. MutationObserver Management

| Function | Purpose |
|----------|---------|
| `observeRoot(root)` | Creates MutationObserver for root with filtered config; stores in `rootObservers` |
| `isOwnMutation(record)` | Returns true if mutation originates from script's own UI (prevents self-trigger) |

**Observer Config**:
```javascript
{
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: ATTRIBUTE_FILTER,  // 10 specific attributes
  characterData: true
}
```

### 9. Initialization — `start()`

1. Collect initial open roots
2. Observe all roots
3. Register event listeners
4. Initial `scheduleScan()`

### 10. Entry Point

```javascript
if (document.documentElement) {
  start();
} else {
  // Wait for documentElement via MutationObserver on document
  readyObserver.observe(document, { childList: true, subtree: true });
}
```

## Data Flow

```
Page Load / Navigation / Mutation
         │
         ▼
scheduleScan() (300ms debounce)
         │
         ▼
scan()
├── collectOpenRoots() → [document, shadowRoot1, shadowRoot2, ...]
├── observeRoot() for new roots
├── inspectPage()
│   ├── Find response fields
│   ├── Find iframe candidates
│   ├── Find container candidates
│   ├── Filter visible
│   ├── Per-widget completion check
│   └── Return detection or null
│
├── Detection found → showAlert() → UI visible + resolutionPoll starts
└── No detection → hideAlertAfterGracePeriod() → 1.8s delay → hide
```

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Single IIFE file | Tampermonkey requirement; no build step needed for source |
| Per-widget completion check | Fixes v1.0.2 bug where any response field suppressed all detections |
| Shadow DOM scanning (open only) | Closed roots inaccessible; open roots cover most Turnstile embeds |
| 300ms debounce | Balances responsiveness with performance |
| 1.8s grace period | Allows brief DOM fluctuations without flickering alert |
| 1s resolution polling | Catches programmatic response field changes (no DOM event) |
| Attribute filter (10 attrs) | Reduces observer callback volume |
| `isOwnMutation()` filter | Prevents infinite scan loops from own UI changes |
| `GM_addStyle` with fallback | Works in all userscript managers |
| `@noframes` | Avoids duplicate execution in iframes |
| No external deps | Minimal attack surface, no supply chain risk |

## Integration Points

- **Tampermonkey**: `@grant GM_addStyle`, `@match *://*/*`, `@run-at document-idle`, `@noframes`
- **Browser APIs**: MutationObserver, ShadowDOM, getComputedStyle, getBoundingClientRect
- **GitHub**: Distribution hosted at `raw.githubusercontent.com/parhamghahremani/cloudflare-captcha/main/dist/`
- **Build**: `build.js` injects `@updateURL`/`@downloadURL` into dist only