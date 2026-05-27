# Local Proxy Switch

Local Proxy Switch 是一个自用的 Chrome 浏览器代理控制插件。它不提供代理节点，只负责把 Chrome 浏览器的代理切换到你配置的 HTTP、HTTPS 或 SOCKS5 代理。

适合这些场景：

- 本机已经运行 Clash Verge、Clash、V2RayN、sing-box 等代理客户端。
- 你有一个远程服务器代理地址，需要让 Chrome 使用它。
- 你只想让 Google Scholar、Google、测试 IP 等指定域名走代理，其他网站直连。

## 功能

- 一键连接或断开 Chrome 浏览器代理。
- 支持本地代理预设：
  - `Clash Verge 7897`
  - `Clash 7890`
  - `SOCKS5 1080`
- 支持手动高级配置：
  - 代理类型：`HTTP`、`HTTPS`、`SOCKS5`
  - 主机、端口
  - 可选用户名和密码
- 支持两种代理模式：
  - `智能分流`：只有域名列表里的站点走代理。
  - `全部代理`：Chrome 浏览器流量尽量全部走代理。
- 支持编辑智能分流域名列表。
- 支持代理认证。
- 支持测试出口 IP。

## 安装

1. 打开 Chrome 扩展页面：

```text
chrome://extensions/
```

2. 打开右上角的“开发者模式”。

3. 点击“加载已解压的扩展程序”。

4. 选择项目目录：

```text
local-proxy-switch 项目根目录
```

5. 工具栏出现插件图标后即可使用。

换到其他电脑时，选择你实际保存这个项目的根目录即可。

修改代码后，需要回到 `chrome://extensions/` 点击插件卡片上的“重新加载”。

## 推荐用法：连接本机 Clash Verge

你的 Clash Verge 当前服务地址如果是：

```text
127.0.0.1:7897
```

插件里选择：

```text
Clash Verge 7897
```

然后选择：

```text
智能分流
```

点击：

```text
应用并连接
```

连接后插件状态会显示 `ON`，Chrome 会按智能分流规则把匹配域名转给 Clash。

## 常见代理配置

Clash Verge 常见配置：

```text
类型：HTTP
主机：127.0.0.1
端口：7897
用户名：留空
密码：留空
```

Clash 常见配置：

```text
类型：HTTP
主机：127.0.0.1
端口：7890
用户名：留空
密码：留空
```

本地 SOCKS5 常见配置：

```text
类型：SOCKS5
主机：127.0.0.1
端口：1080
用户名：留空
密码：留空
```

远程 HTTP 代理示例：

```text
类型：HTTP
主机：你的服务器 IP 或域名
端口：3128
用户名：你的代理账号
密码：你的代理密码
```

## 智能分流和全部代理的区别

`智能分流` 只代理域名列表里的网站。其他网站直连。

默认域名列表：

```text
scholar.google.com
google.com
googleusercontent.com
gstatic.com
ipinfo.io
```

需要哪个网站走代理，就把它的主域名加入列表。例如：

```text
github.com
openai.com
```

`全部代理` 会让 Chrome 浏览器流量尽量全部走代理。这个模式更简单，但国内网站也会走代理，可能变慢。

## 测试是否生效

1. 点击插件里的“测试 IP”。

2. 浏览器会打开：

```text
https://ipinfo.io/ip
```

3. 如果显示的 IP 从你的本地出口变成代理节点出口，说明插件已经生效。

## 和 Clash 订阅的关系

这个插件不能直接使用 Clash 订阅链接。

正确链路是：

```text
Clash 订阅
-> 导入 Clash Verge / Clash / sing-box 等客户端
-> 客户端在本机开放 HTTP 或 SOCKS5 端口
-> 插件连接 127.0.0.1:7897 或其他本地端口
```

Chrome 扩展 API 只能设置浏览器连接 HTTP、HTTPS、SOCKS 代理，不能直接运行 `vmess`、`vless`、`trojan`、`ss`、`hysteria2` 等节点协议。

## 远程服务端

如果你有国外服务器，可以在服务器上搭建代理服务，再让插件连接它。

常见方式：

- Squid HTTP 代理
- Dante SOCKS5 代理
- sing-box / mihomo 暴露 HTTP 或 SOCKS5 入站
- SSH 动态端口转发

远程代理一定要设置认证，避免把无密码代理暴露到公网。

## 数据和隐私

插件配置只保存到 Chrome 扩展本地存储：

```text
chrome.storage.local
```

不会写入项目源码文件，也不会上传到任何服务器。

如果你在高级配置里填写远程代理账号和密码，它们会保存在本机 Chrome 的扩展存储中。个人自用通常够用，但这不是加密密码库。

## 断开代理

点击插件里的：

```text
断开代理
```

插件会把 Chrome 代理恢复为系统默认：

```text
system
```

## 项目说明

本项目是一个干净实现的自用代理控制插件，不依赖任何代理服务商、账号系统、私有 API、品牌资源或图标。

核心文件：

- `manifest.json`：Chrome 扩展配置。
- `src/background.js`：代理设置、连接状态、认证处理。
- `src/proxy-config.js`：代理配置和 PAC 脚本生成逻辑。
- `src/popup.js`：弹窗交互。
- `src/popup.css`：弹窗样式。
- `tests/`：核心逻辑测试。

## 开发验证

运行测试：

```bash
node --test tests/*.test.js
```

检查脚本语法：

```bash
node --check src/background.js
node --check src/popup.js
node --check src/proxy-config.js
node --check src/popup-helpers.js
node --check src/chrome-api.js
```

## 开源协议

本项目使用 MIT License，详见 [LICENSE](LICENSE)。
