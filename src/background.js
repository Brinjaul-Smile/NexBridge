importScripts('proxy-config.js');
importScripts('chrome-api.js');

const STORAGE_KEYS = {
  settings: 'settings',
  enabled: 'enabled',
};
const chromeApi = ChromeApi.createChromeApi(chrome);

chrome.runtime.onInstalled.addListener(() => {
  initializeState();
});

chrome.runtime.onStartup.addListener(() => {
  initializeState();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message)
    .then(sendResponse)
    .catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

chrome.webRequest.onAuthRequired.addListener(
  handleAuthRequired,
  { urls: ['<all_urls>'] },
  ['asyncBlocking'],
);

initializeState();

async function initializeState() {
  const state = await getState();
  await setBadge(Boolean(state.enabled));

  if (state.enabled) {
    await applyProxy(state.settings);
  }
}

async function handleMessage(message) {
  switch (message && message.type) {
    case 'getState':
      return { ok: true, state: await getState() };
    case 'saveSettings':
      return saveSettings(message.settings);
    case 'enableProxy':
      return enableProxy(message.settings);
    case 'disableProxy':
      return disableProxy();
    default:
      throw new Error('Unknown message type.');
  }
}

async function getState() {
  const data = await storageGet([STORAGE_KEYS.settings, STORAGE_KEYS.enabled]);
  const settings = ProxyConfig.normalizeSettings(data[STORAGE_KEYS.settings]);

  return {
    settings,
    enabled: data[STORAGE_KEYS.enabled] === true,
  };
}

async function saveSettings(input) {
  const settings = ProxyConfig.normalizeSettings(input);
  const validation = ProxyConfig.validateSettings(settings);

  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  await storageSet({ [STORAGE_KEYS.settings]: settings });
  return { ok: true, state: await getState() };
}

async function enableProxy(input) {
  const saved = await saveSettings(input);

  if (!saved.ok) {
    return saved;
  }

  await applyProxy(saved.state.settings);
  await storageSet({ [STORAGE_KEYS.enabled]: true });
  await setBadge(true);

  return { ok: true, state: await getState() };
}

async function disableProxy() {
  await clearProxy();
  await storageSet({ [STORAGE_KEYS.enabled]: false });
  await setBadge(false);

  return { ok: true, state: await getState() };
}

async function applyProxy(settings) {
  const config = ProxyConfig.buildChromeProxyConfig(settings);
  await setProxySettings(config);
}

async function clearProxy() {
  await setProxySettings({ mode: 'system' });
}

async function handleAuthRequired(details, callback) {
  if (!details.isProxy) {
    callback({});
    return;
  }

  const state = await getState();
  const { username, password } = state.settings;

  if (!state.enabled || !username || !password) {
    callback({});
    return;
  }

  callback({
    authCredentials: {
      username,
      password,
    },
  });
}

async function setBadge(enabled) {
  await chromeApi.setBadge(enabled);
}

function storageGet(keys) {
  return chromeApi.storageGet(keys);
}

function storageSet(values) {
  return chromeApi.storageSet(values);
}

function setProxySettings(value) {
  return chromeApi.setProxySettings(value);
}
