#!/usr/bin/env node
/**
 * Cloudflare Captcha — Build Script
 *
 * This script generates the distribution file from the source.
 * It supports two modes:
 *   - preview: Generates a candidate build in backups/candidates/
 *   - release: Generates the stable distribution in dist/ and creates a version archive in versions/
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PROJECT_NAME = 'cloudflare-captcha';
const PROJECT_ROOT = __dirname;
const SRC_FILE = path.join(PROJECT_ROOT, 'src', `${PROJECT_NAME}.user.js`);
const DIST_FILE = path.join(PROJECT_ROOT, 'dist', `${PROJECT_NAME}.user.js`);
const VERSIONS_DIR = path.join(PROJECT_ROOT, 'versions');
const CANDIDATES_DIR = path.join(PROJECT_ROOT, 'backups', 'candidates');
const BACKUP_MANIFEST = path.join(PROJECT_ROOT, 'BACKUP_MANIFEST.md');

const GITHUB_OWNER = 'parhamghahremani';
const GITHUB_REPO = PROJECT_NAME;
const GITHUB_BRANCH = 'main';
const RAW_URL = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/dist/${PROJECT_NAME}.user.js`;

function readFile(filepath) {
  return fs.readFileSync(filepath, 'utf8');
}

function writeFile(filepath, content) {
  fs.writeFileSync(filepath, content, 'utf8');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function extractVersion(source) {
  const match = source.match(/@version\s+([^\s]+)/);
  return match ? match[1] : null;
}

function extractName(source) {
  const match = source.match(/@name\s+([^\n]+)/);
  return match ? match[1].trim() : null;
}

function validateSource(source) {
  const errors = [];

  if (!source.includes('// ==UserScript==')) {
    errors.push('Missing userscript header (// ==UserScript==)');
  }
  if (!source.includes('// ==/UserScript==')) {
    errors.push('Missing userscript header closing (// ==/UserScript==)');
  }

  const version = extractVersion(source);
  if (!version) {
    errors.push('Missing @version in metadata');
  }

  const name = extractName(source);
  if (!name) {
    errors.push('Missing @name in metadata');
  }

  // Check for production URLs in source (should only be in dist)
  if (source.includes('@updateURL') && source.includes('raw.githubusercontent.com')) {
    errors.push('Source contains production @updateURL (should only be in dist/)');
  }
  if (source.includes('@downloadURL') && source.includes('raw.githubusercontent.com')) {
    errors.push('Source contains production @downloadURL (should only be in dist/)');
  }

  return { errors, version, name };
}

function generateDistribution(source, version) {
  // Remove any existing @updateURL and @downloadURL lines from source
  let dist = source
    .replace(/^\s*\/\/ @updateURL\s+.*$/gm, '')
    .replace(/^\s*\/\/ @downloadURL\s+.*$/gm, '');

  // Insert production URLs after @grant (or at end of metadata block)
  const updateUrlLine = `// @updateURL      ${RAW_URL}`;
  const downloadUrlLine = `// @downloadURL    ${RAW_URL}`;

  // Find the metadata block end
  const metadataEndIndex = dist.indexOf('// ==/UserScript==');
  if (metadataEndIndex === -1) {
    throw new Error('Could not find metadata block end');
  }

  // Insert before the closing marker
  const beforeClose = dist.slice(0, metadataEndIndex);
  const afterClose = dist.slice(metadataEndIndex);

  // Check if @grant exists to insert after it
  const grantIndex = beforeClose.lastIndexOf('@grant');
  if (grantIndex !== -1) {
    const lineEnd = beforeClose.indexOf('\n', grantIndex);
    const insertAt = lineEnd !== -1 ? lineEnd + 1 : grantIndex;
    dist = beforeClose.slice(0, insertAt) + updateUrlLine + '\n' + downloadUrlLine + '\n' + beforeClose.slice(insertAt) + afterClose;
  } else {
    // Insert before closing marker
    dist = beforeClose + updateUrlLine + '\n' + downloadUrlLine + '\n' + afterClose;
  }

  return dist;
}

function previewBuild() {
  console.log('=== Preview Build ===');

  const source = readFile(SRC_FILE);
  const { errors, version, name } = validateSource(source);

  if (errors.length > 0) {
    console.error('Validation errors:');
    errors.forEach(e => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log(`Project: ${name}`);
  console.log(`Version: ${version}`);

  const distContent = generateDistribution(source, version);

  ensureDir(CANDIDATES_DIR);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const candidateFile = path.join(CANDIDATES_DIR, `${PROJECT_NAME}-preview-${version}-${timestamp}.user.js`);

  writeFile(candidateFile, distContent);

  const hash = sha256(distContent);
  console.log(`Candidate written: ${candidateFile}`);
  console.log(`SHA-256: ${hash}`);
  console.log('');
  console.log('This is a PREVIEW candidate for manual testing.');
  console.log('It is NOT the stable distribution and does not modify dist/ or versions/.');
  console.log('Install this file in Tampermonkey to test.');

  return { candidateFile, hash, version };
}

function releaseBuild() {
  console.log('=== Stable Release Build ===');

  const source = readFile(SRC_FILE);
  const { errors, version, name } = validateSource(source);

  if (errors.length > 0) {
    console.error('Validation errors:');
    errors.forEach(e => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log(`Project: ${name}`);
  console.log(`Version: ${version}`);

  // Check if version archive already exists
  const versionArchive = path.join(VERSIONS_DIR, `v${version}.user.js`);
  if (fs.existsSync(versionArchive)) {
    console.error(`ERROR: Version archive already exists: ${versionArchive}`);
    console.error('Aborting release. Use a new version number or remove the existing archive (not recommended).');
    process.exit(1);
  }

  // Generate distribution
  const distContent = generateDistribution(source, version);
  const distHash = sha256(distContent);
  const sourceHash = sha256(source);

  // Write distribution (use temp file + rename for safety)
  const distTemp = DIST_FILE + '.tmp';
  writeFile(distTemp, distContent);
  fs.renameSync(distTemp, DIST_FILE);
  console.log(`Distribution written: ${DIST_FILE}`);
  console.log(`Distribution SHA-256: ${distHash}`);

  // Create version archive (exact copy of source)
  ensureDir(VERSIONS_DIR);
  writeFile(versionArchive, source);
  const archiveHash = sha256(source);
  console.log(`Version archive created: ${versionArchive}`);
  console.log(`Archive SHA-256: ${archiveHash}`);

  // Verify archive matches source
  if (archiveHash !== sourceHash) {
    console.error('ERROR: Archive hash does not match source hash!');
    process.exit(1);
  }
  console.log('Archive verified: byte-identical to source.');

  // Update backup manifest
  const manifestEntry = `\n## Release v${version} — ${new Date().toISOString()}\n\n` +
    `- Source: src/${PROJECT_NAME}.user.js (SHA-256: ${sourceHash})\n` +
    `- Distribution: dist/${PROJECT_NAME}.user.js (SHA-256: ${distHash})\n` +
    `- Version Archive: versions/v${version}.user.js (SHA-256: ${archiveHash})\n` +
    `- Git Tag: v${version}\n`;

  let manifest = '';
  if (fs.existsSync(BACKUP_MANIFEST)) {
    manifest = readFile(BACKUP_MANIFEST);
  }
  writeFile(BACKUP_MANIFEST, manifest + manifestEntry);
  console.log(`Backup manifest updated: ${BACKUP_MANIFEST}`);

  console.log('');
  console.log('=== Release Build Complete ===');
  console.log(`Version: v${version}`);
  console.log(`Distribution: ${DIST_FILE}`);
  console.log(`Version Archive: ${versionArchive}`);
  console.log(`Install/Update URL: ${RAW_URL}`);
  console.log('');
  console.log('Next steps:');
  console.log('1. Review the changes (git diff)');
  console.log('2. Commit and tag: git add -A && git commit -m "release: v' + version + '" && git tag v' + version);
  console.log('3. Push to GitHub: git push origin main --tags');
  console.log('4. The script will be available for auto-update at the RAW_URL above.');

  return { version, distHash, archiveHash, rawUrl: RAW_URL };
}

function main() {
  const mode = process.argv[2];

  if (mode === 'preview') {
    previewBuild();
  } else if (mode === 'release') {
    releaseBuild();
  } else {
    console.error('Usage: node build.js [preview|release]');
    console.error('  preview - Generate a test candidate in backups/candidates/');
    console.error('  release - Generate stable dist/ and versions/ archive (requires version bump)');
    process.exit(1);
  }
}

main();