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

## Preview Candidates

### cloudflare-captcha-preview-1.0.3-2026-12-02T21-41-26-100Z.user.js
- **Build Date**: 2026-12-03
- **Build Mode**: Preview
- **Source Version**: 1.0.3
- **Path**: `backups/candidates/cloudflare-captcha-preview-1.0.3-2026-12-02T21-41-26-100Z.user.js`
- **SHA-256**: `d7679c7c70398a63227c199cd755d7b8dc0d5ad9c79ebee2cad342b6e23b81b0`
- **Notes**: Contains production @updateURL/@downloadURL for testing auto-update; NOT the stable distribution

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

## Git History

### Initial Commit
- **Commit**: `74832b9` — "chore: initial project setup v1.0.3"
- **Date**: 2026-12-03
- **Tag**: `v1.0.3` (pushed to origin)
- **Files**: 19 files, 2676 insertions

---

## Verification Commands

```powershell
# Verify imported original
Get-FileHash -Algorithm SHA256 "backups\imported-original\Turnstile-Companion-Tampermonkey-v1.0.3\Turnstile-Companion.user.js"
Get-FileHash -Algorithm SHA256 "backups\imported-original\Turnstile-Companion-Tampermonkey-v1.0.3\README_FA.md"

# Verify preview candidate
Get-FileHash -Algorithm SHA256 "backups\candidates\cloudflare-captcha-preview-1.0.3-2026-12-02T21-41-26-100Z.user.js"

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
- SHA-256 computed via PowerShell `Get-FileHash -Algorithm SHA256` (or `sha256sum` on Linux/WSL)
- Backups are **never automatically deleted**
- Git bundles contain committed history only (not uncommitted changes)
- Full snapshots include all project files except .git/, backups/, node_modules/, and browser data
## Release v1.0.3 — 2026-12-02T21:48:54.813Z

- Source: src/cloudflare-captcha.user.js (SHA-256: 71c90beb10e43a749c9c2ef0b3715a3e80df8709265fbb95ff6d3fdb0734d169)
- Distribution: dist/cloudflare-captcha.user.js (SHA-256: d7679c7c70398a63227c199cd755d7b8dc0d5ad9c79ebee2cad342b6e23b81b0)
- Version Archive: versions/v1.0.3.user.js (SHA-256: 71c90beb10e43a749c9c2ef0b3715a3e80df8709265fbb95ff6d3fdb0734d169)
- Git Tag: v1.0.3
