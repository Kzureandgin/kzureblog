/**
 * 智能悬浮任务栏（4 种模式）
 * - 上 / 下：合并为一个横排坞，水平居中
 * - 左 / 右：拆分为导航坞（贴左）与功能坞（贴右），均垂直居中
 * 拖动仅需选择吸附边，位置固定在对应边的正中间。
 */

import { icon } from '../core/icons.js';
import { t, pick } from '../core/i18n.js';
import { store } from '../core/store.js';
import { themeIcon } from '../core/theme.js';
import {
  EDGES, isVertical, readPos, writePos, applyEdge, bindDrag, nearestEdge
} from './dock-drag.js';

const KEY = 'kz-dock-state';
const CENTER = 0.5;

function saved() {
  const pos = readPos(KEY, { edge: 'top', offset: CENTER });
  return { edge: pos.edge };
}

function persist(state) {
  writePos(KEY, { edge: state.edge, offset: CENTER });
}

function escape(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function isSmallScreen() {
  const device = document.documentElement.dataset.device || '';
  return device === 'phone' || device === 'watch';
}

function navItems(iconOnly) {
  return (store.site?.nav || []).map((item) => {
    const label = escape(item.i18n ? t(item.i18n) : pick(item, 'label', 'labelEn'));
    return `
      <a class="dock-nav-link${iconOnly ? ' icon-only' : ''}" href="#${item.route}" data-route="${item.route}" data-tip="${label}" aria-label="${label}">
        <span class="dock-nav-icon">${icon(item.icon, 16)}</span>
        ${iconOnly ? '' : `<span class="dock-nav-label">${label}</span>`}
      </a>`;
  }).join('');
}

function toolItems(iconOnly = false) {
  const btn = (id, key, tip, ico) => `
    <button class="dock-btn" id="${id}" aria-label="${tip}"${iconOnly ? ` data-tip="${tip}"` : ` title="${tip}"`}>${icon(ico, 16)}</button>`;
  return `
    ${btn('dock-search', 'action.search', t('action.search') + ' (Ctrl+K)', 'search')}
    <button class="dock-btn" id="dock-annotate" aria-label="${t('annotate.title')}"${iconOnly ? ` data-tip="${t('annotate.title')}"` : ` title="${t('annotate.title')}"`} disabled>${icon('pen', 16)}</button>
    ${btn('dock-lang', 'lang', 'Language', 'globe')}
    ${btn('dock-theme', 'action.theme', t('action.theme'), themeIcon())}
    ${btn('dock-top', 'top', 'Back to top', 'arrow-up')}
  `;
}

function grip() {
  return `<span class="dock-grip" aria-hidden="true">⋮⋮</span>`;
}

/** 渲染坞：按 4 种边缘模式合并 / 拆分（小屏强制合并） */
export function renderDocks() {
  document.querySelectorAll('.kz-dock').forEach((el) => el.remove());
  const { edge } = saved();
  const small = isSmallScreen();

  if (isVertical(edge) && !small) {
    createDock('kz-dock-nav', 'nav', 'left', `${grip()}${navItems(true)}`).dataset.mode = 'split';
    createDock('kz-dock-tool', 'tool', 'right', `${grip()}${toolItems(true)}`).dataset.mode = 'split';
  } else {
    const finalEdge = small && isVertical(edge) ? 'bottom' : edge;
    const main = createDock('kz-dock-main', 'main', finalEdge,
      `${grip()}${navItems(small)}<span class="dock-sep"></span>${toolItems(small)}`);
    main.dataset.mode = 'merged';
    if (small) main.dataset.small = 'true';
  }
}

export function renderDock() { renderDocks(); }

function createDock(id, kind, edge, innerHtml) {
  const dock = document.createElement('div');
  dock.id = id;
  dock.className = `kz-dock kz-dock-${kind} ${isVertical(edge) ? 'is-vertical' : 'is-horizontal'}`;
  dock.setAttribute('role', 'toolbar');
  dock.setAttribute('aria-label', kind === 'nav' ? 'Navigation' : 'Quick actions');
  dock.innerHTML = innerHtml;
  document.body.appendChild(dock);
  applyEdge(dock, edge, CENTER);
  bindDrag(dock, {
    getGrip: () => dock,
    onSnap: (pos) => {
      const state = saved();
      let newEdge = pos.edge;
      // 小屏只允许顶 / 底，避免竖排坞遮挡阅读
      if (isSmallScreen() && isVertical(newEdge)) newEdge = 'bottom';
      state.edge = newEdge;
      persist(state);
      renderDocks();
    }
  });
  return dock;
}

/** 右键菜单指令：吸附 / 合并 / 拆分 */
document.addEventListener('kz:dock-command', (event) => {
  const { action, edge } = event.detail || {};
  const state = saved();
  if (action === 'snap' && EDGES.includes(edge)) state.edge = edge;
  else if (action === 'combine') state.edge = 'bottom';
  else if (action === 'split') state.edge = 'left';
  else return;
  persist(state);
  renderDocks();
});

// 窗口尺寸变化后按当前边重新居中，避免越界
window.addEventListener('resize', () => {
  const { edge } = saved();
  document.querySelectorAll('.kz-dock').forEach((dock) => {
    const e = dock.dataset.edge || edge;
    applyEdge(dock, e, CENTER);
  });
});

/** 高亮当前导航 */
export function highlightDockNav(path) {
  document.querySelectorAll('.dock-nav-link').forEach((link) => {
    const route = link.getAttribute('data-route');
    const active =
      (route === '/' && path === '/') ||
      (route !== '/' && (path === route || path.startsWith(route + '/')));
    link.classList.toggle('active', active);
  });
}

/** 供右键菜单读取当前吸附边 */
export function dockEdge() {
  return saved().edge;
}

/** 同步任务栏批注按钮状态（仅文章页可用） */
export function syncDockAnnotate(enabled, active) {
  document.querySelectorAll('#dock-annotate').forEach((btn) => {
    btn.disabled = !enabled;
    btn.classList.toggle('active', Boolean(active));
    const label = t('annotate.title');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('data-tip', label);
  });
}
