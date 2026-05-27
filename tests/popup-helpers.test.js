const test = require('node:test');
const assert = require('node:assert/strict');

const {
  PRESETS,
  createSettingsFromPreset,
  formatEndpoint,
  parseDomains,
} = require('../src/popup-helpers.js');

test('clash verge preset uses local HTTP port 7897', () => {
  const settings = createSettingsFromPreset('clash-verge');

  assert.deepEqual({
    scheme: settings.scheme,
    host: settings.host,
    port: settings.port,
    mode: settings.mode,
  }, {
    scheme: 'http',
    host: '127.0.0.1',
    port: 7897,
    mode: 'pac',
  });
});

test('format endpoint is readable in the popup', () => {
  assert.equal(formatEndpoint({
    scheme: 'socks5',
    host: '127.0.0.1',
    port: 1080,
  }), 'SOCKS5 127.0.0.1:1080');
});

test('parse domains accepts comma and newline separated values', () => {
  assert.deepEqual(parseDomains('google.com\nipinfo.io, github.com\n'), [
    'google.com',
    'ipinfo.io',
    'github.com',
  ]);
});

test('presets expose labels for daily choices', () => {
  assert.deepEqual(PRESETS.map((preset) => preset.id), [
    'clash-verge',
    'clash-common',
    'socks-local',
  ]);
});
