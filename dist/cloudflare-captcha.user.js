// ==UserScript==
// @name         Cloudflare Captcha — Turnstile Companion
// @namespace    local.cloudflare-captcha
// @version      1.0.3
// @description  Detects visible Cloudflare Turnstile/challenge indicators (including open Shadow DOM) and shows a bottom-right alert. It never clicks or solves challenges.
// @match        *://*/*
// @run-at       document-idle
// @noframes
// @grant        GM_addStyle
// @updateURL      https://raw.githubusercontent.com/parhamghahremani/cloudflare-captcha/main/dist/cloudflare-captcha.user.js
// @downloadURL    https://raw.githubusercontent.com/parhamghahremani/cloudflare-captcha/main/dist/cloudflare-captcha.user.js
// ==/UserScript==

(() => {
  'use strict';

  // Avoid duplicate instances after a userscript reload in the same document.
  const INSTANCE_KEY = '__tmCloudflareCaptcha_v103__';
  if (window[INSTANCE_KEY]) return;
  window[INSTANCE_KEY] = true;

  const HOST_ID = 'tm-cloudflare-captcha-host';
  const CLOUDFLARE_HOST = 'challenges.cloudflare.com';
  const CHALLENGE_PATH = '/cdn-cgi/challenge-platform/';
  const ATTRIBUTE_FILTER = [
    'src', 'title', 'name', 'id', 'class', 'style', 'hidden',
    'aria-hidden', 'data-sitekey', 'data-cf-turnstile'
  ];

  const CSS = `
    #${HOST_ID} {
      all: initial !important;
      position: fixed !important;
      right: 18px !important;
      bottom: 18px !important;
      width: 50px !important;
      height: 50px !important;
      z-index: 2147483647 !important;
      display: none !important;
      visibility: visible !important;
      opacity: 1 !important;
      pointer-events: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      transform: none !important;
    }
    #${HOST_ID}.tc-visible { display: block !important; }
    #${HOST_ID} .tc-wrap {
      all: initial;
      position: relative;
      display: block;
      width: 50px;
      height: 50px;
      font-family: Arial, sans-serif;
    }
    #${HOST_ID} .tc-button {
      all: initial;
      box-sizing: border-box;
      position: absolute;
      inset: 0;
      width: 50px;
      height: 50px;
      display: grid;
      place-items: center;
      border: 2px solid #fff;
      border-radius: 50%;
      background: #e89a18;
      color: #172033;
      cursor: pointer;
      box-shadow: 0 3px 16px rgba(0,0,0,.32);
      pointer-events: auto;
      font: 800 14px/1 Arial, sans-serif;
      letter-spacing: -.3px;
      user-select: none;
    }
    #${HOST_ID} .tc-button:hover { filter: brightness(1.06); }
    #${HOST_ID} .tc-button:focus-visible { outline: 3px solid #2563eb; outline-offset: 3px; }
    #${HOST_ID} .tc-panel {
      all: initial;
      box-sizing: border-box;
      position: absolute;
      right: 0;
      bottom: 60px;
      display: none;
      width: 285px;
      max-width: min(285px, calc(100vw - 28px));
      padding: 14px;
      border: 1px solid #d5dbe5;
      border-radius: 12px;
      background: #fff;
      color: #172033;
      box-shadow: 0 8px 30px rgba(0,0,0,.24);
      pointer-events: auto;
      font: 13px/1.5 Arial, sans-serif;
      text-align: left;
      direction: ltr;
    }
    #${HOST_ID}.tc-open .tc-panel { display: block; }
    #${HOST_ID} .tc-title { all: initial; display: block; margin: 0 0 7px; color: #172033; font: 700 14px/1.4 Arial,sans-serif; }
    #${HOST_ID} .tc-copy { all: initial; display: block; margin: 0 0 8px; color: #334155; font: 13px/1.5 Arial,sans-serif; overflow-wrap: anywhere; }
    #${HOST_ID} .tc-meta { all: initial; display: block; margin: 0 0 12px; color: #64748b; font: 11px/1.5 Arial,sans-serif; overflow-wrap: anywhere; }
    #${HOST_ID} .tc-close {
      all: initial;
      box-sizing: border-box;
      display: inline-block;
      padding: 7px 12px;
      border-radius: 7px;
      background: #eef2f7;
      color: #172033;
      cursor: pointer;
      font: 12px/1.2 Arial,sans-serif;
    }
    #${HOST_ID} .tc-close:hover { background: #e2e8f0; }
  `;

  try {
    if (typeof GM_addStyle === 'function') {
      GM_addStyle(CSS);
    } else {
      throw new Error('GM_addStyle is unavailable');
    }
  } catch (error) {
    // Fallback for userscript managers/environments where GM_addStyle is absent.
    try {
      const styleNode = document.createElement('style');
      styleNode.textContent = CSS;
      (document.head || document.documentElement).append(styleNode);
    } catch (fallbackError) {
      console.warn('[Cloudflare Captcha] Could not install styles:', error, fallbackError);
    }
  }

  let host = null;
  let button = null;
  let panel = null;
  let copyNode = null;
  let metaNode = null;
  let scanTimer = 0;
  let hideTimer = 0;
  let lastDetectionKey = '';
  let activeDetection = null;
  let resolutionPoll = 0;

  const observedRoots = new WeakSet();
  const rootObservers = [];

  const lower = (value) => String(value || '').toLowerCase();

  function collectOpenRoots(root, output) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    output.push(root);
    let elements;
    try {
      elements = root.querySelectorAll('*');
    } catch (_) {
      return;
    }
    for (const element of elements) {
      // Open shadow roots are visible to ordinary page scripts; closed roots are not.
      if (element.shadowRoot) collectOpenRoots(element.shadowRoot, output);
    }
  }

  function isVisible(element) {
    if (!(element instanceof Element) || !element.isConnected) return false;
    const rect = element.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    try {
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && Number.parseFloat(style.opacity || '1') > 0;
    } catch (_) {
      return false;
    }
  }

  function hasResponseForElement(element, responseFields, candidateCount) {
    if (!(element instanceof Element)) return false;

    // Turnstile normally inserts its response field into the same form as the
    // widget. Associate completion with that form, not with the whole page.
    const form = element.closest('form');
    if (form) {
      return responseFields.some((field) => form.contains(field) && field.value.length > 0);
    }

    // Some integrations do not use a form. Check only a very nearby wrapper
    // to avoid a completed widget suppressing an unrelated challenge elsewhere.
    let ancestor = element.parentElement;
    for (let depth = 0; ancestor && depth < 3; depth += 1, ancestor = ancestor.parentElement) {
      const containsResponse = responseFields.some((field) => ancestor.contains(field) && field.value.length > 0);
      if (containsResponse) return true;
      if (ancestor === document.body || ancestor === document.documentElement) break;
    }

    // Last-resort association for a page with exactly one visible Turnstile
    // indicator and exactly one populated response field.
    return candidateCount === 1 && responseFields.filter((field) => field.value.length > 0).length === 1;
  }

  function inspectPage() {
    if (!document.documentElement) return null;

    const roots = [];
    collectOpenRoots(document, roots);

    const responseFields = [];
    const frameCandidates = [];
    const containerCandidates = [];
    const responseSelector = 'input[name="cf-turnstile-response"], textarea[name="cf-turnstile-response"]';
    let challengePath = lower(location.pathname).includes(CHALLENGE_PATH);

    for (const root of roots) {
      try {
        responseFields.push(...root.querySelectorAll(responseSelector));
        for (const frame of root.querySelectorAll('iframe')) {
          const src = lower(frame.getAttribute('src') || frame.src);
          const title = lower(frame.getAttribute('title'));
          const name = lower(frame.getAttribute('name'));
          const id = lower(frame.id);
          const className = lower(typeof frame.className === 'string' ? frame.className : '');

          const sourceMatch = src.includes(CLOUDFLARE_HOST) || src.includes(CHALLENGE_PATH);
          const metadataMatch = title.includes('cloudflare') || title.includes('turnstile') ||
            name.includes('cf-chl') || name.includes('turnstile') ||
            id.includes('cf-chl') || className.includes('cf-turnstile');

          if (sourceMatch || metadataMatch) frameCandidates.push(frame);
        }
        containerCandidates.push(...root.querySelectorAll('.cf-turnstile, [data-cf-turnstile]'));
      } catch (_) {
        // Continue scanning other accessible roots if one root rejects a query.
      }
    }

    const visibleFrames = frameCandidates.filter(isVisible);
    const visibleContainers = containerCandidates.filter(isVisible);
    const candidateElements = [...visibleFrames, ...visibleContainers];

    // Filter completion per widget/form. The previous version returned early
    // whenever ANY response field on the page had a value; that could hide all
    // later challenges on pages that retain an earlier completed response.
    const activeFrames = visibleFrames.filter((element) =>
      !hasResponseForElement(element, responseFields, candidateElements.length)
    );
    const activeContainers = visibleContainers.filter((element) =>
      !hasResponseForElement(element, responseFields, candidateElements.length)
    );

    if (activeFrames.length) {
      const frame = activeFrames[0];
      const src = lower(frame.getAttribute('src') || frame.src);
      const title = lower(frame.getAttribute('title'));
      const className = lower(typeof frame.className === 'string' ? frame.className : '');
      const turnstile = src.includes('turnstile') || title.includes('turnstile') || className.includes('cf-turnstile');
      return {
        kind: turnstile ? 'Cloudflare Turnstile frame' : 'Cloudflare challenge frame',
        reason: 'Visible matching iframe URL or metadata',
        visible: true,
        confidence: src.includes(CLOUDFLARE_HOST) || src.includes(CHALLENGE_PATH) ? 'high' : 'medium'
      };
    }

    if (activeContainers.length) {
      return {
        kind: 'Cloudflare Turnstile container',
        reason: 'Visible Turnstile container found',
        visible: true,
        confidence: 'high'
      };
    }

    if (challengePath) {
      return {
        kind: 'Cloudflare challenge page',
        reason: 'Page URL contains the Cloudflare challenge-platform path',
        visible: true,
        confidence: 'high'
      };
    }

    // Broader fallback for Cloudflare's full-page interstitials. Newer layouts
    // do not always use the same legacy wrapper ID/class names.
    const title = lower(document.title);
    const pageText = lower(document.body?.innerText || '').slice(0, 5000);
    const challengeText = /checking (your|the) browser|verify you are human|performing security verification|security check|complete the action below to continue|please wait while we verify/.test(pageText);
    const cloudflareTitle = title.includes('cloudflare') || title.includes('just a moment') || title.includes('attention required');
    const markerSelectors = [
      '#cf-challenge-running', '.cf-browser-verification', '#cf-wrapper',
      '[id^="cf-challenge-"]', '[class*="cf-challenge"]'
    ];
    const hasVisibleMarker = markerSelectors.some((selector) => {
      try {
        return [...document.querySelectorAll(selector)].some(isVisible);
      } catch (_) {
        return false;
      }
    });
    const hasCloudflareChallengeScript = [...document.scripts].some((script) => {
      const src = lower(script.src);
      return src.includes(CLOUDFLARE_HOST) || src.includes(CHALLENGE_PATH);
    });

    if (challengeText && (cloudflareTitle || hasVisibleMarker || hasCloudflareChallengeScript)) {
      // A populated response in an otherwise unchanged interstitial is a
      // completion hint; do not let an old response suppress visible widgets
      // above, but avoid a stale page-level text match.
      if (!responseFields.some((field) => field.value.length > 0)) {
        return {
          kind: 'Cloudflare browser challenge',
          reason: 'Cloudflare challenge text and page indicators found',
          visible: true,
          confidence: hasVisibleMarker ? 'high' : 'medium'
        };
      }
    }

    return null;
  }

  function createUI() {
    if (host && host.isConnected) return;
    if (!document.documentElement) return;

    // Remove a stale UI from the previous script version, if one remains.
    document.getElementById(HOST_ID)?.remove();

    host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('aria-live', 'polite');

    const wrap = document.createElement('div');
    wrap.className = 'tc-wrap';

    button = document.createElement('button');
    button.className = 'tc-button';
    button.type = 'button';
    button.textContent = 'CF';
    button.title = 'Cloudflare challenge detected — show details';
    button.setAttribute('aria-label', 'Cloudflare challenge detected. Show details.');
    button.setAttribute('aria-expanded', 'false');

    panel = document.createElement('section');
    panel.className = 'tc-panel';
    panel.setAttribute('role', 'status');

    const heading = document.createElement('strong');
    heading.className = 'tc-title';
    heading.textContent = 'Cloudflare detected';

    copyNode = document.createElement('span');
    copyNode.className = 'tc-copy';
    copyNode.textContent = 'A Cloudflare indicator was found on this page.';

    metaNode = document.createElement('span');
    metaNode.className = 'tc-meta';
    metaNode.textContent = 'Detection is local. The script does not click or solve challenges.';

    const close = document.createElement('button');
    close.className = 'tc-close';
    close.type = 'button';
    close.textContent = 'Close';

    panel.append(heading, copyNode, metaNode, close);
    wrap.append(button, panel);
    host.append(wrap);
    document.documentElement.append(host);

    button.addEventListener('click', () => {
      const open = host.classList.toggle('tc-open');
      button.setAttribute('aria-expanded', String(open));
    });
    close.addEventListener('click', () => {
      host.classList.remove('tc-open');
      button.setAttribute('aria-expanded', 'false');
      button.focus();
    });
  }

  function showAlert(detection) {
    createUI();
    if (!host) return;

    activeDetection = detection;
    copyNode.textContent = `${detection.kind} detected on this page.`;
    metaNode.textContent = `Confidence: ${detection.confidence}. ${detection.reason}. ${detection.visible ? 'Matching element appears visible.' : 'Matching element may be hidden or off-screen.'} This script only alerts; it does not click or solve the challenge.`;
    host.classList.add('tc-visible');

    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = 0;
    }
    if (!resolutionPoll) {
      // Low-frequency local check catches programmatic value changes that do
      // not emit DOM mutation/input events. Runs only while the alert is shown.
      resolutionPoll = window.setInterval(() => {
        const current = inspectPage();
        if (current) {
          showAlert(current);
        } else {
          clearInterval(resolutionPoll);
          resolutionPoll = 0;
          host?.classList.remove('tc-visible', 'tc-open');
          button?.setAttribute('aria-expanded', 'false');
          activeDetection = null;
          lastDetectionKey = '';
        }
      }, 1000);
    }
  }

  function hideAlertAfterGracePeriod() {
    if (!host || hideTimer) return;
    hideTimer = window.setTimeout(() => {
      hideTimer = 0;
      const current = inspectPage();
      if (current) {
        showAlert(current);
        return;
      }
      host?.classList.remove('tc-visible', 'tc-open');
      button?.setAttribute('aria-expanded', 'false');
      activeDetection = null;
      lastDetectionKey = '';
      if (resolutionPoll) {
        clearInterval(resolutionPoll);
        resolutionPoll = 0;
      }
    }, 1800);
  }

  function scan() {
    scanTimer = 0;
    if (!document.documentElement) return;

    // Discover newly-created open Shadow DOM roots and observe their contents.
    const roots = [];
    collectOpenRoots(document, roots);
    for (const root of roots) observeRoot(root);

    const detection = inspectPage();
    if (detection) {
      const key = [detection.kind, detection.reason, detection.confidence, detection.visible].join('|');
      lastDetectionKey = key;
      showAlert(detection);
    } else {
      hideAlertAfterGracePeriod();
    }
  }

  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = window.setTimeout(scan, 300);
  }

  function isOwnMutation(record) {
    if (!host) return false;
    const target = record.target;
    if (target === host || (target instanceof Node && host.contains(target))) return true;
    for (const node of record.addedNodes || []) {
      if (node === host || (node instanceof Node && host.contains(node))) return true;
    }
    for (const node of record.removedNodes || []) {
      if (node === host || (node instanceof Node && host.contains(node))) return true;
    }
    return false;
  }

  function observeRoot(root) {
    if (!root || observedRoots.has(root)) return;
    observedRoots.add(root);

    const observer = new MutationObserver((records) => {
      if (records.some((record) => !isOwnMutation(record))) scheduleScan();
    });

    try {
      observer.observe(root, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ATTRIBUTE_FILTER,
        characterData: true
      });
      rootObservers.push(observer);
    } catch (error) {
      console.debug('[Cloudflare Captcha] Could not observe a DOM root:', error);
    }
  }

  function start() {
    if (!document.documentElement) return;
    const roots = [];
    collectOpenRoots(document, roots);
    for (const root of roots) observeRoot(root);

    window.addEventListener('load', scheduleScan, { once: true, passive: true });
    window.addEventListener('pageshow', scheduleScan, { passive: true });
    window.addEventListener('popstate', scheduleScan, { passive: true });
    window.addEventListener('hashchange', scheduleScan, { passive: true });
    window.addEventListener('resize', scheduleScan, { passive: true });
    document.addEventListener('input', scheduleScan, true);
    document.addEventListener('change', scheduleScan, true);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleScan();
    });

    scheduleScan();
  }

  if (document.documentElement) {
    start();
  } else {
    const readyObserver = new MutationObserver(() => {
      if (document.documentElement) {
        readyObserver.disconnect();
        start();
      }
    });
    readyObserver.observe(document, { childList: true, subtree: true });
  }
})();