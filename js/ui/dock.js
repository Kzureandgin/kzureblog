/**
 * 智能悬浮任务栏（4 种模式）
 * - 上 / 下：合并为一个 Win11 横排坞，水平居中
 * - 左 / 右：拆分为两个灵动岛竖排坞，导航坞贴左边缘、功能坞贴右边缘
 * 按释放位置自动识别最近边缘，只有 4 种模式。
 */

import { icon } from '../core/icons.js';
import { t, pick } from '../core/i18n.js';
import { store } from '../core/store.js';
import { themeIcon } from '../core/theme.js';

const KEY = 'kz-dock-state';
const EDGES = ['top', 'bottom', 'left', 'right'];

function saved() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      edge: EDGES.includes(data.edge) ? data.edge : 'top',
      navOffset: clamp(data.navOffset ?? 0.28),
      toolOffset: clamp(data.toolOffset ?? 0.62),
      hOffset: clamp(data.hOffset ?? 0.5) // 横排坞的水平吸附位置 0~1
    };
  } catch (_) {
    return { edge: 'top', navOffset: 0.28, toolOffset: 0.62, hOffset: 0.5 };
  }
}

function persist(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (_) { /* ignore */ }
}

function clamp(v) {
  return Math.max(0.08, Math.min(0.92, v));
}

const EDGE_MARGIN = 12;

/** 竖排坞可用的垂直范围（像素），保证完整可见 */
function verticalRange(height) {
  const min = EDGE_MARGIN;
  const max = Math.max(min, window.innerHeight - height - EDGE_MARGIN);
  return { min, max };
}

/** offset(0~1) 映射为不会超出屏幕的顶部像素 */
function offsetToTop(height, offset) {
  const { min, max } = verticalRange(height);
  return min + clamp(offset) * (max - min);
}

/** 顶部像素反算回 offset(0~1) */
function topToOffset(height, top) {
  const { min, max } = verticalRange(height);
  if (max <= min) return 0;
  return clamp((top - min) / (max - min));
}

/** 横排坞可用的水平范围（像素），保证完整可见 */
function horizontalRange(width) {
  const min = EDGE_MARGIN;
  const max = Math.max(min, window.innerWidth - width - EDGE_MARGIN);
  return { min, max };
}

/** offset(0~1) 映射为不越界的左侧像素 */
function offsetToLeft(width, offset) {
  const { min, max } = horizontalRange(width);
  return min + clamp(offset) * (max - min);
}

/** 左侧像素反算 offset(0~1) */
function leftToOffset(width, left) {
  const { min, max } = horizontalRange(width);
  if (max <= min) return 0.5;
  return clamp((left - min) / (max - min));
}

function escape(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function isVertical(edge) {
  return edge === 'left' || edge === 'right';
}

function navItems(iconOnly) {
  return (store.site?.nav || []).map((item) => {
    const label = escape(item.i18n ? t(item.i18n) : pick(item, 'label', 'labelEn'));
    return `
      <a class="dock-nav-link${iconOnly ? ' icon-only' : ''}" href="#${item.route}" data-route="${item.route}" title="${label}">
        <span class="dock-nav-icon">${icon(item.icon, 16)}</span>
        ${iconOnly ? '' : `<span class="dock-nav-label">${label}</span>`}
      </a>`;
  }).join('');
}

function toolItems() {
  return `
    <button class="dock-btn" id="dock-search" aria-label="${t('action.search')}" title="${t('action.search')} (Ctrl+K)">${icon('search', 16)}</button>
    <button class="dock-btn" id="dock-lang" aria-label="Language" title="Language">${icon('globe', 16)}</button>
    <button class="dock-btn" id="dock-theme" aria-label="${t('action.theme')}" title="${t('action.theme')}">${icon(themeIcon(), 16)}</button>
    <button class="dock-btn" id="dock-top" aria-label="Back to top" title="Back to top">${icon('arrow-up', 16)}</button>
  `;
}

function grip() {
  return `<span class="dock-grip" title="${t('label.drag')}">⋮⋮</span>`;
}

/** 当前是否为小屏档位（手机/手表）：强制合并模式，不拆左右 */
function isSmallScreen() {
  const device = document.documentElement.dataset.device || '';
  return device === 'phone' || device === 'watch';
}

/** 渲染坞：按 4 种边缘模式自动合并 / 拆分（小屏强制合并） */
export function renderDocks() {
  document.querySelectorAll('.kz-dock').forEach((el) => el.remove());
  const state = saved();
  const small = isSmallScreen();

  if (isVertical(state.edge) && !small) {
    // 左右模式：导航坞贴左、功能坞贴右，各占一侧（仅大屏）
    const nav = createDock('kz-dock-nav', 'nav', 'left', state.navOffset, `${grip()}${navItems(true)}`);
    const tool = createDock('kz-dock-tool', 'tool', 'right', state.toolOffset, `${grip()}${toolItems()}`);
    nav.dataset.mode = 'split';
    tool.dataset.mode = 'split';
  } else {
    // 上下模式 / 小屏：合并居中
    const edge = small && isVertical(state.edge) ? 'bottom' : state.edge;
    const main = createDock('kz-dock-main', 'main', edge, state.hOffset,
      `${grip()}${navItems(small)}<span class="dock-sep"></span>${toolItems()}`);
    main.dataset.mode = 'merged';
    if (small) main.dataset.small = 'true';
  }
}

export function renderDock() {
  renderDocks();
}

function createDock(id, kind, edge, offset, innerHtml) {
  const dock = document.createElement('div');
  dock.id = id;
  dock.className = `kz-dock kz-dock-${kind} ${isVertical(edge) ? 'is-vertical' : 'is-horizontal'}`;
  dock.setAttribute('role', 'toolbar');
  dock.setAttribute('aria-label', kind === 'nav' ? 'Navigation' : 'Quick actions');
  dock.innerHTML = innerHtml;
  document.body.appendChild(dock);
  applyPosition(dock, edge, offset);
  bindDrag(dock, kind, edge, offset);
  return dock;
}

function applyPosition(dock, edge, offset) {
  dock.dataset.edge = edge;
  dock.style.left = '';
  dock.style.top = '';
  dock.style.bottom = '';
  dock.style.right = '';
  dock.style.transform = '';
  if (isVertical(edge)) {
    // 用像素定位，超出部分由 offsetToTop 收敛，坞完整留在屏幕内
    dock.style.top = `${offsetToTop(dock.offsetHeight, offset)}px`;
  } else {
    // 横排坞水平吸附：按 offset 收敛，可贴左/居中/贴右
    dock.style.left = `${offsetToLeft(dock.offsetWidth, offset)}px`;
  }
}

function bindDrag(dock, kind, edge, offset) {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;

  dock.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    dragging = true;
    const rect = dock.getBoundingClientRect();
    startX = e.clientX - rect.left;
    startY = e.clientY - rect.top;
    lastX = e.clientX;
    lastY = e.clientY;
    dock.style.transform = 'none';
    dock.style.left = `${rect.left}px`;
    dock.style.top = `${rect.top}px`;
    dock.style.bottom = '';
    dock.style.right = '';
    dock.setPointerCapture(e.pointerId);
    dock.classList.add('dragging');
    e.preventDefault();
  });

  dock.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    lastX = e.clientX;
    lastY = e.clientY;
    const rect = dock.getBoundingClientRect();
    const left = Math.max(0, Math.min(window.innerWidth - rect.width, e.clientX - startX));
    const top = Math.max(0, Math.min(window.innerHeight - rect.height, e.clientY - startY));
    dock.style.left = `${left}px`;
    dock.style.top = `${top}px`;
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    dock.classList.remove('dragging');
    // 用元素实际落点判断边与偏移，而非指针位置：竖排坞有高度，指针位置会让它越界
    const rect = dock.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const distances = {
      top: y,
      bottom: window.innerHeight - y,
      left: x,
      right: window.innerWidth - x
    };
    let newEdge = Object.keys(distances).reduce((a, b) => distances[a] < distances[b] ? a : b);
    const state = saved();

    // 小屏档位：只允许吸附到顶/底，不允许左右拆分（避免挡住阅读）
    if (isSmallScreen() && isVertical(newEdge)) {
      newEdge = y > window.innerHeight / 2 ? 'bottom' : 'top';
    }

    if (isVertical(newEdge)) {
      // 以元素顶部反算 offset，保证重新定位后完整可见
      const off = topToOffset(rect.height, rect.top);
      if (kind === 'nav') state.navOffset = off;
      else state.toolOffset = off;
      // 若从合并坞拖来，给功能坞一个默认错开位置
      if (kind === 'main') {
        state.navOffset = off;
        state.toolOffset = clamp(off + 0.25);
      }
      state.edge = newEdge;
    } else {
      // 切到上下模式：保存水平吸附位置，可贴左/居中/贴右
      state.hOffset = leftToOffset(rect.width, rect.left);
      state.edge = newEdge;
    }
    persist(state);
    renderDocks();
  };

  dock.addEventListener('pointerup', endDrag);
  dock.addEventListener('pointercancel', endDrag);
}

// 窗口尺寸变化后按当前边重新收敛位置，避免坞越界
window.addEventListener('resize', () => {
  const state = saved();
  document.querySelectorAll('.kz-dock').forEach((dock) => {
    const edge = dock.dataset.edge;
    if (edge === 'left' || edge === 'right') {
      const offset = dock.classList.contains('kz-dock-nav') ? state.navOffset : state.toolOffset;
      dock.style.top = `${offsetToTop(dock.offsetHeight, offset)}px`;
    } else if (dock.id === 'kz-dock-main') {
      dock.style.left = `${offsetToLeft(dock.offsetWidth, state.hOffset)}px`;
    }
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
