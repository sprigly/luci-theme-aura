<div align="center">

<img src="docs/logo.svg" alt="Aura Glass Theme Logo" width="112" />

# Aura Glass Theme

**A modern macOS / iOS-inspired frosted-glass LuCI theme for OpenWrt 25.12+ with built-in self-checking online updates**

Crafted natively for **OpenWrt 25.12+ (`ucode` LuCI)** — zero external CDN dependencies, ~16 KB gzipped CSS, full coverage of 148 native LuCI widgets, adaptive light/dark glassmorphism, mobile drawer navigation, and one-click GitHub Releases updates with SHA256 verification and automatic rollback.

[![OpenWrt 25.12+](https://img.shields.io/badge/OpenWrt-25.12%2B-00B5E2?logo=openwrt&logoColor=white)](https://github.com/sprigly/luci-theme-aura/releases)
[![LuCI ucode](https://img.shields.io/badge/LuCI-ucode%20Native-5856D6)](#key-features)
[![CI](https://img.shields.io/github/actions/workflow/status/sprigly/luci-theme-aura/ci.yml?branch=main&label=CI)](https://github.com/sprigly/luci-theme-aura/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-16A34A)](LICENSE)
[![GitHub Release](https://img.shields.io/github/v/release/sprigly/luci-theme-aura?color=6366F1)](https://github.com/sprigly/luci-theme-aura/releases)

[中文](README.md) | **English** | 🤖 [**AI Auto-Deploy Guide**](docs/AI-DEPLOY.md)

<br />

<img src="docs/images/pc-light.png" alt="Aura Glass Theme Desktop Light Mode" width="860" />

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="docs/images/pc-light.png" alt="Desktop Light Glass" width="840" /><br />
      <sub><b>Desktop Light Aurora Glass — Floating sidebar, translucent status bar, frosted cards</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/images/pc-dark.png" alt="Desktop Dark Glass" width="840" /><br />
      <sub><b>Desktop Dark Twilight Glass — High contrast with standard OpenWrt darkmode variable sync</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/images/pc-login-both.png" alt="Login Light and Dark" width="840" /><br />
      <sub><b>Dedicated Aurora Login Page (Light & Dark) — Password visibility toggle & OpenWrt 25.12 auth_plugin support</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/images/mobile-3-screens.png" alt="Mobile Responsive" width="840" /><br />
      <sub><b>Mobile Responsive (390×844) — Single-column cards, slide-out glass drawer & dark login</b></sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Native OpenWrt 25.12+ `ucode` Templates**: Clean `header.ut`, `footer.ut`, and `sysauth.ut` with full OpenWrt 25.12 `auth_plugin` / `auth_fields` compatibility and zero legacy Lua overhead.
- **Adaptive Light & Dark Glassmorphism**: Follows OS `prefers-color-scheme` by default with a 3-state switcher (`Auto / Light / Dark`) persisted in `localStorage`. Automatically syncs `data-darkmode` and OpenWrt CSS variables so third-party LuCI apps and live SVG graphs adapt seamlessly.
- **Zero External CDN Dependencies**: System UI typography, inline SVGs, and pure CSS aurora gradients load instantaneously even when WAN is offline (~80 KB total on flash, 0 MB persistent RAM overhead).
- **Safe Built-in Online Updates (`System → Aura Theme`)**:
  - GitHub Releases version check with `ETag` conditional caching and strict SemVer channel isolation (`alpha < beta < rc < stable`).
  - Pre-update `/overlay` flash check + strict `SHA256SUMS` verification + automatic previous-version backup (`/etc/aura/prev/` or `/tmp/aura-prev/`).
  - Post-update **4-point self-check** (`ucode -T -c` template compile check on all 3 templates + local HTTP asset check) with **automatic rollback** on failure and a one-click **Revert** button.
  - Preserves custom wallpapers (`/www/luci-static/aura/bg.{webp,jpg,png}`) across upgrades and rollbacks.

---

## Quick Install

Run on your OpenWrt 25.12+ router via SSH:

```sh
# Install latest release and activate Aura immediately
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --activate
```

Install without switching the active theme yet:

```sh
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh
```

After installation, open **System → Aura Theme** in LuCI to check for future GitHub Releases, configure an optional download proxy prefix, or revert to the previous version.

---

## Custom Wallpaper

Place an image at `/www/luci-static/aura/bg.webp` (`.jpg`, `.jpeg`, and `.png` are also supported) and refresh LuCI. Delete the file to restore the built-in CSS aurora mesh backdrop.

---

## Related Project

- **[TinyLane](https://github.com/sprigly/TinyLane)** — Single-binary, minimal-RAM transparent proxy & router manager built for 128–256 MB OpenWrt 25.12 routers.

## License

Licensed under the [Apache License 2.0](LICENSE).
