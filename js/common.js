/**
 * 共享基础设施（多页面架构）
 * - UI 与交互完全复用原站视图与核心模块，保证外观不变
 * - 控件内核采用 WhaleislandUI（悬浮任务栏 / 右键菜单 / Cookie / 弹窗 / 主题 / 语言 / 搜索）
 * - 本模块负责：数据加载、主题与语言同步、WhaleislandUI 事件转发、原视图渲染桥接
 */

import { store } from './core/store.js';
import { initI18n, toggleLang, setLang, lang, pick, t } from './core/i18n.js';
import { initTheme, setTheme, cycleTheme, currentPref, current as currentTheme, THEME_OPTIONS } from './core/theme.js';
import { initDevice, exposeDevAPI } from './core/device.js';
import { initSEO, seoHome, seoPost, seoPage } from './core/seo.js';
import { icon } from './core/icons.js';
import { escapeHtml, formatDate, sortByDateDesc } from './core/utils.js';
import { renderFooter as renderOriginalFooter } from './ui/layout.js';
import { openSearchModal, bindModalTriggers } from './ui/modal.js';
import { initPlayer } from './ui/player.js';

export {
  store, initI18n, toggleLang, setLang, lang, pick, t, icon,
  escapeHtml, formatDate, sortByDateDesc,
  initTheme, setTheme, cycleTheme, currentPref, currentTheme, THEME_OPTIONS,
  initSEO, seoHome, seoPost, seoPage, renderOriginalFooter
};

/** 双语文本切换：元素带 data-zh / data-en */
export function applyBilingual() {
  const isEn = lang() === 'en';
  document.querySelectorAll('[data-zh][data-en]').forEach((el) => {
    const value = isEn ? el.dataset.en : el.dataset.zh;
    if (value != null) el.textContent = value;
  });
  const titleEl = document.querySelector('meta[name="page-title-zh"]');
  if (titleEl) {
    const en = document.querySelector('meta[name="page-title-en"]');
    document.title = isEn && en ? en.content : titleEl.content;
  }
}

/** 页脚：使用原版布局渲染器（链接已改为真实 HTML 页面） */
export function renderFooter() {
  renderOriginalFooter();
}

/** 按当前独立 HTML 页面高亮任务栏导航（WhaleislandUI 默认按 hash 高亮，多页面下需纠正） */
function highlightCurrentNav() {
  const current = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.dock-nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('?')[0].split('/').pop();
    link.classList.toggle('active', href === current);
  });
}

/** 任务栏导航标签与图标（与 config.json nav 顺序一致） */
const DOCK_LABELS = {
  'index.html': ['文章', 'Posts'],
  'post.html': ['壁纸', 'Wallpapers'],
  'archive.html': ['归档', 'Archive'],
  'tags.html': ['标签', 'Tags'],
  'categories.html': ['分类', 'Categories'],
  'about.html': ['关于', 'About'],
  'links.html': ['友情链接', 'Links'],
  'guestbook.html': ['留言板', 'Guestbook'],
  'bookmarks.html': ['网站收藏', 'Bookmarks']
};
const DOCK_ICONS = {
  'index.html': 'fileText',
  'post.html': 'image',
  'archive.html': 'archive',
  'tags.html': 'tag',
  'categories.html': 'grid',
  'about.html': 'user',
  'links.html': 'link',
  'guestbook.html': 'pen',
  'bookmarks.html': 'bookmark'
};
/** CDN 版 WhaleislandUI 图标集较小，用本站图标库补齐，保证外观与改造前一致 */
function syncDockIcons() {
  document.querySelectorAll('.dock-nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('?')[0].split('/').pop();
    const name = DOCK_ICONS[href];
    const holder = link.querySelector('.dock-nav-icon');
    if (name && holder) holder.innerHTML = icon(name, 16);
  });
}
function syncDockLang() {
  const isEn = lang() === 'en';
  document.querySelectorAll('.dock-nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('?')[0].split('/').pop();
    const pair = DOCK_LABELS[href];
    if (!pair) return;
    const label = isEn ? pair[1] : pair[0];
    const text = link.querySelector('.dock-nav-label');
    if (text) text.textContent = label;
    link.setAttribute('data-tip', label);
    link.setAttribute('aria-label', label);
  });
}

/** 代码复制（文章正文） */
function bindCodeCopy() {
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('.code-copy');
    if (!btn) return;
    const text = btn.getAttribute('data-copy') || '';
    const done = () => {
      const original = btn.innerHTML;
      btn.innerHTML = icon('check', 14) + '已复制';
      btn.classList.add('copied');
      setTimeout(() => { btn.innerHTML = original; btn.classList.remove('copied'); }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
    }
  });
}

/** 启用批注按钮（仅文章页） */
async function enableAnnotator() {
  const btn = document.getElementById('dock-annotate');
  const content = document.querySelector('.post-content');
  if (!btn || !content) return;
  btn.disabled = false;
  let mod = null;
  let dock = null;
  try {
    mod = await import('./ui/annotate.js');
    dock = await import('./ui/dock.js');
    mod.syncAnnotator(location.pathname);
  } catch (err) {
    console.warn('批注模块加载失败', err);
    return;
  }
  const refresh = () => dock.syncDockAnnotate(mod.hasAnnotator(), mod.isAnnotatorVisible());
  document.addEventListener('fans:annotate', () => { mod.toggleAnnotator(); refresh(); });
  document.addEventListener('fans:ready', refresh);
  document.addEventListener('kz:post-rendered', refresh);
  refresh();
}

/** 绑定 WhaleislandUI 控件事件，转发到原站模块 */
function bindWhaleislandEvents() {
  const syncDock = () => { highlightCurrentNav(); syncDockLang(); syncDockIcons(); };
  document.addEventListener('fans:ready', syncDock);
  document.addEventListener('fans:config', syncDock);
  document.addEventListener('fans:dock', highlightCurrentNav);
  setTimeout(syncDock, 300);

  // 主题：WhaleislandUI 切换后同步原站主题偏好（白色/黑色/彩色/蓝色）
  document.addEventListener('fans:theme', (event) => {
    const name = event.detail;
    if (['white', 'black', 'color', 'blue'].includes(name)) {
      setTheme(name);
    }
  });
  // 语言：转发到原站语言模块
  document.addEventListener('fans:lang', () => {
    toggleLang();
    applyBilingual();
    renderFooter();
    syncDockLang();
    document.dispatchEvent(new CustomEvent('kz:lang', { detail: { lang: lang() } }));
  });
  // 搜索：打开 WhaleislandUI 模态框（取代独立搜索页）
  document.addEventListener('fans:search', (event) => {
    const q = (event.detail && event.detail.query) || '';
    openSearchModal(q);
  });
  // Ctrl/⌘ + K 搜索
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearchModal();
    }
  });
}

/**
 * 初始化共享层
 * @param {object} opts
 * @param {boolean} opts.loadStore 是否加载全部 JSON 数据
 */
export async function initCommon(opts = {}) {
  const { loadStore = true } = opts;
  initI18n();
  initDevice();
  initTheme();
  if (loadStore) await store.init();
  // 维修模式：结束时间前跳转到维护页，到期自动恢复访问
  if (loadStore && store.site && store.site.maintenanceMode === true) {
    const end = store.site.maintenanceEnd ? Date.parse(store.site.maintenanceEnd) : NaN;
    if (!Number.isFinite(end) || Date.now() < end) {
      location.replace('test/index.html');
      return { store, lang: lang() };
    }
  }
  applyBilingual();
  renderFooter();
  exposeDevAPI({
    confirm: (...args) => window.WhaleislandUI ? window.WhaleislandUI.confirm(...args) : Promise.resolve(true),
    lang: { get: lang, set: setLang, toggle: toggleLang },
    theme: {
      list: () => THEME_OPTIONS.map((x) => x.value),
      get: currentPref,
      resolved: currentTheme,
      set: setTheme,
      cycle: cycleTheme
    }
  });
  bindWhaleislandEvents();
  bindModalTriggers();
  initPlayer();
  bindCodeCopy();
  document.addEventListener('kz:post-rendered', enableAnnotator);
  document.dispatchEvent(new CustomEvent('kz:ready', { detail: { lang: lang() } }));
  return { store, lang: lang() };
}
