const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createChromeApi,
} = require('../src/chrome-api.js');

test('storageGet resolves from Chrome callback API', async () => {
  const chrome = {
    runtime: {},
    storage: {
      local: {
        get(keys, callback) {
          callback({ settings: { host: '127.0.0.1' } });
        },
      },
    },
  };

  const api = createChromeApi(chrome);

  assert.deepEqual(await api.storageGet(['settings']), {
    settings: { host: '127.0.0.1' },
  });
});

test('storageSet rejects runtime lastError from callback API', async () => {
  const chrome = {
    runtime: {},
    storage: {
      local: {
        set(values, callback) {
          chrome.runtime.lastError = { message: 'storage failed' };
          callback();
        },
      },
    },
  };

  const api = createChromeApi(chrome);

  await assert.rejects(
    api.storageSet({ enabled: true }),
    /storage failed/,
  );
});

test('setBadge waits for both badge calls', async () => {
  const calls = [];
  const chrome = {
    runtime: {},
    action: {
      setBadgeText(payload, callback) {
        calls.push(['text', payload.text]);
        callback();
      },
      setBadgeBackgroundColor(payload, callback) {
        calls.push(['color', payload.color]);
        callback();
      },
    },
  };

  const api = createChromeApi(chrome);

  await api.setBadge(true);

  assert.deepEqual(calls, [
    ['text', 'ON'],
    ['color', '#1f6feb'],
  ]);
});
