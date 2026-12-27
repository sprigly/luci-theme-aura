<div align="center">

<img src="docs/logo.svg" alt="Aura Glass Theme Logo" width="112" />

# Aura Glass Theme

**面向 OpenWrt 25.12+ 的现代毛玻璃 LuCI 主题，亮暗通透、开箱即用、内置自检回滚在线更新**

一款专为 **OpenWrt 25.12+（`ucode` LuCI）** 打造的 macOS / iOS 风格毛玻璃主题——零外部 CDN 依赖、全套资源仅约 **16 KB gzip**、原汁原味覆盖 148 个 LuCI 原生组件，并内置 GitHub Releases 在线检查更新、SHA256 校验与失败自动回滚。

[![OpenWrt 25.12+](https://img.shields.io/badge/OpenWrt-25.12%2B-00B5E2?logo=openwrt&logoColor=white)](https://github.com/sprigly/luci-theme-aura/releases)
[![LuCI ucode](https://img.shields.io/badge/LuCI-ucode%20Native-5856D6)](#二核心优势为什么选择-aura)
[![CI](https://img.shields.io/github/actions/workflow/status/sprigly/luci-theme-aura/ci.yml?branch=main&label=CI)](https://github.com/sprigly/luci-theme-aura/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-16A34A)](LICENSE)
[![GitHub Release](https://img.shields.io/github/v/release/sprigly/luci-theme-aura?color=6366F1)](https://github.com/sprigly/luci-theme-aura/releases)

**中文** | [English](README.en.md) | 🤖 [**让 AI 帮你部署（AI 自动部署指南）**](docs/AI-DEPLOY.md)

<br />

<img src="docs/images/pc-light.png" alt="Aura Glass Theme PC 端浅色极光磨砂效果" width="860" />

</div>

> [!TIP]
> **想让 AI 帮你自动部署到路由器？**  
> 直接把 **[AI 自动部署指南（`docs/AI-DEPLOY.md`）](docs/AI-DEPLOY.md)** 链接发给 Claude Code、Codex、Cursor、Antigravity、OpenClaw 等具备终端/SSH 能力的 AI 助手即可。文档内置**防锁死红线、只读环境体检、SHA256 校验、模板自检与一键切回原主题方案**，AI 照着一步步安全完成交付。

---

## 目录

- [界面预览](#界面预览)
- [一、我们解决什么痛点？](#一我们解决什么痛点)
- [二、核心优势：为什么选择 Aura？](#二核心优势为什么选择-aura)
- [三、快速安装与在线更新](#三快速安装与在线更新)
- [四、全功能导览](#四全功能导览)
  - [4.1 日间极光磨砂 & 夜间暮光磨砂双主题](#41-日间极光磨砂--夜间暮光磨砂双主题)
  - [4.2 悬浮毛玻璃侧边栏与移动端抽屉适配](#42-悬浮毛玻璃侧边栏与移动端抽屉适配)
  - [4.3 独立极光登录页与 OpenWrt 25.12 认证兼容](#43-独立极光登录页与-openwrt-2512-认证兼容)
  - [4.4 GitHub 版本检测、SHA256 校验与自检回滚更新](#44-github-版本检测sha256-校验与自检回滚更新)
- [五、架构、路由器目录分层与安全设计](#五架构路由器目录分层与安全设计)
- [六、常用命令、自定义壁纸与卸载速查表](#六常用命令自定义壁纸与卸载速查表)
- [七、常见问题（FAQ）与已知局限](#七常见问题faq与已知局限)
- [八、项目目录、关联项目与开源协议](#八项目目录关联项目与开源协议)

---

## 界面预览

> 以下全部为基于实机部署的 `cascade.css`、`logo.svg` 与 `sysauth.ut` 渲染的真实桌面与移动端界面：

<table>
  <tr>
    <td align="center">
      <img src="docs/images/pc-light.png" alt="PC 端浅色极光磨砂" width="840" /><br />
      <sub><b>PC 端 · 浅色极光磨砂（日间模式）——悬浮侧边栏、实时状态顶栏与磨砂卡片</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/images/pc-dark.png" alt="PC 端深色暮光磨砂" width="840" /><br />
      <sub><b>PC 端 · 深色暮光磨砂（夜间模式）——高对比通透层次，同步适配第三方 LuCI 插件深色变量</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/images/pc-login-both.png" alt="独立极光登录页亮暗对比" width="840" /><br />
      <sub><b>独立极光登录页（亮暗双色对比）——支持密码显隐、右上角切换主题与 25.12 auth_plugin</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/images/mobile-3-screens.png" alt="移动端 3 屏实机适配效果" width="840" /><br />
      <sub><b>移动端（390×844）——单列自适应卡片、全宽进度条、滑出式磨砂抽屉导航与深色登录页</b></sub>
    </td>
  </tr>
</table>

---

## 一、我们解决什么痛点？

在 OpenWrt 25.12 新架构上折腾路由器后台主题时，常见这 **5 个痛点**：

| 常见痛点 | 传统主题为什么容易翻车 | Aura 的解法 |
| :--- | :--- | :--- |
| **1. 老主题停留在 Lua，升到 OpenWrt 25.12 直接报错** | 许多热门主题仍依赖旧版 Lua 模板或过时的 CBI 选择器，升级 25.12 后白屏、下拉框错位或登录插件失效。 | **纯原生 `ucode` 模板**（`header.ut` / `footer.ut` / `sysauth.ut`），完整覆盖 148 个 OpenWrt 25.12 LuCI 组件类与 `auth_plugin` / `auth_fields`。 |
| **2. 断网时路由器后台卡死半天打不开** | 依赖外部 Google Fonts、FontAwesome CDN 或在线壁纸接口，宽带一断路由器后台也跟着转圈。 | **零外部 CDN 依赖**：纯系统字体栈 + 内联 SVG + 纯 CSS 极光背景，全套样式 gzip 仅约 **16 KB**，局域网离线毫秒级首屏。 |
| **3. 手机端看路由后台表格挤成一团** | 桌面宽表在手机上横向溢出、侧边栏遮挡内容或抽屉层级错乱。 | 针对 `<= 960px` / `<= 680px` 深度适配：顶栏自动精简、侧栏切换为**独立层级的滑出磨砂抽屉**，数据表格自动转为带字段标签的移动卡片。 |
| **4. 装完第三方插件深色模式文字发黑看不清** | 只改自家样式表，未同步设置 OpenWrt 标准 `[data-darkmode="true"]` 与核心 CSS 变量。 | 切换深浅模式时同步维护 `data-darkmode` 与全套 OpenWrt 标准 `--background-color-*` / `--text-color-*` 变量，第三方插件与实时 SVG 图表自然融入。 |
| **5. 后续更新麻烦，怕换坏模板把后台搞挂** | 每次更新要手动下载、解压、覆盖，一旦模板写错就打不开 LuCI 网页。 | 内置 **`aura-updater` 自检回滚更新器**：支持 LuCI 网页一键更新、SHA256 校验、换版自动执行 **4 项 `ucode` 编译 + HTTP 自检**，失败自动退回上一版，且随时可点「退回上一版」。 |

---

## 二、核心优势：为什么选择 Aura？

1. **专为 OpenWrt 25.12+ 打造的轻量极速工程**
   - 作者在 **小米 AX3000T（OpenWrt 25.12.6，256 MB RAM / 60 MB `/overlay`）** 上日常自用打磨；全套模板、样式、图标与在线更新后端总计仅占闪存约 **80 KB**，常驻内存增量 **0 MB**。
   - 首屏 `<head>` 内联极小脚本在绘制前即完成深浅模式判定，彻底消除暗色模式下刷新的「白屏闪一下」。
2. **亮暗双色毛玻璃，细节克制耐看**
   - 日间采用柔和极光渐变底 + 半透明磨砂白卡片 + 顶部高光描边；夜间采用深邃暮光蓝紫渐变底 + 低眩光暗色磨砂卡片，白天通透、深夜护眼。
   - 完整保留并美化 OpenWrt 原生全部交互控件（`.cbi-dropdown` 多选下拉、`.cbi-dynlist` 动态列表、`.cbi-progressbar` 渐变进度条、`.ifacebox` / `.zonebadge` 防火墙区域卡片、`#modal_overlay` 磨砂弹窗与 UCI 变更对比窗）。
3. **像 TinyLane 一样稳健的在线自更新闭环**
   - 接入 GitHub Releases **`ETag` 条件缓存**，反复检查更新不浪费 API 配额；支持 `alpha.N < beta.N < rc.N < 正式版` 标准 SemVer 与「接收测试版推送」通道严格隔离。
   - 更新前核查 `/overlay` 闪存余量并自动打包保留上一版（优先放 `/etc/aura/prev/`，闪存紧张自动退至 `/tmp/aura-prev/`）；更新后自动跑 **3 个模板编译校验 + 本地静态资源 HTTP 校验**，异常立刻自动回滚；全程绝不覆盖用户自定义壁纸。

---

## 三、快速安装与在线更新

- **系统要求**：OpenWrt 25.12+（基于 `ucode` 模板的 LuCI，支持 `uclient-fetch` 或 `curl`）
- **🤖 AI 代劳部署**：把 **[`docs/AI-DEPLOY.md`](docs/AI-DEPLOY.md)** 发给你的 AI 助手即可全自动体检、安装并验收。

### 方式一：SSH 一键在线安装（推荐）

在路由器 SSH 终端执行：

```sh
# 安装最新版并直接启用为默认主题
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --activate
```

如果只想先安装到主题列表、稍后自己在 LuCI 里切换：

```sh
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh
```

如宽带直连 GitHub 较慢，可附加加速前缀（例如 `https://gh-proxy.com/`）：

```sh
uclient-fetch -qO- https://gh-proxy.com/https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --proxy https://gh-proxy.com/ --activate
```

### 方式二：LuCI 后台网页端一键在线更新

安装完成后，打开路由器后台进入：

> **系统 → Aura Theme**

- 点击 **「检查更新」**：查看 GitHub Releases 最新版本与中文更新日志（支持 `ETag` 缓存）。
- 点击 **「立即在线更新」**：自动下载 Release 压缩包 → 核对 `SHA256SUMS` → 备份上一版 → 安装并执行 4 项自检 → 自动刷新生效。
- 随时可点 **「退回上一版」** 一键恢复更新前版本，也可在下方配置 GitHub 加速前缀或开启测试版通道。

---

## 四、全功能导览

### 4.1 日间极光磨砂 & 夜间暮光磨砂双主题
- 支持 **「跟随系统 / 浅色磨砂 / 深色磨砂」** 三态循环切换，偏好持久化保存在浏览器 `localStorage['aura-theme']`。
- 切换时同步更新 `<meta name="theme-color">`（移动端浏览器顶栏无缝融色）及 `:root[data-darkmode]`（第三方 LuCI 插件与实时流量 SVG 图表自动切换配色）。

### 4.2 悬浮毛玻璃侧边栏与移动端抽屉适配
- 桌面端采用左侧固定悬浮毛玻璃侧边栏 + 顶部悬浮状态栏（集成面包屑导航、LuCI 实时刷新状态、未保存更改提示、主题切换与退出按钮）。
- 移动端（`<= 960px`）自动隐藏侧栏并在左上角展示菜单键，点击后以磨砂遮罩 + 滑出抽屉展示导航，支持点击遮罩或按 `Esc` 收起；窄屏（`<= 680px`）自动将表单标签转为上下排布、数据表转为字段卡片布局。

### 4.3 独立极光登录页与 OpenWrt 25.12 认证兼容
- 独立磨砂卡片登录页，自带密码显隐切换与右上角深浅主题切换，自动展示路由器主机名、硬件型号与 OpenWrt 版本。
- 完整支持 OpenWrt 25.12 `dispatcher.uc` 的 `auth_plugin`、`auth_message`、`auth_fields`、`auth_html` 与 `auth_assets`，兼容多因素与扩展认证插件。

### 4.4 GitHub 版本检测、SHA256 校验与自检回滚更新
- 更新流程严格遵循 **「空间预检 → SHA256 校验 → 保留上一版备份 → 原子写入 → 4 项自检（失败自动回滚）」**。
- 更新时通过版本号自动刷新 `cascade.css?v=<version>` 查询参数，无需手动强刷浏览器缓存。

---

## 五、架构、路由器目录分层与安全设计

### 在线更新与自检回滚流程

```mermaid
flowchart LR
    UI["LuCI 系统 → Aura Theme"] -->|"fs.exec (rpcd ACL 最小授权)"| UPD["/usr/libexec/aura-updater (ucode)"]
    UPD -->|"ETag 条件请求"| GH["GitHub Releases (tar.gz + SHA256SUMS)"]
    GH --> VERIFY["SHA256 校验 + /overlay 空间体检"]
    VERIFY --> BAK["备份上一版 → /etc/aura/prev/ (或 /tmp/aura-prev/)"]
    BAK --> INST["写入新版文件 (保留自定义 bg.* 壁纸)"]
    INST --> CHECK["4 项自检: 3×ucode模板编译 + 本地HTTP静态资源"]
    CHECK -->|"全部通过"| DONE["清理 LuCI 缓存 · 自动刷新生效"]
    CHECK -->|"任一项失败"| RB["自动还原上一版备份 · 零故障回滚"]
```

### 路由器文件分布

```text
/usr/share/ucode/luci/template/themes/aura/   # ucode 模板（header.ut / footer.ut / sysauth.ut / version）
/www/luci-static/aura/                        # 样式与资源（cascade.css / logo.svg / 可选自定义 bg.*）
/www/luci-static/resources/menu-aura.js       # 侧边栏、面包屑、选项卡与抽屉导航控制器
/www/luci-static/resources/view/system/aura.js # LuCI「系统 → Aura Theme」管理与在线更新视图
/usr/libexec/aura-updater                     # ucode 在线更新后端（检查 / 升级 / 自检 / 回退）
/usr/share/luci/menu.d/luci-theme-aura.json   # LuCI 菜单注册
/usr/share/rpcd/acl.d/luci-theme-aura.json    # rpcd 最小权限 ACL（仅放行 aura-updater 与 aura/luci UCI）
/etc/config/aura                              # 更新源仓库、加速前缀、测试通道与跳过版本配置
/etc/aura/prev/                               # 上一版本压缩备份（供自动回滚或手动「退回上一版」使用）
```

---

## 六、常用命令、自定义壁纸与卸载速查表

### 常用 CLI 命令（在路由器上执行）

| 命令 | 功能 |
| :--- | :--- |
| `/usr/libexec/aura-updater status` | 查看当前版本、启用状态、闪存余量、壁纸与上一版备份 |
| `/usr/libexec/aura-updater check` | 检查 GitHub Releases 最新版本（含 `ETag` 缓存） |
| `/usr/libexec/aura-updater update` | 在线升级到最新版（SHA256 校验 + 自动自检） |
| `/usr/libexec/aura-updater update --force` | 强制重新安装当前最新版 |
| `/usr/libexec/aura-updater revert` | 手动一键退回上一版本 |
| `/usr/libexec/aura-updater activate` | 将 Aura 设为当前默认主题 |

### 自定义背景壁纸

将你喜欢的壁纸上传到路由器任意以下路径之一，刷新页面自动生效（在线更新与回退均会自动保留）：

- `/www/luci-static/aura/bg.webp`（推荐，体积小加载快）
- `/www/luci-static/aura/bg.jpg` / `bg.jpeg` / `bg.png`

删除该文件即可恢复内置极光渐变背景。

### 彻底卸载

```sh
# 1. 先切回系统自带 Bootstrap（或你已安装的其他主题如 /luci-static/argon）
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci delete luci.themes.Aura 2>/dev/null || true
uci commit luci

# 2. 清理 Aura 全部文件
rm -rf /usr/share/ucode/luci/template/themes/aura \
       /www/luci-static/aura \
       /www/luci-static/resources/menu-aura.js \
       /www/luci-static/resources/view/system/aura.js \
       /usr/libexec/aura-updater \
       /usr/share/luci/menu.d/luci-theme-aura.json \
       /usr/share/rpcd/acl.d/luci-theme-aura.json \
       /etc/config/aura \
       /etc/aura \
       /tmp/aura-update* /tmp/aura-prev \
       /tmp/luci-indexcache* /tmp/luci-modulecache

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd reload >/dev/null 2>&1 || true
```

---

## 七、常见问题（FAQ）与已知局限

**Q：支持 OpenWrt 23.05 / 21.02 等旧版 Lua LuCI 吗？**  
A：不支持。Aura 是基于 OpenWrt 25.12+ 纯 `ucode` 模板体系原生编写的，不依赖已废弃的 Lua 兼容层。

**Q：安装 Aura 会影响我原来的 Argon / Glass / Bootstrap 主题吗？**  
A：完全不会。Aura 使用独立目录与 UCI 键名 `luci.themes.Aura`，随时可以在「系统 → 系统 → 语言和界面」里自由切换，互不干扰。

**Q：为什么我在「系统」菜单里暂时没看到「Aura Theme」？**  
A：LuCI 菜单缓存与 `rpcd` ACL 需要刷新。重新登录一次 LuCI（或执行 `rm -rf /tmp/luci-indexcache* && /etc/init.d/rpcd reload`）即可出现。

**Q：国内宽带点击「检查更新」或「立即在线更新」很慢怎么办？**  
A：在「系统 → Aura Theme → 更新通道与加速设置」里填入可用的 GitHub 加速前缀（例如 `https://gh-proxy.com/`）并保存，更新器会自动优先走加速前缀，失败时自动回退直连。

---

## 八、项目目录、关联项目与开源协议

```text
luci-theme-aura/
├── .github/workflows/          # ci.yml（校验 + 确定性构件）与 release.yml（自动发行 + CHANGELOG 同步）
├── docs/                       # logo.svg、PC/移动端实机截图、AI-DEPLOY.md、RELEASING.md
├── htdocs/luci-static/         # aura/{cascade.css,logo.svg}、menu-aura.js、view/system/aura.js
├── root/                       # UCI 默认配置、menu.d、rpcd acl.d 与 aura-updater 更新后端
├── ucode/template/themes/aura/ # header.ut / footer.ut / sysauth.ut / version
├── CHANGELOG.md                # 结构化版本更新记录
├── Makefile                    # OpenWrt LuCI 标准包构建定义
├── VERSION                     # 单一版本号真源
├── install.sh                  # OpenWrt 25.12+ 一键在线安装脚本
└── deploy.sh                   # 本地开发直推/中转部署脚本（隐私配置走 .deploy.env）
```

### 关联项目

- **[TinyLane](https://github.com/sprigly/TinyLane)** —— 同样面向 128–256 MB 小内存 OpenWrt 25.12 路由器的单二进制透明代理与家庭路由管理工具，与 Aura 搭配在小米 AX3000T 上日常联用。

### 开源协议

基于 **[Apache License 2.0](LICENSE)** 开源，与 OpenWrt / LuCI 上游保持一致。
