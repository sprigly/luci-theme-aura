# Aura 发行规范（Release Standard）

本文档对齐 [TinyLane 发行规范](https://github.com/sprigly/TinyLane/blob/main/docs/RELEASING.md)，定义 `luci-theme-aura` 的版本编号、分支管理、确定性打包与发布前检查标准。

---

## 一、版本编号（SemVer）

严格遵循 [Semantic Versioning 2.0.0](https://semver.org/)，Tag 统一带 `v` 前缀：

| 版本形态 | 含义 | 适用场景 | 升级顺序 |
| :--- | :--- | :--- | :--- |
| `v1.2.0-alpha.N` | 开发测试版 | `develop` 分支快速迭代验证 | 最低 |
| `v1.2.0-beta.N` | 公开测试版 | 新功能完成，面向测试通道验证 | 高于 `alpha` |
| `v1.2.0-rc.N` | 正式版候选 | 冻结功能，仅修 Bug 与实机回归 | 高于 `beta` |
| `v1.2.0` | 正式发行版 | 功能或视觉迭代（Minor 递增） | 高于 `rc` |
| `v1.2.1` | 正式补丁版 | 正式版缺陷修复（Patch 递增） | 高于 `1.2.0` |

> 路由器内置更新器（`root/usr/libexec/aura-updater`）原生按 `alpha.N < beta.N < rc.N < 正式版` 比较版本号；未开启「接收测试版推送」的稳定版路由器**绝不会**收到 `alpha` / `beta` / `rc` 推送。

---

## 二、版本单一真源与一致性校验

发布前以下 3 处版本号必须保持一致（CI 与 Release 工作流会自动强制校验）：

1. `VERSION`
2. `ucode/template/themes/aura/version`
3. `Makefile` 中的 `PKG_VERSION`

---

## 三、CI 与发行流水线

1. **持续集成（[`.github/workflows/ci.yml`](../.github/workflows/ci.yml)）**
   - 每次推送到 `main` / `develop` / `feature/**` 或 PR 自动运行。
   - 校验三处版本号一致、`menu-aura.js` / `aura.js` 语法、`menu.d` / `acl.d` JSON 格式与 Shell 脚本语法。
   - 使用固定时间与排序（`--sort=name --mtime='UTC 2026-01-01'` + `gzip -9 -n`）生成确定性压缩包、`SHA256SUMS` 与 `BUILD_INFO.txt` 并上传 Artifact（保留 14 天）。

2. **自动发行（[`.github/workflows/release.yml`](../.github/workflows/release.yml)）**
   - 推送 Tag（如 `git tag -a v1.1.0 -m "Aura Glass Theme v1.1.0" && git push origin v1.1.0`）自动触发。
   - 自动按 Tag 是否包含 `-alpha` / `-beta` / `-rc` 标记 GitHub `prerelease` 状态。
   - 自动从 [`CHANGELOG.md`](../CHANGELOG.md) 提取对应版本号的发行说明写入 GitHub Release，并附带 `luci-theme-aura-vX.Y.Z.tar.gz` 与 `SHA256SUMS`。

---

## 四、发布前检查清单（Pre-Release Checklist）

- [ ] **版本号与更新记录**：`VERSION`、`ucode/template/themes/aura/version`、`Makefile` 一致，且已在 `CHANGELOG.md` 补齐发行说明。
- [ ] **隐私审查**：确认无个人公网 IP、密钥或 `.deploy.env` 进入 Git 暂存区。
- [ ] **实机模板与资源验证**：在 OpenWrt 25.12 实机上确认 3 个 `.ut` 模板 `ucode -T -c` 零报错、亮暗双色与移动端抽屉正常。
- [ ] **在线更新闭环验证**：实机测试 `aura-updater check`、`aura-updater update`（SHA256 校验 + 4 项自检）及 `aura-updater revert` 退回上一版，且自定义壁纸 `bg.*` 完好保留。

---

## 五、发行说明模板

每次发版在 [`CHANGELOG.md`](../CHANGELOG.md) 中统一使用以下格式：

```markdown
## X.Y.Z — YYYY-MM-DD

**OpenWrt 25.12 · ucode LuCI · 一句话核心摘要**

简要概述本版本核心改进与兼容性。

### 新增功能
- ...

### 修复与改进
- ...

### 已知问题
- 无（或说明限制）

### 升级注意事项
- 兼容性、缓存或回滚提示。
```
