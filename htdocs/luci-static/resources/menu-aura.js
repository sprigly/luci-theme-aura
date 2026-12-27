'use strict';
'require baseclass';
'require ui';

const SECTION_ICONS = {
	status: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
	system: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
	network: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
	services: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/></svg>',
	vpn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
	nas: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
	docker: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
	statistics: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
	logout: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
	default: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>'
};

const THEME_ICONS = {
	auto: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 7.5a4.5 4.5 0 0 1 0 9"/></svg>',
	light: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
	dark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
};

const CHEVRON_SVG = '<svg class="aura-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

return baseclass.extend({
	__init__: function() {
		this.bindThemeToggle();
		this.bindMobileDrawer();
		this.bindNavDelegation();
		this.patchDynamicListFocus();
		ui.menu.load().then(L.bind(this.render, this));
	},

	patchDynamicListFocus: function() {
		var proto = ui.Dropdown && ui.Dropdown.prototype;
		var orig = proto && proto.setFocus;
		if (typeof orig !== 'function' || orig._auraGuarded)
			return;
		var wrapped = function(node, item) {
			if (item && !item.parentNode && node && node.closest('.cbi-dynlist'))
				return;
			return orig.apply(this, arguments);
		};
		wrapped._auraGuarded = true;
		proto.setFocus = wrapped;
	},

	bindThemeToggle: function() {
		var btn = document.getElementById('aura-theme-toggle');
		var iconEl = document.getElementById('aura-theme-icon');
		var labelEl = document.getElementById('aura-theme-label');
		if (!btn) return;

		var order = ['auto', 'light', 'dark'];
		var labels = { auto: '跟随系统', light: '浅色磨砂', dark: '深色磨砂' };

		var sync = function() {
			var pref = window.__auraGetThemePref ? window.__auraGetThemePref() : 'auto';
			if (iconEl) iconEl.innerHTML = THEME_ICONS[pref] || THEME_ICONS.auto;
			if (labelEl) labelEl.textContent = labels[pref] || labels.auto;
			btn.setAttribute('aria-label', labels[pref] || 'Theme');
		};

		sync();

		btn.addEventListener('click', function() {
			var cur = window.__auraGetThemePref ? window.__auraGetThemePref() : 'auto';
			var next = order[(order.indexOf(cur) + 1) % order.length];
			try { localStorage.setItem('aura-theme', next); } catch (e) {}
			if (window.__auraApplyTheme) window.__auraApplyTheme(next);
			sync();
		});
	},

	setDrawerOpen: function(open) {
		var btn = document.getElementById('aura-menu-btn');
		var sidebar = document.getElementById('aura-sidebar');
		var mask = document.getElementById('aura-drawer-mask');
		if (!sidebar || !mask) return;
		sidebar.classList.toggle('open', open);
		mask.classList.toggle('open', open);
		document.body.classList.toggle('aura-drawer-open', open);
		if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
	},

	bindMobileDrawer: function() {
		var self = this;
		var btn = document.getElementById('aura-menu-btn');
		var sidebar = document.getElementById('aura-sidebar');
		var mask = document.getElementById('aura-drawer-mask');
		if (!btn || !sidebar || !mask) return;

		btn.addEventListener('click', function() {
			self.setDrawerOpen(!sidebar.classList.contains('open'));
		});
		mask.addEventListener('click', function() {
			self.setDrawerOpen(false);
		});
		document.addEventListener('keydown', function(ev) {
			if (ev.key === 'Escape' && sidebar.classList.contains('open')) {
				self.setDrawerOpen(false);
				btn.focus();
			}
		});
	},

	/* Single delegated click listener works seamlessly for both pre-hydrated and freshly rendered menus */
	bindNavDelegation: function() {
		var self = this;
		var nav = document.getElementById('aura-nav');
		if (!nav || nav._auraBound) return;
		nav._auraBound = true;

		nav.addEventListener('click', function(ev) {
			var trigger = ev.target.closest('.aura-nav-trigger');
			if (trigger) {
				var li = trigger.parentNode;
				var root = li && li.parentNode;
				if (!li || !root) return;
				var willOpen = !li.classList.contains('open');
				var openGroups = root.querySelectorAll('.aura-nav-group.open');
				for (var i = 0; i < openGroups.length; i++) {
					if (openGroups[i] !== li) {
						openGroups[i].classList.remove('open');
						var ob = openGroups[i].querySelector('.aura-nav-trigger');
						if (ob) ob.setAttribute('aria-expanded', 'false');
					}
				}
				li.classList.toggle('open', willOpen);
				trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
				return;
			}

			var link = ev.target.closest('a.aura-nav-item, a.aura-nav-direct');
			if (link && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey && ev.button === 0) {
				/* Instant visual feedback before browser fetches the next LuCI page */
				var prev = nav.querySelectorAll('a.active');
				for (var j = 0; j < prev.length; j++) {
					prev[j].classList.remove('active');
					var d = prev[j].querySelector('.aura-active-dot');
					if (d) d.remove();
				}
				link.classList.add('active');
				if (link.classList.contains('aura-nav-item')) {
					var dot = document.createElement('span');
					dot.className = 'aura-active-dot';
					link.appendChild(dot);
				}
				var bar = document.getElementById('aura-nav-progress');
				if (bar) bar.classList.add('loading');
				self.setDrawerOpen(false);
			}
		});
	},

	createIconSpan: function(name) {
		var span = document.createElement('span');
		span.className = 'aura-nav-icon';
		span.setAttribute('aria-hidden', 'true');
		span.innerHTML = SECTION_ICONS[name] || SECTION_ICONS.default;
		return span;
	},

	render: function(tree) {
		var node = tree;
		var url = '';
		this.renderModeMenu(tree);
		this.renderBreadcrumb(tree);

		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children ? node.children[L.env.dispatchpath[i]] : null;
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}
			if (node)
				this.renderTabMenu(node, url);
		}
	},

	renderBreadcrumb: function(tree) {
		var el = document.getElementById('aura-breadcrumb');
		if (!el || !tree) return;

		var parts = [];
		var cur = tree;
		var dp = L.env.dispatchpath || [];

		for (var i = 0; i < dp.length && cur && cur.children; i++) {
			cur = cur.children[dp[i]];
			if (cur && cur.title && i >= 1) {
				parts.push(_(cur.title));
			}
		}

		if (parts.length === 0) return;

		el.innerHTML = '';
		parts.forEach(function(label, idx) {
			if (idx > 0) {
				el.appendChild(E('span', { 'class': 'aura-crumb-sep' }, ['/']));
			}
			el.appendChild(E('span', {
				'class': idx === parts.length - 1 ? 'aura-crumb-current' : 'aura-crumb-parent'
			}, [label]));
		});
	},

	renderModeMenu: function(tree) {
		var ul = document.getElementById('modemenu');
		var children = ui.menu.getChildren(tree);

		children.forEach(L.bind(function(child, index) {
			var isActive = L.env.requestpath.length
				? (child.name === L.env.requestpath[0])
				: (index === 0);

			if (ul) {
				ul.appendChild(E('li', { 'class': isActive ? 'active' : null }, [
					E('a', { 'href': L.url(child.name) }, [_(child.title)])
				]));
			}

			if (isActive)
				this.renderMainMenu(child, child.name);
		}, this));

		if (ul && ul.children.length > 1)
			ul.style.display = '';
	},

	renderMainMenu: function(tree, baseUrl) {
		var nav = document.getElementById('aura-nav');
		if (!nav) return;

		var groups = ui.menu.getChildren(tree);
		var dp = L.env.dispatchpath || [];
		var sigParts = [];
		var list = E('ul', { 'class': 'aura-nav-root' });

		groups.forEach(L.bind(function(group) {
			if (group.name === 'logout')
				return;

			var groupUrl = baseUrl + '/' + group.name;
			var subItems = ui.menu.getChildren(group);
			var groupActive = (dp[1] === group.name);
			sigParts.push(group.name + ':' + _(group.title));

			if (subItems.length === 0) {
				var directLink = E('a', {
					'class': 'aura-nav-direct' + (groupActive ? ' active' : ''),
					'href': L.url(baseUrl, group.name)
				}, [
					this.createIconSpan(group.name),
					E('span', { 'class': 'aura-nav-label' }, [_(group.title)])
				]);
				list.appendChild(E('li', { 'class': 'aura-nav-group' + (groupActive ? ' open' : '') }, [directLink]));
				return;
			}

			var subUl = E('ul', { 'class': 'aura-nav-sub' });
			subItems.forEach(function(item) {
				var itemActive = groupActive && (dp[2] === item.name);
				sigParts.push('>' + item.name + ':' + _(item.title));
				subUl.appendChild(E('li', {}, [
					E('a', {
						'class': 'aura-nav-item' + (itemActive ? ' active' : ''),
						'href': L.url(groupUrl, item.name)
					}, [
						E('span', { 'class': 'aura-item-text' }, [_(item.title)]),
						itemActive ? E('span', { 'class': 'aura-active-dot' }) : ''
					])
				]));
			});

			var chevronWrap = document.createElement('span');
			chevronWrap.className = 'aura-nav-arrow';
			chevronWrap.innerHTML = CHEVRON_SVG;

			var groupBtn = E('button', {
				'type': 'button',
				'class': 'aura-nav-trigger' + (groupActive ? ' active' : ''),
				'aria-expanded': groupActive ? 'true' : 'false'
			}, [
				this.createIconSpan(group.name),
				E('span', { 'class': 'aura-nav-label' }, [_(group.title)]),
				chevronWrap
			]);

			var subWrap = E('div', { 'class': 'aura-nav-sub-wrap' }, [subUl]);
			var li = E('li', { 'class': 'aura-nav-group' + (groupActive ? ' open' : '') }, [
				groupBtn,
				subWrap
			]);

			list.appendChild(li);
		}, this));

		var lang = document.documentElement.lang || '';
		var sig = sigParts.join('|');
		var sigKey = 'aura-nav-sig-v1:' + lang;
		var htmlKey = 'aura-nav-html-v1:' + lang;

		/* Skip DOM wipe & reflow if pre-hydrated sidebar already matches the exact menu structure */
		try {
			if (nav.getAttribute('data-hydrated') === '1' && sessionStorage.getItem(sigKey) === sig) {
				nav.removeAttribute('data-hydrated');
				return;
			}
		} catch (e) {}

		nav.innerHTML = '';
		nav.appendChild(list);
		nav.removeAttribute('data-hydrated');

		try {
			sessionStorage.setItem(sigKey, sig);
			sessionStorage.setItem(htmlKey, nav.innerHTML);
		} catch (e) {}
	},

	renderTabMenu: function(tree, url, level) {
		var container = document.getElementById('tabmenu');
		if (!container) return E([]);

		var curLevel = level || 0;
		var children = ui.menu.getChildren(tree);
		if (children.length === 0) return E([]);

		var ul = E('ul', { 'class': 'tabs' });
		var activeNode = null;

		children.forEach(function(child) {
			var isActive = (L.env.dispatchpath[3 + curLevel] === child.name);
			var cls = 'tabmenu-item-' + child.name + (isActive ? ' active' : '');
			ul.appendChild(E('li', { 'class': cls }, [
				E('a', { 'href': L.url(url, child.name) }, [_(child.title)])
			]));
			if (isActive) activeNode = child;
		});

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, curLevel + 1);

		return ul;
	}
});
