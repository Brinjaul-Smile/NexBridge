(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ProxyConfig = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULT_DOMAINS = [
    'scholar.google.com',
    'google.com',
    'googleusercontent.com',
    'gstatic.com',
    'ipinfo.io',
  ];

  const DEFAULT_SETTINGS = {
    scheme: 'https',
    host: '127.0.0.1',
    port: 7890,
    username: '',
    password: '',
    mode: 'pac',
    domains: DEFAULT_DOMAINS,
  };

  const SCHEMES = new Set(['http', 'https', 'socks5']);
  const MODES = new Set(['global', 'pac']);
  const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i;

  function normalizeSettings(input) {
    const raw = input || {};
    const domains = Array.isArray(raw.domains)
      ? raw.domains
      : String(raw.domains || DEFAULT_DOMAINS.join('\n')).split(/\r?\n|,/);

    return {
      scheme: String(raw.scheme || DEFAULT_SETTINGS.scheme).toLowerCase(),
      host: String(raw.host || DEFAULT_SETTINGS.host).trim(),
      port: Number(raw.port || DEFAULT_SETTINGS.port),
      username: String(raw.username || ''),
      password: String(raw.password || ''),
      mode: String(raw.mode || DEFAULT_SETTINGS.mode).toLowerCase(),
      domains: normalizeDomains(domains),
    };
  }

  function normalizeDomains(domains) {
    return Array.from(new Set(domains
      .map((domain) => String(domain).trim().toLowerCase())
      .filter((domain) => DOMAIN_PATTERN.test(domain))));
  }

  function validateSettings(settings) {
    const normalized = normalizeSettings(settings);
    const errors = [];

    if (!SCHEMES.has(normalized.scheme)) {
      errors.push('Scheme must be http, https, or socks5.');
    }

    if (!normalized.host) {
      errors.push('Host is required.');
    }

    if (!Number.isInteger(normalized.port) || normalized.port < 1 || normalized.port > 65535) {
      errors.push('Port must be an integer from 1 to 65535.');
    }

    if (!MODES.has(normalized.mode)) {
      errors.push('Mode must be global or pac.');
    }

    if (normalized.mode === 'pac' && normalized.domains.length === 0) {
      errors.push('PAC mode needs at least one valid domain.');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  function buildProxyDirective(settings) {
    const normalized = normalizeSettings(settings);
    const pacScheme = {
      http: 'PROXY',
      https: 'HTTPS',
      socks5: 'SOCKS5',
    }[normalized.scheme];

    return `${pacScheme} ${normalized.host}:${normalized.port}`;
  }

  function buildChromeProxyConfig(settings) {
    const normalized = normalizeSettings(settings);
    const validation = validateSettings(normalized);

    if (!validation.valid) {
      throw new Error(validation.errors.join(' '));
    }

    if (normalized.mode === 'global') {
      return {
        mode: 'fixed_servers',
        rules: {
          singleProxy: {
            scheme: normalized.scheme,
            host: normalized.host,
            port: normalized.port,
          },
          bypassList: ['<local>', 'localhost', '127.0.0.1', '::1'],
        },
      };
    }

    return {
      mode: 'pac_script',
      pacScript: {
        data: buildPacScript(normalized),
        mandatory: true,
      },
    };
  }

  function buildPacScript(settings) {
    const normalized = normalizeSettings(settings);
    const proxy = buildProxyDirective(normalized);
    const domains = JSON.stringify(normalized.domains);

    return `const PROXY = ${JSON.stringify(proxy)};
const DOMAINS = ${domains};

function FindProxyForURL(url, host) {
  host = host.toLowerCase();

  if (
    isPlainHostName(host) ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    isInNet(host, "10.0.0.0", "255.0.0.0") ||
    isInNet(host, "172.16.0.0", "255.240.0.0") ||
    isInNet(host, "192.168.0.0", "255.255.0.0") ||
    isInNet(host, "169.254.0.0", "255.255.0.0")
  ) {
    return "DIRECT";
  }

  for (var i = 0; i < DOMAINS.length; i += 1) {
    var domain = DOMAINS[i];
    if (host === domain || dnsDomainIs(host, "." + domain)) {
      return PROXY;
    }
  }

  return "DIRECT";
}
`;
  }

  return {
    DEFAULT_DOMAINS,
    DEFAULT_SETTINGS,
    normalizeSettings,
    validateSettings,
    buildProxyDirective,
    buildChromeProxyConfig,
    buildPacScript,
  };
});
