/**
 * 液态玻璃全局 UI
 * - 全局自定义右键菜单：按触发位置生成不同菜单项
 * - 液态玻璃确认弹窗（替代 window.confirm）
 */

import { icon } from '../core/icons.js';
import { t, toggleLang } from '../core/i18n.js';
import { cycleTheme, refreshThemeMenu } from '../core/theme.js';
import { router } from '../core/router.js';

let menuEl = null;
let confirmEl = null;
let confirmResolve = null;

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      resolve();
    } catch (err) {
      reject(err);
    } finally {
      document.body.removeChild(ta);
    }
  });
}

function ensureMenu() {
  if (menuEl) return menuEl;
  menuEl = document.createElement('div');
  menuEl.id = 'ctx-menu';
  menuEl.className = 'ctx-menu glass-surface';
  menuEl.setAttribute('role', 'menu');
  document.body.appendChild(menuEl);

  menuEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const payload = btn.dataset.payload || '';
    hideMenu();
    runAction(act, payload);
  });
  return menuEl;
}

function hideMenu() {
  if (menuEl) {
    menuEl.classList.remove('is-open');
    menuEl.replaceChildren();
  }
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function ellipsis(s, n) {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

function item(act, label, iconName, payload = '') {
  return `<button type="button" class="ctx-item" role="menuitem" data-act="${act}" data-payload="${encodeURIComponent(payload)}">${icon(iconName, 16)}<span>${escapeHtml(label)}</span></button>`;
}

function label(name) {
  return `<div class="ctx-label">${escapeHtml(name)}</div>`;
}

function sep() {
  return '<div class="ctx-sep"></div>';
}

/** 按右键落点生成菜单项 */
function buildItems(event) {
  const el = event.target;
  const selection = (window.getSelection()?.toString() || '').trim();
  const link = el.closest?.('a[href]');
  const image = el.closest?.('img');
  const editable = el.closest?.('input, textarea, [contenteditable="true"]');
  const dock = el.closest?.('.kz-dock');
  const annotBar = el.closest?.('#annotate-bar, .dock-annotate-group');
  const article = el.closest?.('.post-content, .post-detail');
  const parts = [];

  if (dock) {
    parts.push(label(t('ctx.dock')));
    parts.push(item('dockSnap', t('ctx.snapTop'), 'arrow-up', 'top'));
    parts.push(item('dockSnap', t('ctx.snapBottom'), 'chevron-down', 'bottom'));
    parts.push(item('dockSnap', t('ctx.snapLeft'), 'arrow-left', 'left'));
    parts.push(item('dockSnap', t('ctx.snapRight'), 'arrow-right', 'right'));
    parts.push(sep());
    parts.push(item('dockCombine', t('ctx.combine'), 'layers'));
    parts.push(item('dockSplit', t('ctx.split'), 'menu'));
  } else if (annotBar) {
    parts.push(label(t('ctx.annotateBar')));
    parts.push(item('annotMerge', t('ctx.merge'), 'layers'));
    parts.push(item('annotDetach', t('ctx.detach'), 'external'));
    parts.push(sep());
    parts.push(item('annotSnap', t('ctx.snapTop'), 'arrow-up', 'top'));
    parts.push(item('annotSnap', t('ctx.snapBottom'), 'chevron-down', 'bottom'));
    parts.push(item('annotSnap', t('ctx.snapLeft'), 'arrow-left', 'left'));
    parts.push(item('annotSnap', t('ctx.snapRight'), 'arrow-right', 'right'));
    parts.push(sep());
    parts.push(item('annotClear', t('ctx.clearAnnotate'), 'close'));
    parts.push(item('annotPdf', t('ctx.exportPdf'), 'file-text'));
  } else if (article) {
    parts.push(label(t('ctx.article')));
    parts.push(item('annotToggle', t('ctx.annotate'), 'pen'));
    if (selection) {
      parts.push(item('copy', t('ctx.copy'), 'copy', selection));
      parts.push(item('search', t('ctx.search'), 'search', selection));
    }
    parts.push(sep());
  } else if (editable) {
    parts.push(label(t('ctx.input')));
    parts.push(item('cut', t('ctx.cut'), 'copy'));
    parts.push(item('copy', t('ctx.copy'), 'copy'));
    parts.push(item('selectAll', t('ctx.selectAll'), 'check'));
    parts.push(sep());
  } else if (link) {
    parts.push(label(t('ctx.link')));
    parts.push(item('copyLink', t('ctx.copyLink'), 'link', link.href));
    parts.push(item('openLink', t('ctx.openLink'), 'external', link.href));
    parts.push(sep());
  } else if (image) {
    parts.push(label(t('ctx.image')));
    parts.push(item('copyLink', t('ctx.copyImage'), 'copy', image.src));
    parts.push(item('openLink', t('ctx.openImage'), 'external', image.src));
    parts.push(sep());
  } else if (selection) {
    parts.push(label(`${t('ctx.selection')}：${ellipsis(selection, 16)}`));
    parts.push(item('copy', t('ctx.copy'), 'copy', selection));
    parts.push(item('search', t('ctx.search'), 'search', selection));
    parts.push(sep());
  } else {
    parts.push(label(t('ctx.page')));
  }

  parts.push(item('back', t('ctx.back'), 'arrow-left'));
  parts.push(item('forward', t('ctx.forward'), 'arrow-right'));
  parts.push(item('reload', t('ctx.reload'), 'spinner'));
  parts.push(sep());
  parts.push(item('theme', t('ctx.theme'), 'palette'));
  parts.push(item('lang', t('ctx.lang'), 'globe'));
  parts.push(item('top', t('ctx.top'), 'arrow-up'));
  parts.push(item('print', t('ctx.print'), 'file-text'));
  return parts.join('');
}

function showMenu(event) {
  const menu = ensureMenu();
  menu.innerHTML = buildItems(event);
  menu.classList.add('is-open');

  const rect = menu.getBoundingClientRect();
  let x = event.clientX;
  let y = event.clientY;
  if (x + rect.width > window.innerWidth - 8) x = Math.max(8, x - rect.width);
  if (y + rect.height > window.innerHeight - 8) y = Math.max(8, y - rect.height);
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
}

function emit(name, detail) {
  document.dispatchEvent(new CustomEvent(name, { detail }));
}

function runAction(act, encoded) {
  const payload = decodeURIComponent(encoded);
  switch (act) {
    case 'copy':
    case 'copyLink':
      copyText(payload).catch(() => {});
      break;
    case 'openLink':
      window.open(payload, '_blank', 'noopener,noreferrer');
      break;
    case 'cut':
      try { document.execCommand('cut'); } catch (_) { /* ignore */ }
      break;
    case 'selectAll':
      try { document.execCommand('selectAll'); } catch (_) { /* ignore */ }
      break;
    case 'search':
      document.dispatchEvent(new CustomEvent('fans:search', { detail: { query: payload } }));
      break;
    case 'back': history.back(); break;
    case 'forward': history.forward(); break;
    case 'reload': location.reload(); break;
    case 'theme': cycleTheme(); refreshThemeMenu(); break;
    case 'lang': toggleLang(); break;
    case 'top': window.scrollTo({ top: 0, behavior: 'smooth' }); break;
    case 'print': window.print(); break;
    case 'dockSnap': emit('kz:dock-command', { action: 'snap', edge: payload }); break;
    case 'dockCombine': emit('kz:dock-command', { action: 'combine' }); break;
    case 'dockSplit': emit('kz:dock-command', { action: 'split' }); break;
    case 'annotMerge': emit('kz:annotate-command', { action: 'merge' }); break;
    case 'annotDetach': emit('kz:annotate-command', { action: 'detach' }); break;
    case 'annotSnap': emit('kz:annotate-command', { action: 'snap', edge: payload }); break;
    case 'annotClear': emit('kz:annotate-command', { action: 'clear' }); break;
    case 'annotPdf': emit('kz:annotate-command', { action: 'pdf' }); break;
    case 'annotToggle': emit('kz:annotate-command', { action: 'toggle' }); break;
    default: break;
  }
}

/** 初始化全局自定义右键菜单 */
export function initContextMenu() {
  document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    showMenu(event);
  });

  document.addEventListener('pointerdown', (event) => {
    if (menuEl && menuEl.classList.contains('is-open') && !menuEl.contains(event.target)) {
      hideMenu();
    }
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideMenu();
  });

  window.addEventListener('scroll', hideMenu, true);
  window.addEventListener('resize', hideMenu);
}

/** 液态玻璃确认弹窗，返回 Promise<boolean> */
export function glassConfirm(message, options = {}) {
  const title = options.title || t('confirm.title');
  const okText = options.okText || t('confirm.ok');
  const cancelText = options.cancelText || t('confirm.cancel');

  if (!confirmEl) {
    confirmEl = document.createElement('div');
    confirmEl.className = 'glass-confirm';
    confirmEl.hidden = true;
    confirmEl.innerHTML = `
      <div class="glass-confirm-box glass-surface" role="alertdialog" aria-modal="true" aria-labelledby="glass-confirm-title" aria-describedby="glass-confirm-msg">
        <h3 class="glass-confirm-title" id="glass-confirm-title"></h3>
        <p class="glass-confirm-msg" id="glass-confirm-msg"></p>
        <div class="glass-confirm-actions">
          <button type="button" data-role="cancel"></button>
          <button type="button" data-role="ok"></button>
        </div>
      </div>`;
    document.body.appendChild(confirmEl);

    confirmEl.querySelector('[data-role="cancel"]').addEventListener('click', () => settle(false));
    confirmEl.querySelector('[data-role="ok"]').addEventListener('click', () => settle(true));
    confirmEl.addEventListener('pointerdown', (event) => {
      if (event.target === confirmEl) settle(false);
    });
  }

  confirmEl.querySelector('#glass-confirm-title').textContent = title;
  confirmEl.querySelector('#glass-confirm-msg').textContent = message;
  confirmEl.querySelector('[data-role="cancel"]').textContent = cancelText;
  confirmEl.querySelector('[data-role="ok"]').textContent = okText;
  confirmEl.hidden = false;

  return new Promise((resolve) => {
    confirmResolve = resolve;
    const okBtn = confirmEl.querySelector('[data-role="ok"]');
    okBtn.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        settle(false);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        settle(true);
      }
    };
    confirmEl._onKey = onKey;
    document.addEventListener('keydown', onKey);
  });
}

function settle(value) {
  if (!confirmEl || !confirmResolve) return;
  confirmEl.hidden = true;
  if (confirmEl._onKey) {
    document.removeEventListener('keydown', confirmEl._onKey);
    confirmEl._onKey = null;
  }
  const resolve = confirmResolve;
  confirmResolve = null;
  resolve(value);
}
