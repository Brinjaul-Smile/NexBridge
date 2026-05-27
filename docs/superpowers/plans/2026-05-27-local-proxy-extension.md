# Local Proxy Extension Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a private Chrome MV3 extension that controls a user-configured proxy with global and PAC split-routing modes.

**Architecture:** Keep Chrome API work in `src/background.js`, UI work in `src/popup.js`, and testable pure proxy logic in `src/proxy-config.js`. Store settings in `chrome.storage.local`, apply proxy settings with `chrome.proxy.settings`, and answer proxy auth challenges from saved credentials.

**Tech Stack:** Chrome Manifest V3, plain HTML/CSS/JavaScript, Node built-in test runner.

---

### Task 1: Proxy Config Logic

**Files:**
- Create: `src/proxy-config.js`
- Create: `tests/proxy-config.test.js`

- [ ] **Step 1: Write failing tests**

Create `tests/proxy-config.test.js` with tests for defaults, validation, fixed-server config, PAC config, and generated PAC domain matching source.

- [ ] **Step 2: Run tests and verify failure**

Run: `node --test tests/proxy-config.test.js`

Expected: fail because `src/proxy-config.js` does not exist.

- [ ] **Step 3: Implement pure config module**

Create `src/proxy-config.js` with:

- `DEFAULT_DOMAINS`
- `DEFAULT_SETTINGS`
- `normalizeSettings(input)`
- `validateSettings(settings)`
- `buildProxyDirective(settings)`
- `buildChromeProxyConfig(settings)`
- `buildPacScript(settings)`

- [ ] **Step 4: Run tests and verify pass**

Run: `node --test tests/proxy-config.test.js`

Expected: all tests pass.

### Task 2: Chrome Service Worker

**Files:**
- Create: `manifest.json`
- Create: `src/background.js`
- Create: `icons/icon.svg`

- [ ] **Step 1: Create MV3 manifest**

Declare popup, service worker, permissions, host permissions, and icons.

- [ ] **Step 2: Implement service worker**

Implement messages:

- `getState`
- `saveSettings`
- `enableProxy`
- `disableProxy`

Use `ProxyConfig` from `src/proxy-config.js`, persist settings, apply Chrome proxy config, clear proxy to system mode, answer proxy auth, and update badge.

- [ ] **Step 3: Static syntax check**

Run: `node --check src/background.js`

Expected: no syntax errors.

### Task 3: Popup UI

**Files:**
- Create: `popup.html`
- Create: `src/popup.js`
- Create: `src/popup.css`

- [ ] **Step 1: Create popup markup**

Add controls for status, mode, scheme, host, port, username, password, domains, save, connect, and disconnect.

- [ ] **Step 2: Implement popup behavior**

Load state on startup, save settings, toggle proxy, validate through background responses, and show inline errors.

- [ ] **Step 3: Static syntax check**

Run: `node --check src/popup.js`

Expected: no syntax errors.

### Task 4: Documentation And Verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write usage documentation**

Document loading the unpacked extension from the project root directory, configuring a proxy, using PAC mode, and uninstall/disable behavior.

- [ ] **Step 2: Run full verification**

Run:

```bash
node --test tests/proxy-config.test.js
node --check src/background.js
node --check src/popup.js
```

Expected: tests pass and syntax checks exit 0.
