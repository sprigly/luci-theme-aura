'use strict';
'require view';
'require fs';
'require ui';

return view.extend({
	handleSaveApply: null,
	handleSave: null,
	handleReset: null,

	runUpdater: function(args) {
		return fs.exec('/usr/libexec/aura-updater', args).then(function(res) {
			var out = (res && res.stdout) ? res.stdout.trim() : '';
			try {
				return JSON.parse(out);
			} catch (e) {
				return {
					ok: false,
					error: (res && res.stderr) ? res.stderr.trim() : (out || '执行更新脚本返回了无效结果')
				};
			}
		}).catch(function(err) {
			return { ok: false, error: String(err) };
		});
	},

	load: function() {
		return this.runUpdater(['status']);
	},

	render: function(status) {
		var self = this;
		var info = (status && status.ok) ? status : {
			local_version: '1.1.0',
			repo: 'sprigly/luci-theme-aura',
			proxy: '',
			prerelease: false,
			skip_version: '',
			active_theme: '',
			is_active: false,
			has_custom_bg: false,
			overlay_free_kb: -1,
			prev_backup: null
		};

		var resultBox = E('div', { 'style': 'margin-top: 12px;' });
		var latestTagVer = '';

		var checkBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action important'
		}, ['检查更新']);

		var updateBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-positive important',
			'style': 'display:none;'
		}, ['立即在线更新']);

		var skipBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral',
			'style': 'display:none;'
		}, ['跳过这个版本']);

		var forceBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral',
			'style': 'display:none;'
		}, ['强制重装最新版']);

		var revertBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-negative',
			'style': info.prev_backup ? '' : 'display:none;'
		}, [info.prev_backup ? ('退回上一版 v' + info.prev_backup.version) : '退回上一版']);

		var proxyInput = E('input', {
			'type': 'text',
			'value': info.proxy || '',
			'placeholder': '留空直连 GitHub，例如 https://gh-proxy.com/',
			'style': 'width: 340px; max-width: 100%;'
		});

		var preCheck = E('input', {
			'type': 'checkbox',
			'id': 'aura-prerelease-toggle',
			'checked': info.prerelease ? 'checked' : null
		});

		var saveCfgBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action important'
		}, ['保存更新设置']);

		var setBusy = function(busy) {
			checkBtn.disabled = busy;
			updateBtn.disabled = busy;
			skipBtn.disabled = busy;
			forceBtn.disabled = busy;
			revertBtn.disabled = busy;
		};

		var doInstall = function(force) {
			setBusy(true);
			resultBox.innerHTML = '';
			resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
				E('div', { 'class': 'spinning' }, ['正在下载更新包、校验 SHA256、备份旧版并执行 4 项模板/HTTP 自检，请勿关闭页面…'])
			]));

			self.runUpdater(force ? ['update', '--force'] : ['update']).then(function(res) {
				setBusy(false);
				resultBox.innerHTML = '';

				if (res && res.ok) {
					resultBox.appendChild(E('div', { 'class': 'alert-message success' }, [
						E('h4', {}, [res.updated ? '更新并自检通过' : '无需更新']),
						E('p', {}, [res.message || ('当前版本 v' + (res.new_version || info.local_version))]),
						res.updated ? E('p', {}, ['即将自动刷新页面以加载最新样式（如不满意可随时点「退回上一版」）…']) : ''
					]));
					if (res.updated) {
						window.setTimeout(function() { window.location.reload(true); }, 1800);
					}
				} else {
					resultBox.appendChild(E('div', { 'class': 'alert-message error' }, [
						E('h4', {}, [res && res.rolled_back ? '新版自检未通过，已自动回滚' : '更新失败']),
						E('p', {}, [(res && res.error) ? res.error : '未知错误'])
					]));
				}
			});
		};

		updateBtn.addEventListener('click', function() { doInstall(false); });
		forceBtn.addEventListener('click', function() { doInstall(true); });

		skipBtn.addEventListener('click', function() {
			if (!latestTagVer) return;
			self.runUpdater(['skip', latestTagVer]).then(function(res) {
				if (res && res.ok) {
					ui.addNotification(null, E('p', {}, [res.message || ('已跳过 v' + latestTagVer)]), 'info');
					skipBtn.style.display = 'none';
				}
			});
		});

		revertBtn.addEventListener('click', function() {
			if (!window.confirm('确认退回到上一版本' + (info.prev_backup ? ' v' + info.prev_backup.version : '') + '？自定义壁纸不会被删除。'))
				return;
			setBusy(true);
			resultBox.innerHTML = '';
			resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
				E('div', { 'class': 'spinning' }, ['正在还原上一版本备份…'])
			]));
			self.runUpdater(['revert']).then(function(res) {
				setBusy(false);
				resultBox.innerHTML = '';
				if (res && res.ok) {
					resultBox.appendChild(E('div', { 'class': 'alert-message success' }, [
						E('h4', {}, ['已退回上一版']),
						E('p', {}, [res.message + '，即将自动刷新页面…'])
					]));
					window.setTimeout(function() { window.location.reload(true); }, 1400);
				} else {
					resultBox.appendChild(E('div', { 'class': 'alert-message error' }, [
						E('h4', {}, ['退回失败']),
						E('p', {}, [(res && res.error) || '未知错误'])
					]));
				}
			});
		});

		checkBtn.addEventListener('click', function() {
			setBusy(true);
			updateBtn.style.display = 'none';
			skipBtn.style.display = 'none';
			forceBtn.style.display = 'none';
			resultBox.innerHTML = '';
			resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
				E('div', { 'class': 'spinning' }, ['正在查询 GitHub Releases（支持 ETag 条件缓存）…'])
			]));

			self.runUpdater(['check']).then(function(res) {
				setBusy(false);
				resultBox.innerHTML = '';

				if (!res || !res.ok) {
					resultBox.appendChild(E('div', { 'class': 'alert-message error' }, [
						E('h4', {}, ['检查更新失败']),
						E('p', {}, [(res && res.error) ? res.error : '无法访问 GitHub'])
					]));
					return;
				}

				latestTagVer = res.latest_version || '';
				var notesEl = res.release_notes
					? E('pre', { 'style': 'margin-top: 8px; max-height: 240px;' }, [res.release_notes])
					: '';
				var cacheTag = res.cached ? ' · ETag 缓存命中' : '';
				var chTag = res.prerelease ? '（预发布测试版）' : '';

				if (res.update_available) {
					updateBtn.style.display = '';
					if (!res.skipped) skipBtn.style.display = '';
					resultBox.appendChild(E('div', { 'class': 'alert-message success' }, [
						E('h4', {}, ['发现新版本 v' + res.latest_version + chTag + '（当前 v' + res.local_version + '）']),
						res.published_at ? E('p', {}, ['发布时间：' + res.published_at + cacheTag]) : '',
						res.skipped ? E('p', {}, ['提示：你此前标记过跳过此版本，仍可随时手动安装。']) : '',
						E('p', {}, [
							E('a', { 'href': res.release_url, 'target': '_blank', 'rel': 'noreferrer' }, ['查看 GitHub Release 详情 ↗'])
						]),
						notesEl
					]));
				} else {
					forceBtn.style.display = '';
					resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
						E('h4', {}, ['当前已是最新版本 v' + res.local_version]),
						res.published_at ? E('p', {}, ['最新 Release：v' + res.latest_version + chTag + ' · ' + res.published_at + cacheTag]) : '',
						E('p', {}, [
							E('a', { 'href': res.release_url, 'target': '_blank', 'rel': 'noreferrer' }, ['在 GitHub 上查看仓库与更新记录 ↗'])
						]),
						notesEl
					]));
				}
			});
		});

		saveCfgBtn.addEventListener('click', function() {
			saveCfgBtn.disabled = true;
			self.runUpdater(['set-config', proxyInput.value.trim(), preCheck.checked ? '1' : '0']).then(function(res) {
				saveCfgBtn.disabled = false;
				if (res && res.ok) {
					ui.addNotification(null, E('p', {}, [res.message || '已保存']), 'info');
				} else {
					ui.addNotification(null, E('p', {}, [(res && res.error) || '保存失败']), 'error');
				}
			});
		});

		var activateBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action'
		}, ['设为默认主题']);

		activateBtn.addEventListener('click', function() {
			activateBtn.disabled = true;
			self.runUpdater(['activate']).then(function(res) {
				activateBtn.disabled = false;
				if (res && res.ok) {
					ui.addNotification(null, E('p', {}, ['已切换为 Aura 主题，正在刷新…']), 'info');
					window.setTimeout(function() { window.location.reload(true); }, 800);
				} else {
					ui.addNotification(null, E('p', {}, [(res && res.error) || '切换失败']), 'error');
				}
			});
		});

		var flashText = (info.overlay_free_kb >= 0)
			? ((info.overlay_free_kb / 1024).toFixed(1) + ' MiB 可用（/overlay）')
			: '未知';

		var prevText = info.prev_backup
			? ('v' + info.prev_backup.version + '（备份于 ' + (info.prev_backup.location === 'flash' ? '闪存 /etc/aura/prev' : '内存 /tmp/aura-prev') + '）')
			: '暂无（首次在线更新后自动生成）';

		return E('div', { 'class': 'cbi-map' }, [
			E('h2', {}, ['Aura 主题管理与在线更新']),
			E('div', { 'class': 'cbi-map-descr' }, [
				'面向 OpenWrt 25.12+（ucode LuCI）的现代毛玻璃主题。内置 GitHub Releases 版本检测（ETag 缓存）、SHA256 校验、换版自动 4 项自检与失败自动回滚。'
			]),

			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, ['版本状态与在线更新']),
				E('div', { 'class': 'table' }, [
					E('div', { 'class': 'tr' }, [
						E('div', { 'class': 'td left', 'width': '33%' }, ['当前已安装版本']),
						E('div', { 'class': 'td left' }, [
							E('span', { 'class': 'label important' }, ['v' + info.local_version]),
							info.prerelease ? E('span', { 'class': 'label warning', 'style': 'margin-left:6px;' }, ['测试通道已开启']) : ''
						])
					]),
					E('div', { 'class': 'tr' }, [
						E('div', { 'class': 'td left', 'width': '33%' }, ['当前启用状态']),
						E('div', { 'class': 'td left' }, [
							info.is_active
								? E('span', { 'class': 'label success' }, ['已启用 Aura 主题'])
								: E('span', {}, [
									E('span', { 'class': 'label' }, ['未启用（当前：' + (info.active_theme || '未知') + '）']),
									' ',
									activateBtn
								])
						])
					]),
					E('div', { 'class': 'tr' }, [
						E('div', { 'class': 'td left', 'width': '33%' }, ['闪存余量 / 上一版备份']),
						E('div', { 'class': 'td left' }, [flashText + ' · 上一版：' + prevText])
					]),
					E('div', { 'class': 'tr' }, [
						E('div', { 'class': 'td left', 'width': '33%' }, ['GitHub 更新仓库']),
						E('div', { 'class': 'td left' }, [
							E('a', {
								'href': 'https://github.com/' + info.repo,
								'target': '_blank',
								'rel': 'noreferrer'
							}, ['github.com/' + info.repo + ' ↗'])
						])
					]),
					E('div', { 'class': 'tr' }, [
						E('div', { 'class': 'td left', 'width': '33%' }, ['自定义背景壁纸']),
						E('div', { 'class': 'td left' }, [
							info.has_custom_bg
								? E('span', { 'class': 'label success' }, ['已加载自定义壁纸 (' + info.bg_url + ')'])
								: E('span', {}, ['默认极光渐变（上传图片到 ', E('code', {}, ['/www/luci-static/aura/bg.webp']), ' 即可替换，在线更新与回退均会自动保留）'])
						])
					])
				]),

				E('div', { 'style': 'display:flex; flex-wrap:wrap; gap:10px; margin-top:16px;' }, [
					checkBtn,
					updateBtn,
					skipBtn,
					forceBtn,
					revertBtn
				]),
				resultBox
			]),

			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, ['更新通道与加速设置']),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title', 'for': 'aura-prerelease-toggle' }, ['接收测试版推送']),
					E('div', { 'class': 'cbi-value-field' }, [
						E('div', { 'class': 'cbi-checkbox' }, [
							preCheck,
							E('label', { 'for': 'aura-prerelease-toggle', 'style': 'cursor:pointer;' }, ['允许检测 beta / rc 预发布版本（默认关闭，仅跟进正式版）'])
						])
					])
				]),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, ['GitHub 加速前缀']),
					E('div', { 'class': 'cbi-value-field' }, [
						E('div', { 'control-group': true, 'class': 'control-group' }, [
							proxyInput,
							saveCfgBtn
						]),
						E('div', { 'class': 'cbi-value-description' }, [
							'默认留空直连 GitHub；如宽带直连较慢，可填反代前缀（如 https://gh-proxy.com/），在线更新会自动尝试并在失败时回退直连。'
						])
					])
				])
			])
		]);
	}
});
