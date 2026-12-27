/* ==========================================================================
   Whaleisland UI v2.0.0 — 新一代网站架构组件库（无依赖，UMD）
   --------------------------------------------------------------------------
   <link rel="stylesheet" href="whaleisland-ui.css">
   <html data-fans-config="config.json">
   <script src="whaleisland-ui.js" defer></script>
   全局对象 window.WhaleislandUI（保留 window.FansUI 别名以兼容旧版）
   ========================================================================== */
(function (global, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (typeof define === 'function' && define.amd) define([], function () { return api; });
  else {
    global.WhaleislandUI = api;
    global.FansUI = api;
  }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var VERSION = '2.0.0';
  var THEMES = ['white', 'black', 'color', 'blue'];
  var EDGES = ['top', 'right', 'bottom', 'left'];
  var EDGE_MARGIN = 12;

  /* ------------------------------------------------------------------
     默认配置
     ------------------------------------------------------------------ */
  var DEFAULT_CONFIG = {
    theme: null,                 // null = 跟随系统 / 已保存值
    device: 'auto',              // auto | watch | phone | fold | tablet | desktop
    dock: {
      enabled: true,
      edge: 'bottom',
      offset: 0.5,
      split: true,               // 左右边缘时拆分为导航坞 + 功能坞
      skin: 'auto',              // auto | glass | classic
      shape: 'pill',             // pill 长条 | disk 圆盘
      height: 44,                // 悬浮任务栏高度（px）
      margin: 12,                // 距屏幕边缘距离（px）
      autoHide: false,           // 滚动时自动隐藏
      storageKey: 'fansui-dock',
      nav: [],                   // [{ label, href, icon, route }]
      tools: ['theme', 'top'],   // search | theme | lang | top | annotate
      contacts: null             // 为 null 时取 team.contacts
    },
    router: {
      enabled: false,            // 启用任务栏路由管理（替代顶栏导航）
      mode: 'hash',              // hash | history
      base: '',                  // 基础路径（history 模式用）
      routes: [],                // [{ path, view, render, title }]
      notFound: null,            // { view, render, title }
      linkSelector: 'a[data-route]',
      activeClass: 'active',
      scrollTop: true,           // 路由切换后回到顶部
      syncDock: true             // 路由切换同步任务栏高亮
    },
    motion: {
      duration: 240,             // 通用动画时长（ms）
      dock: 250,                 // 任务栏动画时长
      page: 240                  // 页面切换动画时长
    },
    glass: {
      opacity: 0.5,              // 玻璃不透明度
      blur: 50,                  // 背景模糊（px）
      saturate: 180              // 饱和度（%）
    },
    layout: {
      maxWidth: 1200,            // 内容最大宽度（px）
      fontFamily: ''             // 自定义字体栈，留空用默认
    },
    radius: {
      button: 12,                // 所有按钮圆角（px）
      surface: 12,               // 面板圆角
      dock: 12                   // 任务栏圆角（disk 形状自动用 999px）
    },
    colors: {
      accent: '',                // 主题强调色，留空则用当前主题默认值
      accentHover: '',
      accentSoft: '',
      bg: '',
      surface: '',
      text: ''
    },
    contextMenu: {
      enabled: true,
      items: null,     // JSON 定义的菜单项；为 null 时使用内置动态菜单
      builtin: true    // JSON 项之外是否追加内置项
    },
    cookie: { enabled: true },
    externalConfirm: { enabled: true, seconds: 5 },
    navIndicator: { enabled: true },
    pageNav: {
      enabled: true,
      links: [],                     // 导航合并进悬浮任务栏：[{ label, href, icon, match }]
      toc: false,                    // 自动生成页面内目录
      tocSelector: 'h2, h3',
      tocTitle: '本页目录',
      tocTarget: '.site-main, main, article',
      tocCollapsed: false,           // 目录默认收起
      breadcrumb: false,             // 面包屑
      breadcrumbs: []                // [{ label, href }]
    },
    team: { name: '', tagline: '', contacts: [] },
    members: [],
    products: [],
    labels: {}
  };

  var LABELS = {
    back: '后退', forward: '前进', reload: '刷新', theme: '切换主题', lang: '切换语言',
    top: '返回顶部', print: '打印', copy: '复制', copyLink: '复制链接地址',
    openLink: '在新标签页打开', copyImage: '复制图片地址', openImage: '在新标签页查看',
    search: '搜索所选文字', selection: '所选文字', link: '链接', image: '图片',
    page: '页面', input: '输入框', dock: '任务栏',
    snapTop: '吸附到顶部', snapBottom: '吸附到底部', snapLeft: '吸附到左侧', snapRight: '吸附到右侧',
    combine: '合并任务栏', split: '拆分为两侧',
    confirmTitle: '请确认', confirmOk: '确定', confirmCancel: '取消',
    leaveTitle: '即将离开本站', leaveOk: '立即跳转', leaveCancel: '取消',
    cookieTitle: 'Cookie 与本地存储',
    cookieDesc: '我们使用必要的存储维持网站运行，并可在你同意后记住偏好与界面设置。',
    onlyNecessary: '仅必要', customize: '自定义', acceptAll: '接受全部',
    cookieSettings: '存储设置', save: '保存设置', close: '关闭',
    necessary: '必要存储', necessaryDesc: '维持网站基本功能，始终开启。',
    prefs: '偏好设置', prefsDesc: '记住主题、语言等界面偏好。',
    storage: '本地存储', storageDesc: '记住任务栏位置等本地状态。'
  };

  function userConfig() {
    if (typeof window === 'undefined') return {};
    // 1) CDN 友好：<script type="application/json" id="fans-config"> {...} </script>
    var jsonScript = document.getElementById('fans-config');
    if (jsonScript) {
      try {
        var parsed = JSON.parse(jsonScript.textContent || '{}');
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (err) {
        if (window.console) console.warn('[FansUI] #fans-config JSON 解析失败', err);
      }
    }
    // 2) 全局变量
    if (window.FANS_CONFIG) return window.FANS_CONFIG;
    if (window.SITE_CONFIG) return window.SITE_CONFIG;
    // 3) <html data-fans-config="..."> — 由 loadConfig() 异步拉取
    return {};
  }

  function deepMerge(target, source) {
    Object.keys(source || {}).forEach(function (key) {
      var value = source[key];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) target[key] = {};
        deepMerge(target[key], value);
      } else {
        target[key] = value;
      }
    });
    return target;
  }

  var config = deepMerge(JSON.parse(JSON.stringify(DEFAULT_CONFIG)), userConfig());
  var labels = deepMerge({}, LABELS);
  deepMerge(labels, config.labels || {});

  function t(key) { return labels[key] != null ? labels[key] : key; }

  /* ------------------------------------------------------------------
     工具函数
     ------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); resolve(); }
      catch (err) { reject(err); }
      finally { document.body.removeChild(ta); }
    });
  }

  function el(tag, attrs, html) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'class') node.className = attrs[key];
      else if (key === 'text') node.textContent = attrs[key];
      else if (attrs[key] != null) node.setAttribute(key, attrs[key]);
    });
    if (html != null) node.innerHTML = html;
    return node;
  }

  /* ------------------------------------------------------------------
     图标
     ------------------------------------------------------------------ */
  var PATHS = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10Z"/><path d="M9 22v-7h6v7"/>',
    top: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrowRight: '<path d="m12 5 7 7-7 7"/><path d="M5 12h14"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    theme: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.6-3.2 2 2 0 0 1 1.6-3.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.2-1.2"/>',
    reload: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    products: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>'
    ,music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'
    ,play: '<path d="m7 4 12 8-12 8V4Z"/>'
    ,pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
    ,skipBack: '<path d="M19 20 9 12l10-8v16Z"/><path d="M5 19V5"/>'
    ,skipForward: '<path d="m5 4 10 8-10 8V4Z"/><path d="M19 5v14"/>'
  };

  var FILLED = {
    github: '<path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>',
    x: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>'
  };

  function icon(name, size) {
    var s = size || 16;
    var filled = FILLED[name];
    var path = filled || PATHS[name] || PATHS.fileText;
    return '<svg class="icon" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="' +
      (filled ? 'currentColor' : 'none') + '" stroke="' + (filled ? 'none' : 'currentColor') +
      '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  /* ------------------------------------------------------------------
     事件总线
     ------------------------------------------------------------------ */
  var listeners = {};
  function on(name, fn) {
    if (!listeners[name]) listeners[name] = [];
    listeners[name].push(fn);
    return function () { off(name, fn); };
  }
  function off(name, fn) {
    if (!listeners[name]) return;
    listeners[name] = listeners[name].filter(function (item) { return item !== fn; });
  }
  function emit(name, detail) {
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }
    (listeners[name] || []).slice().forEach(function (fn) {
      try { fn(detail); } catch (err) { /* ignore */ }
    });
  }

  /* ------------------------------------------------------------------
     存储 / 主题 / 设备
     ------------------------------------------------------------------ */
  function safeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function safeSet(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ignore */ } }

  /** 把 JSON 中的颜色 / 圆角写入 CSS 变量（不提供高对比度模式） */
  function applyVisualConfig() {
    var root = document.documentElement;
    var colors = config.colors || {};
    var map = {
      accent: '--accent',
      accentHover: '--accent-hover',
      accentSoft: '--accent-soft',
      bg: '--bg',
      surface: '--surface',
      text: '--text'
    };
    Object.keys(map).forEach(function (key) {
      if (colors[key]) root.style.setProperty(map[key], colors[key]);
      else root.style.removeProperty(map[key]);
    });
    var radius = config.radius || {};
    if (radius.button != null) root.style.setProperty('--radius-btn', radius.button + 'px');
    if (radius.surface != null) root.style.setProperty('--radius', radius.surface + 'px');
    if (radius.dock != null) root.style.setProperty('--radius-dock', radius.dock + 'px');

    var glass = config.glass || {};
    if (glass.opacity != null) root.style.setProperty('--glass-opacity', String(glass.opacity));
    if (glass.blur != null) {
      root.style.setProperty('--glass-blur', glass.blur + 'px');
      root.style.setProperty('--dialog-blur', Math.max(50, glass.blur + 10) + 'px');
    }
    if (glass.saturate != null) root.style.setProperty('--glass-saturate', glass.saturate + '%');

    var motion = config.motion || {};
    if (motion.duration != null) root.style.setProperty('--motion-duration', motion.duration + 'ms');
    if (motion.dock != null) root.style.setProperty('--motion-dock', motion.dock + 'ms');
    if (motion.page != null) root.style.setProperty('--motion-page', motion.page + 'ms');

    var layout = config.layout || {};
    if (layout.maxWidth != null) root.style.setProperty('--maxw', layout.maxWidth + 'px');
    if (layout.fontFamily) {
      root.style.setProperty('--sans', layout.fontFamily);
      root.style.setProperty('--serif', layout.fontFamily);
    }
  }

  var theme = {
    get: function () {
      return document.documentElement.getAttribute('data-theme') ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    },
    set: function (name) {
      if (THEMES.indexOf(name) === -1) name = 'white';
      document.documentElement.setAttribute('data-theme', name);
      safeSet('fansui-theme', name);
      emit('fans:theme', name);
      return name;
    },
    cycle: function () {
      var current = theme.get();
      var index = THEMES.indexOf(current);
      return theme.set(THEMES[(index + 1) % THEMES.length]);
    },
    init: function () {
      var saved = safeGet('fansui-theme');
      var initial = saved || config.theme;
      if (initial) theme.set(initial);
      else document.documentElement.setAttribute('data-theme', theme.get());
      applyVisualConfig();
    }
  };

  var device = {
    current: function () {
      var w = window.innerWidth;
      if (w <= 320) return 'watch';
      if (w <= 599) return 'phone';
      if (w <= 899) return 'fold';
      if (w <= 1199) return 'tablet';
      return 'desktop';
    },
    detect: function () {
      var value = config.device === 'auto' ? device.current() : config.device;
      document.documentElement.setAttribute('data-device', value);
      return value;
    },
    force: function (name) {
      if (EDGES.indexOf(name) > -1 || ['watch', 'phone', 'fold', 'tablet', 'desktop'].indexOf(name) === -1) return;
      document.documentElement.setAttribute('data-device', name);
      document.documentElement.setAttribute('data-device-forced', 'true');
      emit('fans:device', name);
      renderDocks();
    },
    clearForce: function () {
      document.documentElement.removeAttribute('data-device-forced');
      device.detect();
      renderDocks();
    },
    init: function () {
      device.detect();
      var timer = null;
      window.addEventListener('resize', function () {
        if (document.documentElement.hasAttribute('data-device-forced')) return;
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          var before = document.documentElement.getAttribute('data-device');
          var after = device.detect();
          if (before !== after) renderDocks();
        }, 120);
      }, { passive: true });
    }
  };

  /* ------------------------------------------------------------------
     悬浮坞：拖拽 / 吸附引擎
     ------------------------------------------------------------------ */
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function isVertical(edge) { return edge === 'left' || edge === 'right'; }

  function axisRange(edge, size) {
    var min = EDGE_MARGIN;
    var viewport = isVertical(edge) ? window.innerHeight : window.innerWidth;
    return { min: min, max: Math.max(min, viewport - size - EDGE_MARGIN) };
  }
  function offsetToPx(edge, size, offset) {
    var range = axisRange(edge, size);
    return range.min + clamp(Number(offset) || 0, 0, 1) * (range.max - range.min);
  }
  function pxToOffset(edge, size, px) {
    var range = axisRange(edge, size);
    if (range.max <= range.min) return 0.5;
    return clamp((px - range.min) / (range.max - range.min), 0, 1);
  }
  function readPos(key, fallback) {
    try {
      var data = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        edge: EDGES.indexOf(data.edge) > -1 ? data.edge : fallback.edge,
        offset: clamp(Number(data.offset == null ? fallback.offset : data.offset) || 0, 0, 1)
      };
    } catch (e) { return { edge: fallback.edge, offset: fallback.offset }; }
  }
  function writePos(key, pos) { safeSet(key, JSON.stringify(pos)); }
  function applyEdge(node, edge, offset) {
    node.setAttribute('data-edge', edge);
    node.style.left = ''; node.style.top = ''; node.style.right = ''; node.style.bottom = ''; node.style.transform = '';
    var cross = isVertical(edge) ? node.offsetHeight : node.offsetWidth;
    var userMargin = Number(config.dock.margin);
    var edgeMargin = isNaN(userMargin) ? EDGE_MARGIN : Math.max(0, userMargin);
    node.style[edge] = edgeMargin + 'px';
    var along = offsetToPx(edge, cross, offset);
    if (isVertical(edge)) node.style.top = along + 'px';
    else node.style.left = along + 'px';
  }
  function posOf(node) {
    var rect = node.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var distances = { top: y, bottom: window.innerHeight - y, left: x, right: window.innerWidth - x };
    var edge = EDGES.reduce(function (a, b) { return distances[a] <= distances[b] ? a : b; });
    var offset = isVertical(edge)
      ? pxToOffset(edge, rect.height, rect.top)
      : pxToOffset(edge, rect.width, rect.left);
    return { edge: edge, offset: offset };
  }

  function bindDrag(node, opts) {
    opts = opts || {};
    var grip = (opts.getGrip && opts.getGrip(node)) || node;
    var dragging = false, offX = 0, offY = 0;

    function start(event) {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      if (event.target.closest && event.target.closest('button, a, input, select, textarea')) return;
      var rect = node.getBoundingClientRect();
      offX = event.clientX - rect.left;
      offY = event.clientY - rect.top;
      dragging = true;
      node.classList.add('dragging');
      node.style.left = rect.left + 'px';
      node.style.top = rect.top + 'px';
      node.style.right = ''; node.style.bottom = ''; node.style.transform = 'none';
      try { grip.setPointerCapture(event.pointerId); } catch (e) { /* ignore */ }
      event.preventDefault();
    }
    function move(event) {
      if (!dragging) return;
      node.style.left = clamp(event.clientX - offX, 0, window.innerWidth - node.offsetWidth) + 'px';
      node.style.top = clamp(event.clientY - offY, 0, window.innerHeight - node.offsetHeight) + 'px';
      if (opts.onMove) opts.onMove(event.clientX, event.clientY);
    }
    function end(event) {
      if (!dragging) return;
      dragging = false;
      node.classList.remove('dragging');
      var handled = opts.onEnd && opts.onEnd(event.clientX, event.clientY) === true;
      if (!handled && opts.onSnap) opts.onSnap(posOf(node));
    }
    var docEnd = function (event) { if (dragging) end(event); };
    grip.addEventListener('pointerdown', start);
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
    document.addEventListener('pointerup', docEnd);
    document.addEventListener('pointercancel', docEnd);
    return {
      destroy: function () {
        grip.removeEventListener('pointerdown', start);
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', end);
        grip.removeEventListener('pointercancel', end);
        document.removeEventListener('pointerup', docEnd);
        document.removeEventListener('pointercancel', docEnd);
      }
    };
  }

  var dockState = { nodes: [], key: null };

  function dockItems() {
    var nav = config.dock.nav || [];
    return nav.map(function (item) {
      var label = escapeHtml(item.label || '');
      var ico = item.icon ? icon(item.icon, 16) : '';
      return '<a class="dock-nav-link' + (item.route ? '' : '') + '" href="' + escapeHtml(item.href || '#') +
        '"' + (item.route ? ' data-route="' + escapeHtml(item.route) + '"' : '') +
        ' data-tip="' + label + '" aria-label="' + label + '">' +
        '<span class="dock-nav-icon">' + ico + '</span>' +
        '<span class="dock-nav-label">' + label + '</span></a>';
    }).join('');
  }

  function toolItems() {
    var tools = config.dock.tools || [];
    var map = {
      search: ['dock-search', t('search'), 'search'],
      theme: ['dock-theme', t('theme'), 'theme'],
      lang: ['dock-lang', t('lang'), 'globe'],
      top: ['dock-top', t('top'), 'top'],
      annotate: ['dock-annotate', '批注', 'pen'],
      music: ['dock-music', '音乐', 'music']
    };
    return tools.map(function (name) {
      var spec = map[name];
      if (!spec) return '';
      var disabled = name === 'annotate' ? ' disabled' : '';
      return '<button class="dock-btn" id="' + spec[0] + '" type="button" aria-label="' + escapeHtml(spec[1]) +
        '" data-tip="' + escapeHtml(spec[1]) + '"' + disabled + '>' + icon(spec[2], 16) + '</button>';
    }).join('');
  }

  function createDock(id, kind, edge, innerHtml) {
    var node = el('div', {
      id: id,
      class: 'kz-dock kz-dock-' + kind + ' ' + (isVertical(edge) ? 'is-vertical' : 'is-horizontal'),
      role: 'toolbar',
      'aria-label': kind === 'nav' ? 'Navigation' : 'Quick actions'
    }, innerHtml);
    var shape = config.dock.shape === 'disk' ? 'disk' : 'pill';
    node.setAttribute('data-shape', shape);
    var height = Math.max(28, Number(config.dock.height) || 44);
    node.style.setProperty('--dock-h', height + 'px');
    node.style.setProperty('--dock-size', height + 'px');
    var margin = Math.max(0, Number(config.dock.margin) || 12);
    document.documentElement.style.setProperty('--dock-margin', margin + 'px');
    if (isVertical(edge)) node.style.width = height + 'px';
    else node.style.height = height + 'px';
    document.body.appendChild(node);
    applyEdge(node, edge, config.dock.offset);
    bindDrag(node, {
      getGrip: function () { return node; },
      onSnap: function (pos) {
        var state = readPos(dockState.key, { edge: config.dock.edge, offset: config.dock.offset });
        state.edge = pos.edge;
        state.offset = pos.offset;
        var deviceName = document.documentElement.getAttribute('data-device');
        if ((deviceName === 'phone' || deviceName === 'watch') && isVertical(state.edge)) state.edge = 'bottom';
        writePos(dockState.key, state);
        config.dock.edge = state.edge;
        config.dock.offset = state.offset;
        emit('fans:dock', { edge: state.edge, offset: state.offset });
        renderDocks();
      }
    });
    dockState.nodes.push(node);
    return node;
  }

  function renderDocks() {
    dockState.nodes.forEach(function (node) {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    dockState.nodes = [];
    if (!config.dock.enabled) return;
    if (document.getElementById('dock-taskbar')) return; // 使用页面自带的经典坞

    dockState.key = config.dock.storageKey;
    var state = readPos(dockState.key, { edge: config.dock.edge, offset: config.dock.offset });
    var edge = state.edge;
    var small = ['phone', 'watch'].indexOf(document.documentElement.getAttribute('data-device')) > -1;
    var grip = '<span class="dock-grip" aria-hidden="true">⋮⋮</span>';

    if (isVertical(edge) && config.dock.split && !small) {
      createDock('kz-dock-nav', 'nav', 'left', grip + dockItems());
      createDock('kz-dock-tool', 'tool', 'right', grip + toolItems());
    } else {
      var finalEdge = small && isVertical(edge) ? 'bottom' : edge;
      var main = createDock('kz-dock-main', 'main', finalEdge,
        grip + dockItems() + (dockItems() && toolItems() ? '<span class="dock-sep"></span>' : '') + toolItems());
      if (small) main.setAttribute('data-small', 'true');
    }
    highlightDockNav(window.location.hash.replace(/^#\/?/, '') || '/');
  }

  function currentFileName() {
    var p = window.location.pathname || '/';
    var name = p.split('/').pop();
    return name || 'index.html';
  }

  function highlightDockNav(path) {
    var file = currentFileName();
    document.querySelectorAll('.dock-nav-link').forEach(function (link) {
      var route = link.getAttribute('data-route');
      var href = link.getAttribute('href') || '';
      var active = false;

      // 多页面模式：href 指向真实 HTML 文件，按当前文件名高亮
      if (href && href.charAt(0) !== '#') {
        var linkFile = href.split('?')[0].split('#')[0].split('/').pop() || 'index.html';
        active = (linkFile === file) || (route && route === file);
        // 目录根路径等同于 index.html
        if (!active && (file === '' || file === '/') && linkFile === 'index.html') active = true;
      }
      // 单页 hash 路由模式
      else if (route) {
        active = (route === '/' && (path === '/' || path === '')) || path === route || path.indexOf(route + '/') === 0;
      } else if (href.charAt(0) === '#') {
        active = href === '#' + path || href === '#' + (path === '/' ? 'top' : path);
      }
      link.classList.toggle('active', active);
    });
  }

  function initDockEvents() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('.dock-nav-link');
      if (!link) return;
      highlightDockNav(link.getAttribute('data-route') || (link.getAttribute('href') || '').replace('#', ''));
    });
    document.addEventListener('click', function (event) {
      var btn = event.target.closest && event.target.closest('.dock-btn');
      if (!btn) return;
      var id = btn.id;
      if (id === 'dock-theme') theme.cycle();
      else if (id === 'dock-top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else if (id === 'dock-search') emit('fans:search', { query: '' });
      else if (id === 'dock-lang') emit('fans:lang', {});
      else if (id === 'dock-annotate') emit('fans:annotate', {});
      else if (id === 'dock-music') emit('fans:music', {});
    });
    on('fans:dock-command', function (detail) {
      var state = readPos(dockState.key, { edge: config.dock.edge, offset: config.dock.offset });
      if (detail.action === 'snap' && EDGES.indexOf(detail.edge) > -1) state.edge = detail.edge;
      else if (detail.action === 'combine') state.edge = 'bottom';
      else if (detail.action === 'split') state.edge = 'left';
      else return;
      writePos(dockState.key, state);
      config.dock.edge = state.edge;
      renderDocks();
    });
    // 滚动自动隐藏任务栏
    if (config.dock.autoHide) {
      var lastY = window.scrollY;
      var hideTimer = null;
      window.addEventListener('scroll', function () {
        var y = window.scrollY;
        var goingDown = y > lastY;
        lastY = y;
        dockState.nodes.forEach(function (node) {
          node.classList.toggle('fans-auto-hidden', goingDown && y > 120);
        });
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(function () {
          dockState.nodes.forEach(function (node) { node.classList.remove('fans-auto-hidden'); });
        }, 900);
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------
     经典坞（页面自带 #dock-taskbar）
     ------------------------------------------------------------------ */
  function initClassicDock() {
    var bar = document.getElementById('dock-taskbar');
    var handle = document.getElementById('dock-handle');
    if (!bar || !handle) return false;

    var content = document.getElementById('dock-content');
    var contacts = config.dock.contacts || (config.team && config.team.contacts) || [];
    var contactHtml = contacts.map(function (item) {
      var type = item.type || 'github';
      return '<a href="' + escapeHtml(item.url) + '" target="' + (String(item.url).indexOf('mailto:') === 0 ? '_self' : '_blank') +
        '" rel="noopener noreferrer" aria-label="' + escapeHtml(item.label) + '" title="' + escapeHtml(item.label) +
        '" data-tip="' + escapeHtml(item.label) + '">' + icon(type, 15) +
        '<span class="dock-contact-label">' + escapeHtml(item.label) + '</span></a>';
    }).join('');

    var nav = config.dock.nav || [];
    content.innerHTML =
      '<a href="#top" data-no-confirm class="brand-mini" aria-label="' + t('top') + '" data-tip="' + t('top') + '">' +
      '<span class="brand-mini-mark" aria-hidden="true">' + icon('top', 16) + '</span></a>' +
      '<nav class="dock-nav" aria-label="主导航"><span class="dock-nav-indicator" aria-hidden="true"></span>' +
      nav.map(function (item) {
        var label = escapeHtml(item.label || '');
        return '<a href="' + escapeHtml(item.href || '#') + '" data-no-confirm data-nav="' + escapeHtml(item.route || item.href || '') +
          '" data-tip="' + label + '">' + (item.icon ? icon(item.icon, 15) : '') + '<span>' + label + '</span></a>';
      }).join('') +
      '</nav><div class="dock-contacts">' + contactHtml + '</div>';

    var storageKey = 'fansui-dock-side';
    var sides = EDGES;
    function applySide(side) {
      if (sides.indexOf(side) === -1) side = 'bottom';
      bar.setAttribute('data-side', side);
      bar.style.left = ''; bar.style.top = ''; bar.style.right = ''; bar.style.bottom = ''; bar.style.transform = '';
      document.body.setAttribute('data-dock', side);
      safeSet(storageKey, side);
      emit('fans:dock', { edge: side });
      if (dockState.key) writePos(dockState.key, { edge: side, offset: config.dock.offset });
    }
    applySide(safeGet(storageKey) || config.dock.edge);

    var drag = null, suppressClick = false;
    function onMove(event) {
      if (!drag) return;
      bar.style.left = clamp(event.clientX - drag.x, 0, window.innerWidth - bar.offsetWidth) + 'px';
      bar.style.top = clamp(event.clientY - drag.y, 0, window.innerHeight - bar.offsetHeight) + 'px';
    }
    function onEnd() {
      if (!drag) return;
      var rect = bar.getBoundingClientRect();
      var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      var distances = { left: cx, right: window.innerWidth - cx, top: cy, bottom: window.innerHeight - cy };
      var side = sides.reduce(function (best, cur) { return distances[cur] < distances[best] ? cur : best; });
      drag = null;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onEnd);
      document.removeEventListener('pointercancel', onEnd);
      bar.classList.remove('is-dragging');
      suppressClick = true;
      applySide(side);
    }
    handle.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      var rect = bar.getBoundingClientRect();
      drag = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      bar.classList.add('is-dragging');
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onEnd);
      document.addEventListener('pointercancel', onEnd);
      event.preventDefault();
    });
    document.addEventListener('click', function (event) {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    handle.addEventListener('keydown', function (event) {
      var map = { ArrowUp: 'top', ArrowRight: 'right', ArrowDown: 'bottom', ArrowLeft: 'left' };
      if (map[event.key]) { event.preventDefault(); applySide(map[event.key]); }
    });
    on('fans:dock-command', function (detail) {
      if (detail.action === 'snap') applySide(detail.edge);
      else if (detail.action === 'combine') applySide('bottom');
      else if (detail.action === 'split') applySide('left');
    });

    if (config.navIndicator.enabled) initNavIndicator(bar.querySelector('.dock-nav'));
    return true;
  }

  function initNavIndicator(nav) {
    var indicator = nav && nav.querySelector('.dock-nav-indicator');
    if (!nav || !indicator) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-nav]'));
    if (!links.length) return;
    function moveTo(link) {
      if (!link) { indicator.style.opacity = '0'; return; }
      indicator.style.opacity = '1';
      indicator.style.width = link.offsetWidth + 'px';
      indicator.style.height = link.offsetHeight + 'px';
      indicator.style.transform = 'translate(' + link.offsetLeft + 'px, ' + link.offsetTop + 'px)';
    }
    function sync() {
      var probe = window.scrollY + 160;
      var active = null;
      links.forEach(function (link) {
        var section = document.getElementById(link.getAttribute('data-nav'));
        if (section && section.offsetTop <= probe) active = link;
      });
      links.forEach(function (link) { link.classList.toggle('is-active', link === active); });
      moveTo(active);
    }
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        links.forEach(function (item) { item.classList.toggle('is-active', item === link); });
        moveTo(link);
      });
    });
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    window.addEventListener('load', sync);
    sync();
  }

  /* ------------------------------------------------------------------
     全局右键菜单
     ------------------------------------------------------------------ */
  var menuEl = null;
  var menuBuilders = [];

  function ensureMenu() {
    if (menuEl) return menuEl;
    menuEl = el('div', { id: 'ctx-menu', class: 'ctx-menu glass-surface', role: 'menu' });
    document.body.appendChild(menuEl);
    menuEl.addEventListener('click', function (event) {
      var btn = event.target.closest && event.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      var payload = decodeURIComponent(btn.getAttribute('data-payload') || '');
      hideMenu();
      runAction(act, payload);
    });
    return menuEl;
  }
  function hideMenu() {
    if (menuEl) { menuEl.classList.remove('is-open'); menuEl.replaceChildren(); }
  }
  function ellipsis(text, max) {
    return text.length > max ? text.slice(0, max) + '…' : text;
  }
  function ctxItem(act, label, ico, payload, tone) {
    return '<button type="button" class="ctx-item" role="menuitem" data-act="' + escapeHtml(act) +
      '" data-payload="' + encodeURIComponent(payload || '') + '"' +
      (tone ? ' data-tone="' + escapeHtml(tone) + '"' : '') + '>' + icon(ico, 16) +
      '<span>' + escapeHtml(label) + '</span></button>';
  }
  function ctxLabel(text) { return '<div class="ctx-label">' + escapeHtml(text) + '</div>'; }
  function ctxSep() { return '<div class="ctx-sep"></div>'; }
  function ctxSideIcon(side) {
    var lines = {
      top: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
      right: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>',
      bottom: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18"/>',
      left: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>'
    };
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + lines[side] + '</svg>';
  }
  function ctxSideItem(side) {
    var labels = { top: t('snapTop'), right: t('snapRight'), bottom: t('snapBottom'), left: t('snapLeft') };
    return '<button type="button" class="ctx-item" role="menuitem" data-act="dockSnap" data-payload="' +
      encodeURIComponent(side) + '">' + ctxSideIcon(side) + '<span>' + escapeHtml(labels[side]) + '</span></button>';
  }

  function menuContext(event) {
    var target = event.target;
    var selectionText = (window.getSelection() && window.getSelection().toString() || '').trim();
    return {
      target: target,
      selection: selectionText,
      link: target.closest && target.closest('a[href]'),
      image: target.closest && target.closest('img[src]'),
      editable: target.closest && target.closest('input, textarea, [contenteditable="true"]'),
      dock: target.closest && (target.closest('.kz-dock') || target.closest('#dock-taskbar'))
    };
  }

  /** 内置菜单项：既用于默认菜单，也用于 JSON 中的 { type: 'builtin', name } */
  function builtinItem(name, ctx) {
    switch (name) {
      case 'back': return ctxItem('back', t('back'), 'arrowLeft');
      case 'forward': return ctxItem('forward', t('forward'), 'arrowRight');
      case 'reload': return ctxItem('reload', t('reload'), 'reload');
      case 'theme': return ctxItem('theme', t('theme'), 'palette');
      case 'lang': return ctxItem('lang', t('lang'), 'globe');
      case 'top': return ctxItem('top', t('top'), 'arrowUp');
      case 'print': return ctxItem('print', t('print'), 'print');
      case 'copy': return ctxItem('copy', t('copy'), 'copy', ctx.selection);
      case 'search': return ctx.selection ? ctxItem('search', t('search'), 'search', ctx.selection) : '';
      case 'copyLink': return ctx.link ? ctxItem('copyLink', t('copyLink'), 'link', ctx.link.href) : '';
      case 'openLink': return ctx.link ? ctxItem('openLink', t('openLink'), 'external', ctx.link.href) : '';
      case 'copyImage': return ctx.image ? ctxItem('copyLink', t('copyImage'), 'copy', ctx.image.src) : '';
      case 'openImage': return ctx.image ? ctxItem('openLink', t('openImage'), 'external', ctx.image.src) : '';
      case 'cut': return ctxItem('cut', t('copy'), 'copy');
      case 'selectAll': return ctxItem('selectAll', t('copy'), 'check');
      case 'dockSnapTop': return ctxSideItem('top');
      case 'dockSnapRight': return ctxSideItem('right');
      case 'dockSnapBottom': return ctxSideItem('bottom');
      case 'dockSnapLeft': return ctxSideItem('left');
      case 'dockCombine': return ctxItem('dockCombine', t('combine'), 'layers');
      case 'dockSplit': return ctxItem('dockSplit', t('split'), 'menu');
      case 'sep': return ctxSep();
      default: return '';
    }
  }

  /** JSON 菜单项：{ label, icon, action, value, target, when, tone, detail } */
  function jsonItem(item, ctx) {
    if (!item || typeof item !== 'object') return '';
    if (item.type === 'separator' || item.sep) return ctxSep();
    if (item.type === 'label') return ctxLabel(String(item.label || item.text || ''));

    var when = item.when;
    if (when && when !== 'always') {
      var kind = ctx.dock ? 'dock' : ctx.editable ? 'editable' : ctx.link ? 'link' : ctx.image ? 'image' : ctx.selection ? 'selection' : 'page';
      var allowed = Array.isArray(when) ? when : [when];
      if (allowed.indexOf(kind) === -1) return '';
    }

    var act = item.action || 'emit';
    var label = item.label || item.text || act;
    var value = item.value == null ? '' : String(item.value);
    var payload = value;
    if (item.target || item.fn || item.detail) {
      payload = JSON.stringify({ value: value, target: item.target || '', fn: item.fn || '', detail: item.detail || {} });
    }
    return ctxItem(act, label, item.icon || 'link', payload, item.tone);
  }

  function builtinItems(ctx) {
    var items = [];
    if (ctx.dock) {
      items.push(ctxLabel(t('dock')));
      items.push(builtinItem('dockSnapTop', ctx), builtinItem('dockSnapBottom', ctx),
        builtinItem('dockSnapLeft', ctx), builtinItem('dockSnapRight', ctx), ctxSep());
      items.push(builtinItem('dockCombine', ctx), builtinItem('dockSplit', ctx));
    } else if (ctx.editable) {
      items.push(ctxLabel(t('input')), builtinItem('cut', ctx), builtinItem('copy', ctx), builtinItem('selectAll', ctx), ctxSep());
    } else if (ctx.link) {
      items.push(ctxLabel(t('link')), builtinItem('copyLink', ctx), builtinItem('openLink', ctx), ctxSep());
    } else if (ctx.image) {
      items.push(ctxLabel(t('image')), builtinItem('copyImage', ctx), builtinItem('openImage', ctx), ctxSep());
    } else if (ctx.selection) {
      items.push(ctxLabel(t('selection') + '：' + ellipsis(ctx.selection, 16)), builtinItem('copy', ctx), builtinItem('search', ctx), ctxSep());
    } else {
      items.push(ctxLabel(t('page')));
    }
    ['back', 'forward', 'reload', 'sep', 'theme', 'lang', 'top', 'print'].forEach(function (name) {
      items.push(builtinItem(name, ctx));
    });
    return items;
  }

  function buildItems(event) {
    var ctx = menuContext(event);
    var items = [];
    var cm = config.contextMenu || {};
    var custom = Array.isArray(cm.items) && cm.items.length ? cm.items : null;

    if (custom) {
      custom.forEach(function (item) {
        if (!item) return;
        if (item.type === 'builtin') items.push(builtinItem(item.name, ctx));
        else items.push(jsonItem(item, ctx));
      });
      if (cm.builtin) items.push(ctxSep(), builtinItem('back', ctx), builtinItem('forward', ctx),
        builtinItem('reload', ctx), builtinItem('theme', ctx), builtinItem('top', ctx));
    } else {
      items = builtinItems(ctx);
    }

    menuBuilders.forEach(function (builder) {
      try {
        var extra = builder(event, { link: ctx.link, image: ctx.image, selection: ctx.selection });
        if (extra) items.push(extra);
      } catch (e) { /* ignore */ }
    });
    return items.join('');
  }

  function parsePayload(raw) {
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && 'value' in parsed) return parsed;
    } catch (e) { /* ignore */ }
    return { value: raw };
  }

  function runAction(act, payload) {
    var data = parsePayload(payload);
    var value = data.value;
    switch (act) {
      case 'copy': case 'copyLink': copyText(value).catch(function () {}); break;
      case 'openLink':
      case 'open': window.open(value, data.target || '_blank', 'noopener,noreferrer'); break;
      case 'link':
        if (data.target === '_blank') window.open(value, '_blank', 'noopener,noreferrer');
        else window.location.href = value;
        break;
      case 'cut': try { document.execCommand('cut'); } catch (e) {} break;
      case 'selectAll': try { document.execCommand('selectAll'); } catch (e) {} break;
      case 'search': emit('fans:search', { query: value }); break;
      case 'back': history.back(); break;
      case 'forward': history.forward(); break;
      case 'reload': location.reload(); break;
      case 'theme':
        if (THEMES.indexOf(value) > -1) theme.set(value); else theme.cycle();
        break;
      case 'lang': emit('fans:lang', data.detail || {}); break;
      case 'top': window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      case 'print': window.print(); break;
      case 'dock': emit('fans:dock-command', { action: 'snap', edge: value }); break;
      case 'dockSnap': emit('fans:dock-command', { action: 'snap', edge: value }); break;
      case 'dockCombine': emit('fans:dock-command', { action: 'combine' }); break;
      case 'dockSplit': emit('fans:dock-command', { action: 'split' }); break;
      case 'emit': emit(value, data.detail || {}); break;
      case 'fn': {
        var fnName = data.fn || value;
        var fn = String(fnName).split('.').reduce(function (obj, key) { return obj && obj[key]; }, window);
        if (typeof fn === 'function') fn(data.detail || {});
        break;
      }
      case 'confirm':
        confirmDialog(value || t('confirmTitle')).then(function (ok) {
          if (ok) emit('fans:menu-action', { action: 'confirm', payload: value });
        });
        break;
      default: emit('fans:menu-action', { action: act, payload: value, detail: data.detail || {} }); break;
    }
  }

  var contextMenu = {
    init: function () {
      if (!config.contextMenu.enabled) return;
      document.addEventListener('contextmenu', function (event) {
        event.preventDefault();
        var menu = ensureMenu();
        menu.innerHTML = buildItems(event);
        menu.classList.add('is-open');
        var rect = menu.getBoundingClientRect();
        var x = event.clientX, y = event.clientY;
        if (x + rect.width > window.innerWidth - 8) x = Math.max(8, x - rect.width);
        if (y + rect.height > window.innerHeight - 8) y = Math.max(8, y - rect.height);
        menu.style.left = Math.max(8, x) + 'px';
        menu.style.top = Math.max(8, y) + 'px';
      });
      document.addEventListener('pointerdown', function (event) {
        if (menuEl && menuEl.classList.contains('is-open') && !menuEl.contains(event.target)) hideMenu();
      }, true);
      document.addEventListener('keydown', function (event) { if (event.key === 'Escape') hideMenu(); });
      window.addEventListener('scroll', hideMenu, true);
      window.addEventListener('resize', hideMenu);
    },
    hide: hideMenu,
    register: function (builder) {
      if (typeof builder === 'function') menuBuilders.push(builder);
      return function () { menuBuilders = menuBuilders.filter(function (fn) { return fn !== builder; }); };
    }
  };

  /* ------------------------------------------------------------------
     确认弹窗 / 外链跳转确认
     ------------------------------------------------------------------ */
  var confirmEl = null;
  var confirmResolve = null;

  function settleConfirm(value) {
    if (!confirmEl || !confirmResolve) return;
    confirmEl.hidden = true;
    if (confirmEl._onKey) {
      document.removeEventListener('keydown', confirmEl._onKey);
      confirmEl._onKey = null;
    }
    var resolve = confirmResolve;
    confirmResolve = null;
    resolve(value);
  }

  function confirmDialog(message, options) {
    options = options || {};
    var title = options.title || t('confirmTitle');
    var okText = options.okText || t('confirmOk');
    var cancelText = options.cancelText || t('confirmCancel');

    if (!confirmEl) {
      confirmEl = el('div', { class: 'glass-confirm', hidden: '' });
      confirmEl.innerHTML =
        '<div class="glass-confirm-box glass-surface" role="alertdialog" aria-modal="true" aria-labelledby="fans-confirm-title" aria-describedby="fans-confirm-msg">' +
        '<h3 class="glass-confirm-title" id="fans-confirm-title"></h3>' +
        '<p class="glass-confirm-msg" id="fans-confirm-msg"></p>' +
        '<div class="glass-confirm-actions"><button type="button" data-role="cancel"></button>' +
        '<button type="button" data-role="ok"></button></div></div>';
      document.body.appendChild(confirmEl);
      confirmEl.querySelector('[data-role="cancel"]').addEventListener('click', function () { settleConfirm(false); });
      confirmEl.querySelector('[data-role="ok"]').addEventListener('click', function () { settleConfirm(true); });
      confirmEl.addEventListener('pointerdown', function (event) { if (event.target === confirmEl) settleConfirm(false); });
    }
    confirmEl.querySelector('#fans-confirm-title').textContent = title;
    confirmEl.querySelector('#fans-confirm-msg').textContent = message;
    confirmEl.querySelector('[data-role="cancel"]').textContent = cancelText;
    confirmEl.querySelector('[data-role="ok"]').textContent = okText;
    confirmEl.hidden = false;

    return new Promise(function (resolve) {
      confirmResolve = resolve;
      var okBtn = confirmEl.querySelector('[data-role="ok"]');
      okBtn.focus();
      var onKey = function (event) {
        if (event.key === 'Escape') { event.preventDefault(); settleConfirm(false); }
        else if (event.key === 'Enter') { event.preventDefault(); settleConfirm(true); }
      };
      confirmEl._onKey = onKey;
      document.addEventListener('keydown', onKey);
    });
  }

  function initExternalConfirm() {
    var settings = config.externalConfirm;
    if (!settings || !settings.enabled) return;
    var seconds = Math.max(1, Number(settings.seconds) || 5);
    var overlay = el('div', {
      id: 'external-confirm', class: 'dialog-overlay hidden', role: 'dialog', 'aria-modal': 'true',
      'aria-labelledby': 'external-confirm-title'
    });
    overlay.innerHTML =
      '<div class="dialog-panel"><div class="dialog-top"><div>' +
      '<h2 class="dialog-title" id="external-confirm-title">' + escapeHtml(t('leaveTitle')) + '</h2>' +
      '<p class="dialog-desc">外部链接将在 <span id="external-countdown" class="dialog-count" aria-live="polite">' + seconds + '</span> 秒后打开，请确认这是你信任的网站。</p>' +
      '</div><button type="button" class="dialog-close" id="external-close" aria-label="' + escapeHtml(t('close')) + '">✕</button></div>' +
      '<p class="dialog-url" id="external-url"></p>' +
      '<div class="dialog-progress"><div class="dialog-progress-bar" id="external-progress" style="transform:scaleX(1)"></div></div>' +
      '<div class="dialog-actions"><button type="button" class="btn btn-ghost" id="external-cancel">' + escapeHtml(t('leaveCancel')) + '</button>' +
      '<button type="button" class="btn btn-primary" id="external-continue">' + escapeHtml(t('leaveOk')) + '</button></div></div>';
    document.body.appendChild(overlay);

    var countdownEl = overlay.querySelector('#external-countdown');
    var urlEl = overlay.querySelector('#external-url');
    var progressEl = overlay.querySelector('#external-progress');
    var cancelBtn = overlay.querySelector('#external-cancel');
    var continueBtn = overlay.querySelector('#external-continue');
    var closeBtn = overlay.querySelector('#external-close');
    var timer = null, remaining = seconds, pendingUrl = '', lastFocused = null;

    function clearTimer() { if (timer !== null) { window.clearInterval(timer); timer = null; } }
    function resetProgress() {
      progressEl.style.transition = 'none';
      progressEl.style.transform = 'scaleX(1)';
      void progressEl.offsetWidth;
      progressEl.style.transition = '';
    }
    function hide() {
      clearTimer();
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
      pendingUrl = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }
    function go() {
      if (!pendingUrl) return;
      var url = pendingUrl;
      clearTimer();
      pendingUrl = '';
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
      window.location.href = url;
    }
    function tick() {
      remaining -= 1;
      countdownEl.textContent = String(Math.max(remaining, 0));
      progressEl.style.transform = 'scaleX(' + Math.max(remaining, 0) / seconds + ')';
      if (remaining <= 0) go();
    }
    function show(url, anchor) {
      clearTimer();
      pendingUrl = url;
      lastFocused = anchor || document.activeElement;
      remaining = seconds;
      countdownEl.textContent = String(remaining);
      urlEl.textContent = url;
      resetProgress();
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');
      cancelBtn.focus();
      timer = window.setInterval(tick, 1000);
    }
    function isExternal(url) {
      if (url.protocol === 'mailto:') return true;
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
      return url.origin !== window.location.origin;
    }
    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var anchor = event.target.closest && event.target.closest('a[href]');
      if (!anchor || anchor.hasAttribute('data-no-confirm')) return;
      var url = new URL(anchor.href, window.location.href);
      if (!isExternal(url)) return;
      event.preventDefault();
      show(url.href, anchor);
    });
    cancelBtn.addEventListener('click', hide);
    if (closeBtn) closeBtn.addEventListener('click', hide);
    continueBtn.addEventListener('click', go);
    overlay.addEventListener('click', function (event) { if (event.target === overlay) hide(); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !overlay.classList.contains('hidden')) hide();
    });
  }

  /* ------------------------------------------------------------------
     Cookie 同意
     ------------------------------------------------------------------ */
  var COOKIE_KEY = 'fansui-cookie-consent';
  var COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
  var DEFAULT_CONSENT = { necessary: true, prefs: false, storage: false };
  var bannerEl = null, modalEl = null;

  function getConsent() {
    var raw = null;
    try {
      var part = document.cookie.split('; ').find(function (c) { return c.indexOf(COOKIE_KEY + '=') === 0; });
      raw = part ? decodeURIComponent(part.slice(COOKIE_KEY.length + 1)) : null;
    } catch (e) { /* ignore */ }
    if (raw === 'all') return { necessary: true, prefs: true, storage: true };
    if (raw === 'necessary') return { necessary: true, prefs: false, storage: false };
    try {
      var data = JSON.parse(raw);
      return { necessary: true, prefs: Boolean(data.prefs), storage: Boolean(data.storage) };
    } catch (e) { return null; }
  }
  function writeConsent(consent) {
    var value = consent.prefs && consent.storage ? 'all'
      : !consent.prefs && !consent.storage ? 'necessary'
        : JSON.stringify({ prefs: consent.prefs, storage: consent.storage });
    try { document.cookie = COOKIE_KEY + '=' + encodeURIComponent(value) + '; Max-Age=' + COOKIE_MAX_AGE + '; Path=/; SameSite=Lax'; }
    catch (e) { /* ignore */ }
  }
  function canUse(category) {
    var consent = getConsent();
    if (!consent) return category === 'necessary';
    return Boolean(consent[category]);
  }
  function chooseConsent(consent) {
    writeConsent(consent);
    if (bannerEl) { bannerEl.remove(); bannerEl = null; }
    if (modalEl) { modalEl.hidden = true; }
    emit('fans:cookie', consent);
  }
  function ensureBanner() {
    if (bannerEl) return bannerEl;
    bannerEl = el('div', { class: 'cookie-banner glass-surface', role: 'dialog', 'aria-label': t('cookieTitle') });
    bannerEl.innerHTML =
      '<div class="cookie-banner-icon">' + icon('info', 22) + '</div>' +
      '<div class="cookie-banner-body"><strong class="cookie-banner-title">' + escapeHtml(t('cookieTitle')) + '</strong>' +
      '<p class="cookie-banner-desc">' + escapeHtml(t('cookieDesc')) + '</p></div>' +
      '<div class="cookie-banner-actions">' +
      '<button type="button" class="cookie-btn" data-act="necessary">' + escapeHtml(t('onlyNecessary')) + '</button>' +
      '<button type="button" class="cookie-btn" data-act="customize">' + escapeHtml(t('customize')) + '</button>' +
      '<button type="button" class="cookie-btn cookie-btn-primary" data-act="all">' + escapeHtml(t('acceptAll')) + '</button></div>';
    bannerEl.addEventListener('click', function (event) {
      var btn = event.target.closest && event.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'all') chooseConsent({ necessary: true, prefs: true, storage: true });
      else if (act === 'necessary') chooseConsent({ necessary: true, prefs: false, storage: false });
      else if (act === 'customize') cookieConsent.openSettings();
    });
    document.body.appendChild(bannerEl);
    return bannerEl;
  }
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = el('div', { class: 'cookie-modal', hidden: '' });
    modalEl.innerHTML =
      '<div class="cookie-modal-box glass-surface" role="dialog" aria-modal="true" aria-labelledby="fans-cookie-title">' +
      '<header class="cookie-modal-head"><strong id="fans-cookie-title">' + escapeHtml(t('cookieSettings')) + '</strong>' +
      '<button type="button" class="cookie-modal-close" data-act="close" aria-label="' + escapeHtml(t('close')) + '">' + icon('close', 18) + '</button></header>' +
      '<p class="cookie-modal-desc">' + escapeHtml(t('cookieDesc')) + '</p>' +
      '<div class="cookie-modal-rows">' +
      '<label class="cookie-row"><span class="cookie-row-main"><strong>' + escapeHtml(t('necessary')) + '</strong><small>' + escapeHtml(t('necessaryDesc')) + '</small></span><input type="checkbox" data-cat="necessary" checked disabled></label>' +
      '<label class="cookie-row"><span class="cookie-row-main"><strong>' + escapeHtml(t('prefs')) + '</strong><small>' + escapeHtml(t('prefsDesc')) + '</small></span><input type="checkbox" data-cat="prefs"></label>' +
      '<label class="cookie-row"><span class="cookie-row-main"><strong>' + escapeHtml(t('storage')) + '</strong><small>' + escapeHtml(t('storageDesc')) + '</small></span><input type="checkbox" data-cat="storage"></label>' +
      '</div><div class="cookie-modal-actions">' +
      '<button type="button" class="cookie-btn" data-act="necessary">' + escapeHtml(t('onlyNecessary')) + '</button>' +
      '<button type="button" class="cookie-btn cookie-btn-primary" data-act="save">' + escapeHtml(t('save')) + '</button></div></div>';
    document.body.appendChild(modalEl);
    modalEl.addEventListener('click', function (event) {
      if (event.target === modalEl) { modalEl.hidden = true; return; }
      var btn = event.target.closest && event.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'close') modalEl.hidden = true;
      else if (act === 'necessary') chooseConsent({ necessary: true, prefs: false, storage: false });
      else if (act === 'save') chooseConsent({
        necessary: true,
        prefs: modalEl.querySelector('[data-cat="prefs"]').checked,
        storage: modalEl.querySelector('[data-cat="storage"]').checked
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modalEl && !modalEl.hidden) modalEl.hidden = true;
    });
    return modalEl;
  }

  var cookieConsent = {
    get: getConsent,
    canUse: canUse,
    reset: function () { writeConsent(DEFAULT_CONSENT); },
    openSettings: function () {
      var modal = ensureModal();
      var consent = getConsent() || DEFAULT_CONSENT;
      modal.querySelector('[data-cat="prefs"]').checked = consent.prefs;
      modal.querySelector('[data-cat="storage"]').checked = consent.storage;
      modal.hidden = false;
    },
    init: function () {
      if (!config.cookie.enabled) return;
      if (!getConsent()) ensureBanner().classList.add('is-open');
    }
  };

  /* ------------------------------------------------------------------
     页面导航：顶部玻璃导航 / 页内目录 / 面包屑（JSON 配置驱动）
     ------------------------------------------------------------------ */
  var pageNavState = { navLinks: [], tocLinks: [] };

  function fnSlug(text, index) {
    var base = String(text || '').trim().toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\u4e00-\u9fa5-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    return base || ('section-' + index);
  }

  function initPageNav(rebuild) {
    var navCfg = config.pageNav || {};
    if (!navCfg.enabled) return;

    if (rebuild) {
      document.querySelectorAll('.fn-toc, .fn-crumb').forEach(function (node) {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
      document.body.classList.remove('fans-has-toc', 'fans-toc-collapsed');
    }
    pageNavState.navLinks = [];
    pageNavState.tocLinks = [];

    /* 导航合并进悬浮任务栏：不再渲染固定顶栏 */
    if ((navCfg.links || []).length && !(config.dock.nav || []).length) {
      config.dock.nav = navCfg.links.slice();
    }

    /* 面包屑 */
    if (navCfg.breadcrumb && (navCfg.breadcrumbs || []).length) {
      var crumbs = navCfg.breadcrumbs.map(function (item, i, arr) {
        var last = i === arr.length - 1;
        var label = escapeHtml(item.label || '');
        return last
          ? '<span class="fn-crumb-current">' + label + '</span>'
          : '<a href="' + escapeHtml(item.href || '#') + '">' + label + '</a><span class="fn-crumb-sep">/</span>';
      }).join('');
      var crumbEl = el('nav', { class: 'fn-crumb', 'aria-label': '面包屑' }, crumbs);
      var main = document.querySelector('.site-main, main, #app') || document.body;
      main.insertBefore(crumbEl, main.firstChild);
    }

    /* 页内目录 */
    if (navCfg.toc) {
      var scope = document.querySelector(navCfg.tocTarget || '.site-main, main, article') || document.body;
      var headings = Array.prototype.slice.call(scope.querySelectorAll(navCfg.tocSelector || 'h2, h3'));
      if (headings.length) {
        var toc = el('nav', { class: 'fn-toc', 'aria-label': '本页目录' });
        var collapsed = navCfg.tocCollapsed || safeGet('fansui-toc-collapsed') === '1';
        if (collapsed) {
          toc.classList.add('collapsed');
          document.body.classList.add('fans-toc-collapsed');
        }
        var toggle = el('button', {
          type: 'button', class: 'fn-toc-toggle', 'aria-label': '展开或收起目录'
        }, collapsed ? '›' : '‹');
        toc.appendChild(toggle);
        toc.appendChild(el('div', { class: 'fn-toc-title' }, '<span>' + escapeHtml(navCfg.tocTitle || '本页目录') + '</span>'));
        headings.forEach(function (heading, i) {
          if (!heading.id) heading.id = fnSlug(heading.textContent, i);
          var level = heading.tagName.toLowerCase().replace('h', '') || '2';
          toc.appendChild(el('a', {
            class: 'fn-toc-link', href: '#' + escapeHtml(heading.id), 'data-level': level
          }, escapeHtml(heading.textContent.trim())));
        });
        toggle.addEventListener('click', function () {
          var isCollapsed = toc.classList.toggle('collapsed');
          toggle.textContent = isCollapsed ? '›' : '‹';
          document.body.classList.toggle('fans-toc-collapsed', isCollapsed);
          safeSet('fansui-toc-collapsed', isCollapsed ? '1' : '0');
        });
        document.body.appendChild(toc);
        document.body.classList.add('fans-has-toc');
        pageNavState.tocLinks = Array.prototype.slice.call(toc.querySelectorAll('.fn-toc-link'));
      }
    }
    syncPageNav();
  }

  function syncPageNav() {
    var hash = window.location.hash.replace(/^#\/?/, '');
    var path = window.location.pathname.replace(/\/+$/, '') || '/';
    pageNavState.navLinks.forEach(function (link) {
      var match = link.getAttribute('data-match');
      var href = link.getAttribute('href') || '';
      var active = match
        ? (match === hash || match === path || path.indexOf(match) > -1)
        : (href === '#' + hash || (hash === '' && (href === '#' || href === '#top')));
      link.classList.toggle('is-active', active);
    });
    if (!pageNavState.tocLinks.length) return;
    var best = pageNavState.tocLinks[0];
    var probe = window.scrollY + 160;
    pageNavState.tocLinks.forEach(function (link) {
      var target = document.getElementById(link.getAttribute('href').slice(1));
      if (target && target.offsetTop <= probe) best = link;
    });
    pageNavState.tocLinks.forEach(function (link) { link.classList.toggle('is-active', link === best); });
  }

  /** 从远端 JSON 加载配置（CDN 场景：<html data-fans-config="...">） */
  function loadConfig(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('[FansUI] 配置加载失败: HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      deepMerge(config, data);
      deepMerge(labels, config.labels || {});
      applyVisualConfig();
      renderHub();
      initPageNav(true);
      renderDocks();
      syncPageNav();
      if (config.router.enabled) router.start();
      emit('fans:config', config);
      return config;
    });
  }

  /* ------------------------------------------------------------------
     Hub 门户渲染
     ------------------------------------------------------------------ */
  var STATUS_COLORS = { online: '#22c55e', building: '#f59e0b', planned: '#52525b' };

  function renderHub() {
    var team = config.team || {};
    var members = config.members || [];
    var products = config.products || [];

    var membersEl = document.getElementById('members-grid');
    if (membersEl && members.length) {
      membersEl.innerHTML = members.map(function (member) {
        var avatar = member.avatarUrl
          ? '<img src="' + escapeHtml(member.avatarUrl) + '" alt="' + escapeHtml(member.name) + '" class="w-9 h-9 rounded-full object-cover border border-borderSubtle shrink-0">'
          : '<div class="w-9 h-9 rounded-full bg-zinc-900 border border-borderSubtle flex items-center justify-center text-sm font-medium text-zinc-200 shrink-0">' + escapeHtml(member.initials || (member.name || '').slice(0, 1)) + '</div>';
        var tags = (member.tags || []).map(function (tag) {
          return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs text-zinc-300 bg-zinc-900/90 border border-borderSubtle">' + escapeHtml(tag) + '</span>';
        }).join('');
        return '<a href="' + escapeHtml(member.blogUrl || '#') + '" target="_blank" rel="noopener noreferrer" class="group block p-5 rounded-xl bg-surface border border-borderSubtle hover:bg-surfaceHover hover:border-borderHover transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-sky-400/50">' +
          '<div class="flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0">' + avatar +
          '<h3 class="text-base font-medium text-zinc-100 group-hover:text-white truncate">' + escapeHtml(member.name) + '</h3></div>' +
          '<span class="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 group-hover:text-sky-300 shrink-0 transition-colors duration-150">' +
          '<span>' + escapeHtml(member.blogLabel || 'Blog') + '</span><span class="inline-block transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true">↗</span></span></div>' +
          '<p class="mt-3 text-sm text-zinc-400 leading-relaxed">' + escapeHtml(member.bio) + '</p>' +
          '<div class="mt-4 flex flex-wrap gap-1.5">' + tags + '</div></a>';
      }).join('');
    }

    var productsEl = document.getElementById('products-grid');
    if (productsEl && products.length) {
      productsEl.innerHTML = products.map(function (product) {
        var hasUrl = Boolean(product.url && String(product.url).trim());
        var color = STATUS_COLORS[product.status] || STATUS_COLORS.planned;
        var content =
          '<div class="flex items-start justify-between gap-3"><div class="flex items-center gap-2.5 min-w-0">' +
          '<span class="status-dot" style="background-color:' + escapeHtml(color) + '" title="' + escapeHtml(product.statusText || '') + '" aria-label="状态：' + escapeHtml(product.statusText || product.status || '') + '"></span>' +
          '<h3 class="text-base font-medium text-zinc-100 truncate">' + escapeHtml(product.name) + '</h3></div>' +
          '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs text-zinc-400 bg-zinc-900/80 border border-borderSubtle shrink-0">' + escapeHtml(product.owner || '') + '</span></div>' +
          '<p class="mt-2.5 text-sm text-zinc-400 leading-relaxed flex-1">' + escapeHtml(product.description) + '</p>' +
          '<div class="mt-4 pt-3 border-t border-borderSubtle/70 flex items-center justify-between gap-3">' +
          '<span class="text-xs text-zinc-500 truncate">' + escapeHtml(product.category || '') + '</span>' +
          (hasUrl
            ? '<span class="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 group-hover:text-sky-300 shrink-0 transition-colors duration-150"><span>' + escapeHtml(product.ctaLabel || '访问网站') + '</span><span class="inline-block transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true">↗</span></span>'
            : '<span class="inline-flex items-center text-xs text-zinc-500 shrink-0">' + escapeHtml(product.ctaLabel || '即将上线') + '</span>') +
          '</div>';
        return hasUrl
          ? '<a href="' + escapeHtml(product.url) + '" target="_blank" rel="noopener noreferrer" class="group flex flex-col p-5 rounded-xl bg-surface border border-borderSubtle hover:bg-surfaceHover hover:border-borderHover transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-sky-400/50">' + content + '</a>'
          : '<div class="flex flex-col p-5 rounded-xl bg-surface/60 border border-borderSubtle/70">' + content + '</div>';
      }).join('');
    }
    emit('fans:hub', { members: members.length, products: products.length, team: team.name || '' });
  }

  /* ------------------------------------------------------------------
     任务栏路由管理：新一代网站的导航中枢（替代固定顶栏）
     ------------------------------------------------------------------ */
  var routerState = {
    routes: {},
    order: [],
    guards: [],
    afterHooks: [],
    current: '/',
    started: false
  };

  function normalizePath(path) {
    path = String(path || '/');
    if (path.charAt(0) !== '/') path = '/' + path;
    path = path.replace(/\/+$/, '');
    return path || '/';
  }

  function locationPath() {
    var rc = config.router || {};
    if (rc.mode === 'history') {
      var base = rc.base || '';
      var p = window.location.pathname || '/';
      if (base && p.indexOf(base) === 0) p = p.slice(base.length);
      return normalizePath(p || '/');
    }
    return normalizePath(window.location.hash.replace(/^#\/?/, '') || '/');
  }

  var router = {
    /** 注册路由：register(path, { view, render, title }) */
    register: function (path, options) {
      path = normalizePath(path);
      options = options || {};
      if (!routerState.routes[path]) routerState.order.push(path);
      routerState.routes[path] = options;
      if (options.title) document.title = options.title;
      return api;
    },
    /** 批量注册：registerAll([{ path, view, render, title }]) */
    registerAll: function (list) {
      (list || []).forEach(function (item) { router.register(item.path, item); });
      return api;
    },
    /** 设置 404 */
    notFound: function (options) {
      config.router.notFound = options;
      return api;
    },
    /** 注册前置守卫，返回 false 可阻止导航 */
    before: function (fn) {
      if (typeof fn === 'function') routerState.guards.push(fn);
      return api;
    },
    /** 注册后置钩子 */
    after: function (fn) {
      if (typeof fn === 'function') routerState.afterHooks.push(fn);
      return api;
    },
    current: function () { return routerState.current; },
    /** 导航到指定路径 */
    navigate: function (path, replace) {
      path = normalizePath(path);
      var rc = config.router || {};
      if (rc.mode === 'history') {
        var url = (rc.base || '') + (path === '/' ? '/' : path);
        if (replace) history.replaceState({ path: path }, '', url);
        else history.pushState({ path: path }, '', url);
        router.render();
      } else {
        var hash = '#/' + (path === '/' ? '' : path.replace(/^\//, ''));
        if (replace) window.location.replace(hash);
        else window.location.hash = hash;
      }
      return api;
    },
    back: function () { history.back(); return api; },
    forward: function () { history.forward(); return api; },
    /** 渲染当前路由 */
    render: function () {
      var rc = config.router || {};
      if (!rc.enabled) return api;
      var path = locationPath();
      var matched = routerState.routes[path];
      var is404 = false;
      if (!matched) {
        matched = rc.notFound || { render: '<h2>404</h2><p>页面不存在</p>' };
        is404 = true;
      }
      // 前置守卫
      for (var i = 0; i < routerState.guards.length; i++) {
        var result = routerState.guards[i]({ from: routerState.current, to: path, route: matched, is404: is404 });
        if (result === false) return api;
      }
      routerState.current = path;

      // 渲染视图
      var target = matched.view ? document.querySelector(matched.view) : null;
      if (target && typeof matched.render === 'string') target.innerHTML = matched.render;
      if (typeof matched.render === 'function') matched.render({ path: path, is404: is404 });
      if (matched.title) document.title = matched.title;

      // 切换动画类
      if (target && rc.enabled) {
        target.classList.remove('page-enter');
        void target.offsetWidth;
        target.classList.add('page-enter');
      }

      // 任务栏高亮
      if (rc.syncDock) highlightDockNav(path);
      document.querySelectorAll(rc.linkSelector || 'a[data-route]').forEach(function (link) {
        var linkPath = normalizePath(link.getAttribute('data-route'));
        link.classList.toggle(rc.activeClass || 'active', linkPath === path);
      });

      if (rc.scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
      emit('fans:route', { path: path, is404: is404, title: matched.title || '' });
      routerState.afterHooks.forEach(function (fn) { fn({ path: path, is404: is404 }); });
      return api;
    },
    /** 启动路由（从 JSON 配置注册） */
    start: function () {
      var rc = config.router || {};
      if (!rc.enabled) return api;
      (rc.routes || []).forEach(function (item) {
        var exist = routerState.routes[normalizePath(item.path)];
        // 若开发者已用 API 注册了 render，保留它，不被 JSON 覆盖
        if (!exist || !exist.render) router.register(item.path, item);
      });
      if (rc.notFound) router.notFound(rc.notFound);
      if (!routerState.started) {
        window.addEventListener('hashchange', function () { router.render(); });
        window.addEventListener('popstate', function () { router.render(); });
        document.addEventListener('click', function (event) {
          var link = event.target.closest && event.target.closest(rc.linkSelector || 'a[data-route]');
          if (!link) return;
          var href = link.getAttribute('href') || '';
          if (href && href.indexOf('#') === 0) return; // 交给 hashchange
          var path = link.getAttribute('data-route');
          if (path) { event.preventDefault(); router.navigate(path); }
        });
        routerState.started = true;
      }
      router.render();
      return api;
    },
    routes: function () { return routerState.order.slice(); }
  };

  /* ------------------------------------------------------------------
     初始化 + 公开 API
     ------------------------------------------------------------------ */
  var initialized = false;

  var api = {
    version: VERSION,
    themes: THEMES,
    edges: EDGES,
    get config() { return config; },
    icon: icon,
    escapeHtml: escapeHtml,
    copy: copyText,
    on: on,
    off: off,
    emit: emit,
    theme: theme,
    device: device,
    confirm: confirmDialog,
    contextMenu: contextMenu,
    cookie: cookieConsent,
    router: router,
    loadConfig: loadConfig,
    setVisual: function (options) {
      if (options.colors) deepMerge(config.colors, options.colors);
      if (options.radius) deepMerge(config.radius, options.radius);
      if (options.glass) deepMerge(config.glass, options.glass);
      if (options.motion) deepMerge(config.motion, options.motion);
      if (options.layout) deepMerge(config.layout, options.layout);
      applyVisualConfig();
      return api;
    },
    pageNav: {
      init: initPageNav,
      sync: syncPageNav,
      toggle: function () {
        var toc = document.querySelector('.fn-toc');
        if (toc) toc.querySelector('.fn-toc-toggle')?.click();
      }
    },
    dock: {
      render: renderDocks,
      snap: function (edge) { emit('fans:dock-command', { action: 'snap', edge: edge }); },
      combine: function () { emit('fans:dock-command', { action: 'combine' }); },
      split: function () { emit('fans:dock-command', { action: 'split' }); },
      shape: function (value) { config.dock.shape = value === 'disk' ? 'disk' : 'pill'; renderDocks(); },
      height: function (value) { config.dock.height = Math.max(28, Number(value) || 44); renderDocks(); },
      edge: function () {
        var state = readPos(dockState.key || config.dock.storageKey, { edge: config.dock.edge, offset: config.dock.offset });
        return state.edge;
      },
      destroy: function () {
        dockState.nodes.forEach(function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
        dockState.nodes = [];
      }
    },
    renderHub: renderHub,
    highlightDockNav: highlightDockNav,
    init: function (options) {
      if (options) deepMerge(config, options);
      if (initialized) {
        theme.init();
        device.detect();
        renderHub();
        initPageNav(true);
        renderDocks();
        if (config.router.enabled) router.start();
        return api;
      }
      initialized = true;
      theme.init();
      device.init();
      renderHub();
      initPageNav();
      var usedClassic = initClassicDock();
      dockState.key = config.dock.storageKey;
      if (!usedClassic) renderDocks();
      initDockEvents();
      contextMenu.init();
      initExternalConfirm();
      cookieConsent.init();
      window.addEventListener('scroll', syncPageNav, { passive: true });
      window.addEventListener('hashchange', function () {
        highlightDockNav(window.location.hash.replace(/^#\/?/, '') || '/');
        syncPageNav();
      });
      if (config.router.enabled) router.start();
      emit('fans:ready', { version: VERSION });
      return api;
    }
  };

  function bootstrap() {
    var remoteConfig = document.documentElement.getAttribute('data-fans-config');
    if (!remoteConfig) {
      api.init();
      return;
    }
    // 先加载独立 JSON 配置，合并后再初始化，避免默认配置闪烁
    fetch(remoteConfig).then(function (res) {
      if (!res.ok) throw new Error('[Whaleisland UI] 配置加载失败: HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      deepMerge(config, data);
      deepMerge(labels, config.labels || {});
      api.init();
    }).catch(function (err) {
      if (window.console) console.warn(err);
      api.init();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();

  return api;
});
