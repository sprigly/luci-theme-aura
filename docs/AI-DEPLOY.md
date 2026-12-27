# 🤖 AI 自动部署指南（Aura Glass Theme）

> 本文档面向 **Claude Code、Codex、Cursor、Antigravity、OpenClaw** 等具备终端 / SSH 能力的 AI 助手编写。  
> 用户把本文件链接发给你后，请严格按照下面的**只读体检 → 安全部署 → 自检验证 → 随时可回滚**四阶段流程操作，确保全程不破坏路由器网络、防火墙、SSH 与原有主题。

---

## 一、安全红线（必须遵守）

1. **绝不修改网络、防火墙、SSH、WireGuard 或 `uhttpd` 端口配置**：安装主题只触碰 LuCI 主题模板、静态资源、菜单/ACL 与 `luci.themes` / `luci.main.mediaurlbase`。
2. **绝不删除或覆盖用户原有主题**（如 `bootstrap`、`argon`、`glass`）：确保用户随时可通过 LuCI 或一条 `uci` 命令切回原主题。
3. **强制校验 `SHA256SUMS` 与 `ucode` 模板编译**：下载的 Release 包必须通过 SHA256 校验，安装后必须验证 `ucode -T -c` 编译零报错后再切换启用。
4. **保留用户已有自定义壁纸**：如 `/www/luci-static/aura/bg.*` 已存在，更新时不得覆盖或删除。

---

## 二、阶段 1：只读环境体检

先通过 SSH 在目标路由器执行只读检查，确认系统满足要求（不修改任何文件）：

```sh
cat /etc/openwrt_release
ls -d /usr/share/ucode/luci/template/themes
df -h /overlay
uci get luci.main.mediaurlbase
uci show luci.themes
which uclient-fetch curl sha256sum ucode
```

**通过条件**：
- 存在 `/usr/share/ucode/luci/template/themes`（确认为 OpenWrt 25.12+ `ucode` LuCI，而非旧版纯 Lua LuCI）；
- `/overlay` 剩余空间 ≥ 1 MiB；
- 记录当前 `luci.main.mediaurlbase` 作为回滚值（例如 `/luci-static/argon` 或 `/luci-static/bootstrap`）。

---

## 三、阶段 2：一键安全安装（带 SHA256 校验）

如果路由器可直接访问 GitHub：

```sh
uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh
```

如果网络直连 GitHub 较慢，可传入加速前缀（示例）：

```sh
uclient-fetch -qO- https://gh-proxy.com/https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --proxy https://gh-proxy.com/
```

> 注意：上面命令默认**只安装与注册主题，暂不切换默认主题**，待阶段 3 体检通过后再安全切换。

---

## 四、阶段 3：模板自检与安全启用

在路由器执行自检，确认 3 个 `ucode` 模板语法与静态资源 HTTP 访问全部正常：

```sh
for f in header.ut footer.ut sysauth.ut; do
  ucode -T -c "/usr/share/ucode/luci/template/themes/aura/$f" || exit 1
done

for p in /luci-static/aura/cascade.css /luci-static/aura/logo.svg /luci-static/resources/menu-aura.js /luci-static/resources/view/system/aura.js; do
  uclient-fetch -q -O /dev/null "http://127.0.0.1$p" || exit 1
done

/usr/libexec/aura-updater status
/usr/libexec/aura-updater check
```

全部通过后启用 Aura 为默认主题：

```sh
/usr/libexec/aura-updater activate
```

---

## 五、阶段 4：验收交付与紧急回滚命令

向用户汇报：
- 已安装版本号（`aura-updater status` 中的 `local_version`）
- 原有主题保留状态与切回入口（LuCI「系统 → 系统 → 语言和界面」）
- 后续升级入口（LuCI「系统 → Aura Theme → 检查更新」）

### 一键切回原主题（紧急回滚）

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'   # 或替换为你记录的原主题路径
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
```
