# References — Cloudflare Captcha

## Official Documentation

### Tampermonkey
- **Documentation**: https://www.tampermonkey.net/documentation.php
- **API Reference**: https://www.tampermonkey.net/documentation.php#api
- **Metadata Block**: https://www.tampermonkey.net/documentation.php#metadata
- **GM_addStyle**: https://www.tampermonkey.net/documentation.php#GM_addStyle
- **Update Mechanism**: https://www.tampermonkey.net/documentation.php#update

### Cloudflare Turnstile
- **Developer Docs**: https://developers.cloudflare.com/turnstile/
- **Client-side Rendering**: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
- **Invisible Turnstile**: https://developers.cloudflare.com/turnstile/get-started/invisible-turnstile/
- **Pre-rendering**: https://developers.cloudflare.com/turnstile/get-started/pre-rendering/
- **Migration from reCAPTCHA**: https://developers.cloudflare.com/turnstile/migration/

### Cloudflare Challenge Platform
- **Challenge Platform**: https://developers.cloudflare.com/challenge-platform/
- **Managed Challenge**: https://developers.cloudflare.com/waf/managed-rules/challenge/

### Web APIs (MDN)
- **MutationObserver**: https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
- **Shadow DOM**: https://developer.mozilla.org/en-US/docs/Web/API/ShadowRoot
- **getComputedStyle**: https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle
- **getBoundingClientRect**: https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
- **Element.closest()**: https://developer.mozilla.org/en-US/docs/Web/API/Element/closest
- **IntersectionObserver**: https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver_API

### GitHub
- **Raw File URLs**: https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files
- **Releases**: https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases
- **GitHub CLI**: https://cli.github.com/manual/

## Research Sources

### Turnstile Detection Patterns
- Turnstile iframe src: `challenges.cloudflare.com/turnstile/v0/...`
- Challenge platform path: `/cdn-cgi/challenge-platform/`
- Response field: `name="cf-turnstile-response"`
- Container class: `.cf-turnstile`
- Container attribute: `[data-cf-turnstile]`
- Iframe title patterns: "Cloudflare Turnstile", "Turnstile Widget"
- Iframe name/id patterns: `cf-chl-*`, `turnstile-*`

### Challenge Page Indicators
- Legacy wrapper: `#cf-wrapper`, `#cf-challenge-running`, `.cf-browser-verification`
- Modern markers: `[id^="cf-challenge-"]`, `[class*="cf-challenge"]`
- Text patterns: "checking your browser", "verify you are human", "performing security verification", "security check", "complete the action below to continue", "please wait while we verify"
- Title patterns: "Cloudflare", "Just a Moment", "Attention Required"
- Script sources: `challenges.cloudflare.com`, `/cdn-cgi/challenge-platform/`

## Related Projects

### Other Turnstile Userscripts
- Various auto-solver scripts (not referenced — this project explicitly does NOT solve)
- Detection-only scripts (similar purpose, different implementations)

### Userscript Development Resources
- **Userscript Boilerplate**: https://github.com/tampermonkey/tampermonkey
- **GM_addStyle Polyfill**: https://github.com/tampermonkey/tampermonkey/issues/108
- **Shadow DOM in Userscripts**: https://developer.mozilla.org/en-US/docs/Web/API/ShadowRoot

## Version History References

### Original Turnstile Companion
- v1.0.0: Initial release
- v1.0.1: GM_addStyle fallback
- v1.0.2: Per-widget completion fix (critical bug)
- v1.0.3: All containers inspected, expanded iframe detection

### Cloudflare Captcha (This Project)
- v1.0.3: Imported from Turnstile Companion v1.0.3 with renaming and architecture setup

## Tools

### Build & Development
- **Node.js**: https://nodejs.org/ (v26.12.1 used)
- **Git**: https://git-scm.com/ (v2.56.0 used)
- **GitHub CLI**: https://cli.github.com/ (authenticated as parhamghahremani)
- **Playwright MCP**: https://github.com/microsoft/playwright-mcp (Firefox for research)

### Testing
- **Firefox**: https://www.mozilla.org/firefox/ (Desktop + Android)
- **Tampermonkey**: https://www.tampermonkey.net/ (Firefox extension)

## Standards

- **Semantic Versioning**: https://semver.org/
- **Keep a Changelog**: https://keepachangelog.com/
- **Userscript Metadata Format**: https://wiki.greasespot.net/Metadata_Block