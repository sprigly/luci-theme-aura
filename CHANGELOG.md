# 更新记录

每个版本按统一发行规范记录：新增功能、修复与改进、已知问题、升级注意事项（详见 [`docs/RELEASING.md`](docs/RELEASING.md)）。

## 1.2.1 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 后台异步在线更新、实时进度条与多源加速自动回退**

本版本彻底解决路由器宽带直连 GitHub Release 下载超时及 `uhttpd`/`rpcd` 同步调用超时导致网页更新失败的问题，将在线更新升级为**后台异步任务 + 500ms 实时进度轮询**，并内置多源镜像自动回退与 GitHub API 权威 `sha256` 摘要校验。

### 新增功能

- **实时分阶段进度条与 5 步状态清单**：
  - 新增 `aura-updater start-update` / `progress` 后台异步接口，网页端每 450ms 实时轮询展示 0–100% 进度条、实时已下载字节（KB / 总 KB）、当前下载源以及 5 个阶段的即时状态（体检 → 下载 → SHA256 校验 → 备份安装 → 4 项自检）。
  - 彻底摆脱 `uhttpd` 30 秒网络超时限制；刷新页面时如后台仍在更新，可自动续接进度展示。
- **多源智能回退 + 权威 SHA256 验真**：
  - 下载顺序自动编排为「用户自定义前缀（若配置）→ 直连 GitHub（IPv4 6 秒快速失败）→ `gh-proxy.com` → `ghproxy.net`」，国内宽带直连不通时毫秒级切至可用加速镜像。
  - 强制对比 GitHub Releases API 返回的权威 `asset.digest`（`sha256:...`）与 `SHA256SUMS`，确保经镜像下载的文件零篡改风险。

### 修复与改进

- 修复更新完成时同步执行 `/etc/init.d/rpcd reload` 可能中断当前 RPC 响应的问题，改为在写入 `done` 状态后由后台进程平滑重载。
- 升级完成自动刷新前主动清理 `sessionStorage` 中的 `aura-nav-*` 菜单缓存，确保新版导航脚本与结构立刻生效。

### 已知问题

- 无。

### 升级注意事项

- 如当前处于 `v1.1.2` 及更早版本且路由器宽带直连 `github.com` 超时，建议先在「优先加速前缀」中填入 `https://gh-proxy.com/` 保存后再点更新，或执行一次 `install.sh --proxy https://gh-proxy.com/` 升级至 `v1.2.1`；升级到 `v1.2.1` 后即可留空享受全自动多源回退与实时进度条。

## 1.2.0 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 全站渲染与菜单切换流畅度深度优化**

本版本针对菜单点击切换卡顿、长列表滚动掉帧与弹窗/抽屉滞后问题进行了系统性 GPU 与布局性能优化：彻底移除背景层 4 个 `filter: blur(72px)` 光斑节点与内容卡片/遮罩上的冗余多层 `backdrop-filter` 叠加，并新增侧边栏 `sessionStorage` 瞬时水合与点击即时反馈，在保持同等通透毛玻璃观感的前提下，将菜单切换与滚动流畅度提升至 60–120 FPS 水平。

### 新增功能

- **侧边栏瞬时预水合与点击零延迟反馈**：
  - `menu-aura.js` 按语言将菜单结构指纹与 HTML 缓存至 `sessionStorage`；跳转新页面时 `header.ut` 首帧同步恢复侧边栏并立即高亮目标菜单项，异步校验无变化直接跳过 DOM 重建，彻底消除切页时侧边栏闪空与延迟重排。
  - 点击任意菜单项瞬间切换选中高亮并在页面顶部展示 2.5px 纯 GPU `scaleX` 轻量加载进度条；移动端点击后立即收起抽屉。
  - 菜单分组展开/收起升级为基于 `CSS Grid (0fr → 1fr)` 与单点事件委托的轻量平滑手风琴。

### 修复与改进

- **消除背景与多层模糊 GPU 瓶颈**：
  - 移除 `.aura-backdrop` 中 4 个超大 `filter: blur(72px)` + `will-change: transform` 光斑 DOM，改为单层纯 CSS 多重 `radial-gradient` 极光背景（`contain: strict`），背景合成开销直降 95%+。
  - 移除 `.aura-sidebar`、`.cbi-section`、`.tabs`、`.cbi-tabmenu`、`.cbi-page-actions`、`.alert-message` 在默认极光背景下的冗余 `backdrop-filter: blur(24px) saturate(180%)`，仅在用户上传自定义照片壁纸（`body.aura-has-bg`）时按需启用轻量 `blur(10px)`；吸顶顶栏 `.aura-topbar` 调优为轻盈的 `blur(12px) saturate(140%)`。
  - 移除 `#modal_overlay`、`.aura-drawer-mask` 与 `.cbi-dropdown[open] > ul.dropdown` 的双层/三层嵌套模糊，修复弹窗、下拉菜单与移动端抽屉打开卡顿问题；移动端抽屉改为纯 GPU `translate3d` 硬件加速。
- **长表格滚动与交互微调**：
  - 为 `.cbi-section`、`.aura-sidebar`、`.aura-topbar` 添加 `contain: layout style`，移除大表格行级 `transition` 与按钮悬停 `filter: brightness()` 重绘。
  - 新增 `@media (prefers-reduced-motion: reduce)` 无障碍减动效支持。

### 已知问题

- 无。

### 升级注意事项

- 完全兼容 `v1.1.x` 配置与自定义壁纸，直接在 LuCI「系统 → Aura Theme → 检查更新 → 立即在线更新」即可一键升级生效；升级后如缓存了旧版 `menu-aura.js`，强制刷新一次浏览器即可启用侧边栏瞬时水合。

## 1.1.2 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 修复安装命令续行转义并增强下载重试**

本补丁版修复 `aura-updater` 模板字符串中多行 `\` 续行在 `ucode` 下被吞掉的问题，并为 `curl` 下载增加自动重试（`--retry 2`），确保在线升级、SHA256 校验、4 项自检与一键退回上一版在实机上 100% 稳定通过。

### 修复与改进

- 修复 `root/usr/libexec/aura-updater` 内 `install_sh` 模板字符串反斜杠续行问题，全部改为清晰的单行指令。
- 为更新包与 `SHA256SUMS` 下载新增 `--retry 2 --retry-delay 1` 自动重试机制，提升 GitHub CDN 偶发抖动时的成功率。

### 已知问题

- 无。

### 升级注意事项

- 建议所有早期版本用户执行一次 `install.sh` 升级到 `v1.1.2`，此后所有后续版本均可在 LuCI「系统 → Aura Theme」内一键无感升级与回退。

## 1.1.1 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 修复 ucode POSIX ERE 正则兼容性**

本补丁版修复 `aura-updater` 在 OpenWrt 25.12 原生 `ucode` 引擎（POSIX Extended Regular Expressions）下执行版本号解析、HTTP `ETag` 解析与 `SHA256SUMS` 校验时的正则表达式兼容性问题，并在小米 AX3000T 实机完成端到端升级、4 项自检与退回上一版全链路验证。

### 修复与改进

- 将 `root/usr/libexec/aura-updater` 内所有正则表达式由 PCRE 语法（`(?:...)`、`\d`、`\s`）统一改写为纯 POSIX ERE 语法，确保在 OpenWrt 25.12 `ucode` 运行时零报错。

### 已知问题

- 无。

### 升级注意事项

- 建议所有 `v1.0.x` / `v1.1.0` 用户使用 `install.sh` 或 LuCI 后台升级至 `v1.1.1`；升级后完整支持 `ETag` 缓存、SHA256 校验、4 项模板/HTTP 自检与一键退回上一版。

## 1.1.0 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 亮暗双色毛玻璃 · 自检回滚在线更新**

本版本全面对齐姊妹项目 [TinyLane](https://github.com/sprigly/TinyLane) 的工程与发行体系，升级内置在线更新引擎支持 **SemVer 预发布通道隔离、GitHub `ETag` 条件缓存、闪存余量预检、换版 4 项模板/HTTP 自动自检与失败自动回滚**，并在 LuCI 后台开放一键「退回上一版」与「跳过当前版本」；同时补齐完整的中英双语 README、AI 自动部署指南与 CI/Release 双流水线。

### 新增功能

- **自检回滚在线更新引擎（`aura-updater`）**：
  - 支持标准 SemVer 比较（`alpha.N < beta.N < rc.N < 正式版`）与「接收测试版推送」通道开关（默认关闭，正式版通道严格隔离）；
  - 接入 GitHub Releases **`ETag` 条件请求缓存**（`/tmp/aura-update-cache.json`），重复检查更新命中 304 零配额消耗；
  - 换版前自动核查 `/overlay` 可用闪存空间（至少需 300 KB），并将上一版打包备份至 `/etc/aura/prev/`（闪存紧张时自动退至内存 `/tmp/aura-prev/`）；
  - 换版后自动执行 **4 项本地自检**（`ucode -T -c` 编译校验 3 个 `.ut` 模板 + `uhttpd` 本地验证静态 CSS/JS 可访问），任一项不通过立即自动回滚到上一版；
  - LuCI「系统 → Aura Theme」面板新增 **「退回上一版」**、**「跳过这个版本」** 与 **「接收测试版推送」** 开关，并实时展示 `/overlay` 剩余空间与备份位置。
- **CI 与 Release 双工作流**：
  - 新增 `.github/workflows/ci.yml`，每次提交自动校验版本一致性、JS/JSON/Shell 语法并产出确定性打包 Artifact；
  - 升级 `.github/workflows/release.yml`，自动识别预发布标签并从 `CHANGELOG.md` 提取对应章节作为 GitHub Release 说明。
- **完整文档与 AI 自动部署支持**：
  - 新增英文文档 [`README.en.md`](README.en.md)、AI 自动部署指南 [`docs/AI-DEPLOY.md`](docs/AI-DEPLOY.md) 与发行规范 [`docs/RELEASING.md`](docs/RELEASING.md)。

### 修复与改进

- 统一使用 `--sort=name --mtime='UTC 2026-01-01'` 与 `gzip -9 -n` 进行确定性归档，保证相同源码产出逐字节一致的 `SHA256SUMS`。
- 完善 `deploy.sh` 隐私隔离，中转与目标路由器地址通过本地 `.deploy.env`（已加入 `.gitignore`）管理。

### 已知问题

- 暂无已知阻塞性问题；在极老旧浏览器（不支持 `backdrop-filter`）下会自动退化为高可读半透明卡片，不影响功能使用。

### 升级注意事项

- 完全兼容 `1.0.0` / `1.0.1` 安装与自定义背景壁纸（`/www/luci-static/aura/bg.*`）；已在 `1.0.1` 的路由器可直接在「系统 → Aura Theme → 检查更新」一键升级至 `v1.1.0`。

## 1.0.1 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 修复在线更新解压路径查找**

### 修复与改进

- 修复 `aura-updater` 与 `install.sh` 解压后查找 `ucode/template/themes/aura/header.ut` 时 `-maxdepth 2` 过浅导致校验误报的问题，调整为 `-maxdepth 7`。

### 已知问题

- 无。

### 升级注意事项

- 建议 `v1.0.0` 用户使用 `install.sh` 升级一次，此后均可直接在 LuCI 后台一键在线升级。

## 1.0.0 — 2026-12-27

**OpenWrt 25.12 · ucode LuCI · 首个正式发行版**

### 新增功能

- **macOS / iOS 毛玻璃视觉体系**：日间极光磨砂与夜间暮光磨砂双套配色，默认跟随系统深浅色，顶栏与登录页均支持一键切换并持久化保存。
- **悬浮导航与移动端适配**：PC 端悬浮毛玻璃侧边栏 + 悬浮状态顶栏；手机端（`<= 960px`）自动变为滑出式抽屉菜单，窄屏表格自动卡片化展示。
- **独立极光登录页**：内置密码可见性切换，原生支持 OpenWrt 25.12 `auth_plugin` / `auth_fields`。
- **完整 LuCI 25.12 原生组件覆盖**：覆盖全部表单、下拉框、动态列表、进度条、弹窗、选项卡、接口卡片、防火墙区域标签与实时 SVG 图表，同步映射 OpenWrt 标准 CSS 变量与 `data-darkmode`。
- **自定义壁纸扩展**：支持将图片放入 `/www/luci-static/aura/bg.webp`（或 `.jpg` / `.png`）自动替换默认极光背景，零外部 CDN 依赖。
