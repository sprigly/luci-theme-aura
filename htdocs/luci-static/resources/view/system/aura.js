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
			local_version: '1.0.0',
			repo: 'sprigly/luci-theme-aura',
			proxy: '',
			active_theme: '',
			is_active: false,
			has_custom_bg: false
		};

		var resultBox = E('div', { 'style': 'margin-top: 12px;' });
		var updateBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-positive important',
			'style': 'display:none;'
		}, [_('立即在线更新')]);

		var forceBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral',
			'style': 'display:none;'
		}, [_('强制重装当前最新版')]);

		var checkBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action important'
		}, [_('检查更新')]);

		var proxyInput = E('input', {
			'type': 'text',
			'value': info.proxy || '',
			'placeholder': '留空直连 GitHub，例如 https://gh-proxy.com/',
			'style': 'width: 340px; max-width: 100%;'
		});

		var saveProxyBtn = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action'
		}, [_('保存源设置')]);

		var doInstall = function(force) {
			var label = force ? '强制重新安装最新版本' : '在线更新到最新版本';
			updateBtn.disabled = true;
			forceBtn.disabled = true;
			checkBtn.disabled = true;
			resultBox.innerHTML = '';
			resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
				E('div', { 'class': 'spinning' }, ['正在从 GitHub 下载更新包并进行 SHA256 校验，请勿关闭页面…'])
			]));

			self.runUpdater(force ? ['update', '--force'] : ['update']).then(function(res) {
				checkBtn.disabled = false;
				updateBtn.disabled = false;
				forceBtn.disabled = false;
				resultBox.innerHTML = '';

				if (res && res.ok) {
					resultBox.appendChild(E('div', { 'class': 'alert-message success' }, [
						E('h4', {}, [res.updated ? '更新成功' : '无需更新']),
						E('p', {}, [res.message || ('当前版本 v' + (res.new_version || info.local_version))]),
						res.updated ? E('p', {}, ['即将自动刷新页面以加载最新样式…']) : ''
					]));
					if (res.updated) {
						window.setTimeout(function() { window.location.reload(true); }, 1800);
					}
				} else {
					resultBox.appendChild(E('div', { 'class': 'alert-message error' }, [
						E('h4', {}, [label + '失败']),
						E('p', {}, [(res && res.error) ? res.error : '未知错误'])
					]));
				}
			});
		};

		updateBtn.addEventListener('click', function() { doInstall(false); });
		forceBtn.addEventListener('click', function() { doInstall(true); });

		checkBtn.addEventListener('click', function() {
			checkBtn.disabled = true;
			updateBtn.style.display = 'none';
			forceBtn.style.display = 'none';
			resultBox.innerHTML = '';
			resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
				E('div', { 'class': 'spinning' }, ['正在查询 GitHub Releases 最新版本…'])
			]));

			self.runUpdater(['check']).then(function(res) {
				checkBtn.disabled = false;
				resultBox.innerHTML = '';

				if (!res || !res.ok) {
					resultBox.appendChild(E('div', { 'class': 'alert-message error' }, [
						E('h4', {}, ['检查更新失败']),
						E('p', {}, [(res && res.error) ? res.error : '无法访问 GitHub'])
					]));
					return;
				}

				var notesEl = res.release_notes
					? E('pre', { 'style': 'margin-top: 8px; max-height: 200px;' }, [res.release_notes])
					: '';

				if (res.update_available) {
					updateBtn.style.display = '';
					resultBox.appendChild(E('div', { 'class': 'alert-message success' }, [
						E('h4', {}, ['发现新版本 v' + res.latest_version + '（当前 v' + res.local_version + '）']),
						res.published_at ? E('p', {}, ['发布时间：' + res.published_at]) : '',
						E('p', {}, [
							E('a', { 'href': res.release_url, 'target': '_blank', 'rel': 'noreferrer' }, ['查看 GitHub Release 详情 ↗'])
						]),
						notesEl
					]));
				} else {
					forceBtn.style.display = '';
					resultBox.appendChild(E('div', { 'class': 'alert-message info' }, [
						E('h4', {}, ['当前已是最新版本 v' + res.local_version]),
						res.published_at ? E('p', {}, ['最新 Release：v' + res.latest_version + ' · ' + res.published_at]) : '',
						E('p', {}, [
							E('a', { 'href': res.release_url, 'target': '_blank', 'rel': 'noreferrer' }, ['在 GitHub 上查看仓库与发布记录 ↗'])
						]),
						notesEl
					]));
				}
			});
		});

		saveProxyBtn.addEventListener('click', function() {
			saveProxyBtn.disabled = true;
			self.runUpdater(['set-proxy', proxyInput.value.trim()]).then(function(res) {
				saveProxyBtn.disabled = false;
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
		}, ['设为当前默认主题']);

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

		return E('div', { 'class': 'cbi-map' }, [
			E('h2', {}, ['Aura 主题管理与在线更新']),
			E('div', { 'class': 'cbi-map-descr' }, [
				'Aura 是一款面向 OpenWrt 25.12+（ucode LuCI）的毛玻璃风格主题，支持日/夜双色磨砂与 GitHub Releases 一键在线更新。'
			]),

			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, ['版本状态与在线更新']),
				E('div', { 'class': 'table' }, [
					E('div', { 'class': 'tr' }, [
						E('div', { 'class': 'td left', 'width': '33%' }, ['当前已安装版本']),
						E('div', { 'class': 'td left' }, [
							E('span', { 'class': 'label important' }, ['v' + info.local_version])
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
								: E('span', {}, ['默认极光渐变（上传图片到 ', E('code', {}, ['/www/luci-static/aura/bg.webp']), ' 即可替换，在线更新会自动保留）'])
						])
					])
				]),

				E('div', { 'style': 'display:flex; flex-wrap:wrap; gap:10px; margin-top:16px;' }, [
					checkBtn,
					updateBtn,
					forceBtn
				]),
				resultBox
			]),

			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, ['更新源与加速设置']),
				E('div', { 'class': 'cbi-value' }, [
					E('label', { 'class': 'cbi-value-title' }, ['GitHub 加速前缀']),
					E('div', { 'class': 'cbi-value-field' }, [
						E('div', { 'class': 'control-group' }, [
							proxyInput,
							saveProxyBtn
						]),
						E('div', { 'class': 'cbi-value-description' }, [
							'默认留空直连 GitHub；如遇下载缓慢，可填写兼容 GitHub 下载的反代前缀（如 https://gh-proxy.com/），在线更新时会自动使用并支持直连回退。'
						])
					])
				])
			])
		]);
	}
});
