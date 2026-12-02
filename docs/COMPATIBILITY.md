# Compatibility — Cloudflare Captcha

## Verified Environments

| Environment | Status | Tested Version | Notes |
|-------------|--------|----------------|-------|
| Firefox Desktop (Windows 11) | ✅ Verified | Latest stable | Primary development target |
| Firefox Desktop (Linux) | ⚠️ Untested | — | Should work (same engine) |
| Firefox Desktop (macOS) | ⚠️ Untested | — | Should work (same engine) |
| Firefox for Android | ⚠️ Untested | — | Same Gecko engine, untested |
| Tampermonkey (Firefox) | ✅ Verified | Latest | Primary userscript manager |
| Violentmonkey (Firefox) | ⚠️ Untested | — | Should work (GM_addStyle supported) |
| Greasemonkey 4+ (Firefox) | ⚠️ Untested | — | Should work (GM_addStyle supported) |

## Known Platform Differences

### Firefox Desktop vs Firefox Android
- **Screen size**: Mobile viewport may affect panel positioning (uses `calc(100vw - 28px)` for max-width)
- **Touch events**: Button click works with touch; hover effects not applicable
- **Shadow DOM**: Same support (open roots accessible)
- **MutationObserver**: Same support
- **GM_addStyle**: Same support in Tampermonkey Android

### Tampermonkey vs Other Managers
- **GM_addStyle**: Available in Tampermonkey, Violentmonkey, Greasemonkey 4+
- **Fallback**: `<style>` element injection works everywhere
- **@updateURL/@downloadURL**: Supported by all major managers
- **@noframes**: Supported by all major managers

## Cloudflare Turnstile Versions

| Turnstile Version | Detection | Notes |
|-------------------|-----------|-------|
| Standard (managed) | ✅ | iframe with challenges.cloudflare.com |
| Invisible | ✅ | Container with data-cf-turnstile |
| Pre-render | ✅ | Container detected before iframe loads |
| Custom themes | ✅ | Detection based on attributes, not appearance |

## Cloudflare Challenge Page Variants

| Variant | Detection | Confidence |
|---------|-----------|------------|
| Turnstile widget in page | ✅ iframe/container | High |
| Full-page interstitial (legacy) | ✅ #cf-wrapper, #cf-challenge-running | High |
| Full-page interstitial (modern) | ✅ Text heuristics + script detection | Medium |
| Challenge-platform path | ✅ URL path match | High |
| "Just a Moment" page | ✅ Title + text match | Medium |

## Limitations by Platform

### Cannot Detect (All Platforms)
- Cross-origin iframe content (browser SOP)
- Closed Shadow DOM content (by design)
- Encrypted/obfuscated Turnstile implementations
- Server-side only challenges (no DOM presence)
- Challenges behind additional proxies/CDNs

### Firefox Android Specific
- Panel may need horizontal scroll on very narrow screens
- Touch target size (50×50px) meets minimum guidelines
- No hover state (CSS `:hover` not triggered)

## API Availability

| API | Firefox Desktop | Firefox Android | Notes |
|-----|-----------------|-----------------|-------|
| MutationObserver | ✅ | ✅ | Standard |
| ShadowRoot (open) | ✅ | ✅ | Standard |
| getComputedStyle | ✅ | ✅ | Standard |
| getBoundingClientRect | ✅ | ✅ | Standard |
| Element.closest() | ✅ | ✅ | Standard |
| GM_addStyle | ✅ | ✅ | Tampermonkey |

## Regression Test Matrix

| Scenario | Desktop | Android | Notes |
|----------|---------|---------|-------|
| Turnstile on login page | ✅ | 🔲 | Test after each change |
| Turnstile in Shadow DOM | ✅ | 🔲 | Test after each change |
| Full-page challenge | ✅ | 🔲 | Hard to reproduce |
| Multiple Turnstiles on page | ✅ | 🔲 | Per-widget tracking |
| Completed widget (token present) | ✅ | 🔲 | Should NOT alert |
| SPA navigation (popstate/hashchange) | ✅ | 🔲 | Re-scan triggers |
| bfcache restore (pageshow) | ✅ | 🔲 | Re-scan triggers |
| Tab visibility change | ✅ | 🔲 | Re-scan on focus |

## Future Verification Needed

- [ ] Firefox for Android with Tampermonkey
- [ ] Violentmonkey on Firefox Desktop
- [ ] Greasemonkey 4+ on Firefox Desktop
- [ ] Various Cloudflare challenge page layouts
- [ ] High-DPI displays
- [ ] RTL page layouts (panel uses `direction: ltr`)

## Version Compatibility

| Script Version | Firefox Min | Tampermonkey Min | Notes |
|----------------|-------------|------------------|-------|
| 1.0.3 | 100+ | 4.18+ | Uses modern APIs (optional chaining, nullish coalescing) |