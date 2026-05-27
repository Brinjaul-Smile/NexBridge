(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.PopupHelpers = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PRESETS = [
    {
      id: 'clash-verge',
      label: 'Clash Verge 7897',
      description: 'HTTP 127.0.0.1:7897',
      group: 'local',
      settings: {
        scheme: 'http',
        host: '127.0.0.1',
        port: 7897,
        username: '',
        password: '',
        mode: 'pac',
      },
    },
    {
      id: 'clash-common',
      label: 'Clash 7890',
      description: 'HTTP 127.0.0.1:7890',
      group: 'local',
      settings: {
        scheme: 'http',
        host: '127.0.0.1',
        port: 7890,
        username: '',
        password: '',
        mode: 'pac',
      },
    },
    {
      id: 'socks-local',
      label: 'SOCKS5 1080',
      description: 'SOCKS5 127.0.0.1:1080',
      group: 'local',
      settings: {
        scheme: 'socks5',
        host: '127.0.0.1',
        port: 1080,
        username: '',
        password: '',
        mode: 'pac',
      },
    },
  ];

  function createSettingsFromPreset(presetId, currentSettings) {
    const preset = PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      throw new Error('Unknown preset.');
    }

    return {
      ...(currentSettings || {}),
      ...preset.settings,
      domains: currentSettings && Array.isArray(currentSettings.domains)
        ? currentSettings.domains
        : undefined,
    };
  }

  function formatEndpoint(settings) {
    if (!settings) {
      return '未配置';
    }

    return `${String(settings.scheme || '').toUpperCase()} ${settings.host}:${settings.port}`;
  }

  function parseDomains(value) {
    return String(value || '')
      .split(/\r?\n|,/)
      .map((domain) => domain.trim())
      .filter(Boolean);
  }

  return {
    PRESETS,
    createSettingsFromPreset,
    formatEndpoint,
    parseDomains,
  };
});
