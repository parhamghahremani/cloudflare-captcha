# Backup Manifest — Cloudflare Captcha

**Project**: cloudflare-captcha  
**Created**: 2026-12-03  
**Format**: Each entry records path, timestamp, version, and SHA-256 checksum

---

## Imported Original

### Turnstile-Companion-Tampermonkey-v1.0.3
- **Import Date**: 2026-12-03
- **Source**: D:\Downloads\Turnstile-Companion-Tampermonkey-v1.0.3.zip
- **Preserved Path**: `backups/imported-original/Turnstile-Companion-Tampermonkey-v1.0.3/`
- **Files**:
  - `Turnstile-Companion.user.js` — SHA-256: `3dde896e0943da4fb3ce5615133d5ae3de39c43754f941b36d1b75ed8e3ff5ca`
  - `README_FA.md` — SHA-256: `7f01e41eeb3c3f8680e198fcdd8af5c2decbdf90cfcb1a41a3516973d1aa49ff`

---

## Pre-Change Snapshots

*None yet — initial project setup*

---

## Full Snapshots

*None yet*

---

## Release Artifacts

*None yet — no stable release built*

---

## Verification Commands

```powershell
# Verify imported original
Get-FileHash -Algorithm SHA256 "backups\imported-original\Turnstile-Companion-Tampermonkey-v1.0.3\Turnstile-Companion.user.js"
Get-FileHash -Algorithm SHA256 "backups\imported-original\Turnstile-Companion-Tampermonkey-v1.0.3\README_FA.md"

# Verify any snapshot ZIP
Get-FileHash -Algorithm SHA256 "backups\full-snapshots\cloudflare-captcha-snapshot-<timestamp>.zip"

# Verify release ZIP
Get-FileHash -Algorithm SHA256 "backups\releases\cloudflare-captcha-v<version>.zip"

# Verify Git bundle
git bundle verify "backups\git-bundles\cloudflare-captcha-<timestamp>.bundle"
```

---

## Notes

- All paths are relative to project root
- SHA-256 computed via PowerShell `Get-FileHash -Algorithm SHA256`
- Backups are **never automatically deleted**
- Git bundles contain committed history only (not uncommitted changes)
- Full snapshots include all project files except .git/, backups/, node_modules/, and browser data