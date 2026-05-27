const elements = {
  statusTitle: document.getElementById('statusTitle'),
  statusText: document.getElementById('statusText'),
  statusBadge: document.getElementById('statusBadge'),
  endpointText: document.getElementById('endpointText'),
  presetList: document.getElementById('presetList'),
  scheme: document.getElementById('scheme'),
  host: document.getElementById('host'),
  port: document.getElementById('port'),
  username: document.getElementById('username'),
  password: document.getElementById('password'),
  domains: document.getElementById('domains'),
  message: document.getElementById('message'),
  remotePlaceholder: document.getElementById('remotePlaceholder'),
  testButton: document.getElementById('testButton'),
  toggleButton: document.getElementById('toggleButton'),
};

let currentState = {
  enabled: false,
  settings: null,
};

document.addEventListener('DOMContentLoaded', initialize);
elements.toggleButton.addEventListener('click', toggleProxy);
elements.testButton.addEventListener('click', openIpTest);
elements.remotePlaceholder.addEventListener('click', () => {
  showMessage('远程服务端配置还未启用；当前请使用本地代理预设或高级配置。');
});

for (const input of document.querySelectorAll('input[name="mode"], #scheme, #host, #port, #username, #password, #domains')) {
  input.addEventListener('input', syncEndpointPreview);
  input.addEventListener('change', syncEndpointPreview);
}

async function initialize() {
  renderPresets();
  setBusy(true);
  try {
    const response = await sendMessage({ type: 'getState' });
    ensureOk(response);
    renderState(response.state);
    showMessage('');
  } catch (error) {
    showMessage(error.message);
  } finally {
    setBusy(false);
  }
}

function renderPresets() {
  elements.presetList.textContent = '';

  for (const preset of PopupHelpers.PRESETS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset';
    button.dataset.presetId = preset.id;
    button.innerHTML = `<span><strong>${preset.label}</strong><small>${preset.description}</small></span><span>使用</span>`;
    button.addEventListener('click', () => applyPreset(preset.id));
    elements.presetList.append(button);
  }
}

function applyPreset(presetId) {
  const settings = PopupHelpers.createSettingsFromPreset(presetId, readSettingsFromForm());
  fillForm(settings);
  syncEndpointPreview();
  showMessage('已选择预设，点击“应用并连接”生效。', true);
}

async function toggleProxy() {
  const willEnable = !currentState.enabled;
  setBusy(true);
  try {
    const response = await sendMessage({
      type: willEnable ? 'enableProxy' : 'disableProxy',
      settings: readSettingsFromForm(),
    });
    ensureOk(response);
    renderState(response.state);
    showMessage(willEnable ? '已连接。' : '已断开。', true);
  } catch (error) {
    showMessage(error.message);
  } finally {
    setBusy(false);
  }
}

function openIpTest() {
  chrome.tabs.create({ url: 'https://ipinfo.io/ip' });
}

function readSettingsFromForm() {
  return {
    scheme: elements.scheme.value,
    host: elements.host.value,
    port: Number(elements.port.value),
    username: elements.username.value,
    password: elements.password.value,
    mode: document.querySelector('input[name="mode"]:checked').value,
    domains: PopupHelpers.parseDomains(elements.domains.value),
  };
}

function renderState(state) {
  currentState = state;
  fillForm(state.settings);

  const { settings, enabled } = state;
  elements.statusTitle.textContent = enabled ? '已连接' : '未连接';
  elements.statusText.textContent = enabled
    ? `${modeLabel(settings.mode)}正在使用 ${PopupHelpers.formatEndpoint(settings)}`
    : 'Chrome 使用系统代理';
  elements.statusBadge.textContent = enabled ? 'ON' : 'OFF';
  elements.statusBadge.classList.toggle('on', enabled);
  elements.toggleButton.textContent = enabled ? '断开代理' : '应用并连接';
  elements.toggleButton.classList.toggle('disconnect', enabled);
  syncPresetState(settings);
  syncEndpointPreview();
}

function fillForm(settings) {
  elements.scheme.value = settings.scheme;
  elements.host.value = settings.host;
  elements.port.value = String(settings.port);
  elements.username.value = settings.username || '';
  elements.password.value = settings.password || '';
  elements.domains.value = (settings.domains || []).join('\n');
  document.querySelector(`input[name="mode"][value="${settings.mode}"]`).checked = true;
}

function syncEndpointPreview() {
  const settings = readSettingsFromForm();
  elements.endpointText.textContent = PopupHelpers.formatEndpoint(settings);
  syncPresetState(settings);
}

function syncPresetState(settings) {
  for (const button of elements.presetList.querySelectorAll('.preset')) {
    const preset = PopupHelpers.PRESETS.find((item) => item.id === button.dataset.presetId);
    const active = preset
      && preset.settings.scheme === settings.scheme
      && preset.settings.host === settings.host
      && preset.settings.port === settings.port;
    button.classList.toggle('active', Boolean(active));
  }
}

function modeLabel(mode) {
  return mode === 'global' ? '全部代理' : '智能分流';
}

function ensureOk(response) {
  if (!response || response.ok !== true) {
    const message = response && response.errors
      ? response.errors.join(' ')
      : response && response.error
        ? response.error
        : '请求失败。';
    throw new Error(message);
  }
}

function showMessage(text, ok) {
  elements.message.textContent = text;
  elements.message.classList.toggle('ok', Boolean(ok));
}

function setBusy(isBusy) {
  elements.testButton.disabled = isBusy;
  elements.toggleButton.disabled = isBusy;
}

function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}
