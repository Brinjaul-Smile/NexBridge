(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ChromeApi = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function createChromeApi(chromeApi) {
    function wrapCallback(register) {
      return new Promise((resolve, reject) => {
        register((value) => {
          const lastError = chromeApi.runtime && chromeApi.runtime.lastError;
          if (lastError) {
            reject(new Error(lastError.message));
            return;
          }
          resolve(value);
        });
      });
    }

    function storageGet(keys) {
      return wrapCallback((done) => chromeApi.storage.local.get(keys, done));
    }

    function storageSet(values) {
      return wrapCallback((done) => chromeApi.storage.local.set(values, done));
    }

    function setProxySettings(value) {
      return wrapCallback((done) => chromeApi.proxy.settings.set({
        value,
        scope: 'regular',
      }, done));
    }

    async function setBadge(enabled) {
      await wrapCallback((done) => chromeApi.action.setBadgeText({
        text: enabled ? 'ON' : 'OFF',
      }, done));
      await wrapCallback((done) => chromeApi.action.setBadgeBackgroundColor({
        color: enabled ? '#1f6feb' : '#6b7280',
      }, done));
    }

    return {
      storageGet,
      storageSet,
      setProxySettings,
      setBadge,
    };
  }

  return {
    createChromeApi,
  };
});
