# Local Proxy Extension Design

## Goal

Build a private Manifest V3 extension that provides local proxy-control behavior without depending on a third-party service, private API, account system, or paid-service workflow.

The extension is for local personal use. It stores all configuration in `chrome.storage.local` and never contacts a third-party service unless the configured proxy itself is used by the browser.

## Scope

Included:

- Popup UI for proxy status and controls.
- Enable and disable browser proxy settings.
- Store proxy host, port, scheme, username, password, and mode locally.
- Support global proxy mode.
- Support PAC split-routing mode.
- Allow editing the PAC domain list.
- Handle proxy authentication with `webRequest.onAuthRequired`.
- Show extension badge state as `ON` or `OFF`.
- Provide focused tests for pure proxy configuration and PAC generation logic.

Excluded:

- Third-party login, VIP, payments, notices, customer support, or remote line APIs.
- Reuse of third-party images, names, implementation code, private endpoints, or server data.
- Automatically disabling other proxy extensions.
- Firefox support in the first version.
- Remote sync or cloud configuration.

## Architecture

The extension will be a static MV3 project:

- `manifest.json`: declares `proxy`, `storage`, `webRequest`, `webRequestAuthProvider`, and host permissions.
- `src/background.js`: service worker that receives UI commands, persists state, applies proxy settings, clears proxy settings, handles auth, and sets badge text.
- `src/proxy-config.js`: pure shared logic for validating settings, building fixed-server config, and generating PAC scripts.
- `popup.html`, `src/popup.js`, `src/popup.css`: small control surface for settings, domain list, and connect/disconnect.
- `tests/proxy-config.test.js`: Node tests for validation and generated config behavior.

The pure logic file will support both browser execution and Node tests via a small UMD-style export.

## Data Model

Stored under `chrome.storage.local`:

- `settings`: proxy configuration.
- `enabled`: boolean proxy status.

`settings` shape:

```json
{
  "scheme": "https",
  "host": "127.0.0.1",
  "port": 7890,
  "username": "",
  "password": "",
  "mode": "pac",
  "domains": ["example.com", "example.org"]
}
```

Supported schemes:

- `http`
- `https`
- `socks5`

Supported modes:

- `global`: proxy all non-local traffic through the configured server.
- `pac`: proxy only matching domains, while local/private hosts stay direct.

## PAC Behavior

Generated PAC scripts will:

- Return `DIRECT` for localhost, plain hostnames, and private IP ranges.
- Match configured domains by exact hostname or subdomain suffix.
- Return the configured proxy directive for matched domains.
- Return `DIRECT` for everything else in PAC mode.

Default domains use neutral examples:

- `example.com`
- `example.org`

## UI

The popup will be a compact work surface:

- Header with current status.
- Mode segmented control: Global / PAC.
- Scheme select, host input, port input.
- Optional username and password fields.
- Editable domain list textarea for PAC mode.
- Save button.
- Connect or disconnect button.
- Short inline error text for invalid input.

No marketing page is needed.

## Error Handling

- Invalid host or port blocks save/connect with a local validation message.
- Missing auth credentials on an auth challenge returns empty credentials and lets the browser fail normally.
- Failed browser API calls are surfaced in the popup through `chrome.runtime.lastError`.
- Clearing the proxy always falls back to `{ mode: "system" }`.

## Testing

Initial tests cover:

- Default settings are valid.
- Invalid ports are rejected.
- Global mode produces a fixed-server config.
- PAC mode includes configured domains and private-host direct rules.
- Domain matching code in the PAC script uses exact and suffix matching.

Manual verification after implementation:

- Load unpacked extension from the project root directory.
- Save settings.
- Toggle ON and OFF.
- Confirm badge updates.
- Confirm settings persist after popup reopen.
- Confirm `chrome.proxy.settings` is controlled by the extension while enabled and restored to system when disabled.
