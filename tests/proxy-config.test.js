const test = require('node:test');
const assert = require('node:assert/strict');

const {
  DEFAULT_SETTINGS,
  normalizeSettings,
  validateSettings,
  buildProxyDirective,
  buildChromeProxyConfig,
  buildPacScript,
} = require('../src/proxy-config.js');

test('default settings are valid and include academic domains', () => {
  const settings = normalizeSettings();

  assert.equal(settings.scheme, DEFAULT_SETTINGS.scheme);
  assert.equal(settings.host, DEFAULT_SETTINGS.host);
  assert.equal(settings.port, DEFAULT_SETTINGS.port);
  assert.equal(settings.mode, DEFAULT_SETTINGS.mode);
  assert.ok(settings.domains.includes('scholar.google.com'));
  assert.deepEqual(validateSettings(settings), { valid: true, errors: [] });
});

test('invalid ports are rejected', () => {
  const settings = normalizeSettings({ host: 'proxy.local', port: 70000 });

  assert.deepEqual(validateSettings(settings), {
    valid: false,
    errors: ['Port must be an integer from 1 to 65535.'],
  });
});

test('global mode produces fixed server config', () => {
  const settings = normalizeSettings({
    scheme: 'socks5',
    host: 'proxy.example.test',
    port: 1080,
    mode: 'global',
  });

  assert.deepEqual(buildChromeProxyConfig(settings), {
    mode: 'fixed_servers',
    rules: {
      singleProxy: {
        scheme: 'socks5',
        host: 'proxy.example.test',
        port: 1080,
      },
      bypassList: ['<local>', 'localhost', '127.0.0.1', '::1'],
    },
  });
});

test('proxy directives map https and socks5 to Chrome PAC syntax', () => {
  assert.equal(buildProxyDirective(normalizeSettings({
    scheme: 'https',
    host: 'proxy.example.test',
    port: 8443,
  })), 'HTTPS proxy.example.test:8443');

  assert.equal(buildProxyDirective(normalizeSettings({
    scheme: 'socks5',
    host: '127.0.0.1',
    port: 1080,
  })), 'SOCKS5 127.0.0.1:1080');
});

test('pac mode embeds domain and private host routing rules', () => {
  const settings = normalizeSettings({
    scheme: 'https',
    host: 'proxy.example.test',
    port: 8443,
    mode: 'pac',
    domains: ['example.com', 'scholar.google.com', 'bad entry', ''],
  });

  const config = buildChromeProxyConfig(settings);

  assert.equal(config.mode, 'pac_script');
  assert.equal(config.pacScript.mandatory, true);
  assert.match(config.pacScript.data, /function FindProxyForURL/);
  assert.match(config.pacScript.data, /HTTPS proxy\.example\.test:8443/);
  assert.match(config.pacScript.data, /"example.com"/);
  assert.match(config.pacScript.data, /"scholar.google.com"/);
  assert.doesNotMatch(config.pacScript.data, /bad entry/);
  assert.match(config.pacScript.data, /isPlainHostName\(host\)/);
  assert.match(config.pacScript.data, /isInNet\(host, "10\.0\.0\.0", "255\.0\.0\.0"\)/);
  assert.match(config.pacScript.data, /dnsDomainIs\(host, "\." \+ domain\)/);
});
