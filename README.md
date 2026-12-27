# Aura Glass Theme for OpenWrt (`luci-theme-aura`)

A modern macOS / iOS-inspired frosted-glass LuCI theme crafted for **OpenWrt 25.12+** (`ucode` LuCI), featuring adaptive light & dark modes, a floating frosted sidebar, dedicated aurora login page, mobile drawer navigation, and built-in GitHub Releases online updates.

面向 **OpenWrt 25.12+（ucode LuCI）** 打造的现代毛玻璃风格主题，支持日/夜双色磨砂切换、悬浮侧边栏、独立极光登录页、移动端抽屉适配，以及 **LuCI 后台一键在线更新**。

---

## Preview · 实机效果预览

### Desktop — Light & Dark Glass（PC 端亮暗双色）
![PC Light Mode](docs/images/pc-light.png)
![PC Dark Mode](docs/images/pc-dark.png)

### Dedicated Login Page（独立极光登录页）
![Login Light and Dark](docs/images/pc-login-both.png)

### Mobile Responsive（移动端适配：主页 / 抽屉菜单 / 登录页）
![Mobile Showcase](docs/images/mobile-3-screens.png)

---

## Features · 核心特性

- **Adaptive Light & Dark Glassmorphism**：默认跟随系统深浅色（`prefers-color-scheme`），顶栏与登录页均支持在「跟随系统 / 浅色磨砂 / 深色磨砂」之间一键切换，持久化保存并同步设置 `data-darkmode` 兼容第三方 LuCI 插件。
- **Floating Glass Layout**：PC 端悬浮毛玻璃侧边栏 + 悬浮状态顶栏；手机端（`<= 960px`）自动折叠为滑出式磨砂抽屉，表格自动适配移动端卡片展示。
- **Zero External CDN Dependencies**：纯系统字体栈 + 内联 SVG + 纯 CSS 极光渐变，局域网离线环境也能秒开，全套体积轻量。
- **Built-in Online Updates（内置在线更新）**：
  - 在 LuCI 后台进入 **系统 → Aura Theme** 即可一键检查 GitHub Releases 新版本并在线更新。
  - 自动进行 **SHA256 校验**、安装失败**自动回滚**、更新过程中**自动保留自定义壁纸**。
  - 支持配置可选的 GitHub 加速前缀（如反代镜像），直连与代理自动回退。
- **Custom Wallpaper Support（自定义壁纸）**：上传任意图片到路由器 `/www/luci-static/aura/bg.webp`（同样支持 `.jpg` / `.jpeg` / `.png`），刷新页面即刻生效。

---

## Quick Install & Online Update · 一键安装与在线更新

### 方式一：SSH 一键安装 / 更新（推荐）

在 OpenWrt 25.12+ 路由器终端执行：

```sh
# 安装最新版并直接启用为默认主题
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --activate
```

如果只安装/更新而不切换当前主题：

```sh
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh
```

如需使用加速代理下载：

```sh
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --proxy https://gh-proxy.com/ --activate
```

### 方式二：LuCI 网页端一键在线更新

安装后，在路由器管理后台打开：

> **系统 → Aura Theme**

点击 **「检查更新」** 即可查看 GitHub 最新 Release 版本与更新日志，有新版本时点击 **「立即在线更新」** 即可完成下载、SHA256 校验、热替换与刷新。

---

## Release Automation · 发版流程（GitHub Actions）

本仓库内置 `.github/workflows/release.yml`：

1. 修改 `VERSION`（及 `Makefile` 中的 `PKG_VERSION`）并提交到 `main`
2. 推送版本标签，例如：
   ```bash
   git tag v1.0.1
   git push origin v1.0.1
   ```
3. GitHub Actions 将自动校验 JS/JSON/Shell 语法，打包 `luci-theme-aura-v1.0.1.tar.gz` 与 `SHA256SUMS`，并自动发布到 GitHub Releases。
4. 路由器后台即可直接检测到 `v1.0.1` 并一键在线升级。

---

## Compatibility · 兼容要求

- **OpenWrt 25.12+**（采用 `ucode` 模板引擎的 LuCI）
- 已在 **Xiaomi Mi Router AX3000T（OpenWrt 25.12.6, mediatek/filogic）** 实机验证通过

## License

Licensed under the [Apache License 2.0](LICENSE).
