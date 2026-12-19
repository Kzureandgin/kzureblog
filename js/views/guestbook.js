/**
 * 留言板视图：IndexedDB 长期存储 + localStorage 备份 + JSON 导出/导入
 */

import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t } from '../core/i18n.js';
import { glassConfirm } from '../ui/glass-ui.js';
import { loadMessages, addMessage, clearMessages, exportMessages, importMessages } from '../core/guestbook-store.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, sidebar } from '../ui/components.js';

function itemHtml(m) {
  return `
    <article class="guestbook-item">
      <div class="guestbook-avatar">${escapeHtml((m.name || '?').slice(0, 1).toUpperCase())}</div>
      <div class="guestbook-body">
        <div class="guestbook-head">
          <strong>${escapeHtml(m.name)}</strong>
          <time>${escapeHtml(m.date || '')}</time>
        </div>
        <p>${escapeHtml(m.message)}</p>
      </div>
    </article>`;
}

export function renderGuestbook() {
  setMain(`
    ${pageHeader(t('page.guestbook.title'), t('page.guestbook.sub'), 'pen')}
    <div class="content-layout">
      <div class="content-primary">
        <form class="guestbook-form" id="guestbook-form">
          <div class="guestbook-form-row">
            <input id="gb-name" type="text" maxlength="30" placeholder="${t('page.guestbook.namePlaceholder')}" aria-label="${t('label.name')}">
          </div>
          <div class="guestbook-form-row">
            <textarea id="gb-message" rows="4" maxlength="500" placeholder="${t('page.guestbook.messagePlaceholder')}" aria-label="${t('label.message')}"></textarea>
          </div>
          <div class="guestbook-form-actions">
            <button type="submit" class="btn btn-primary">${icon('pen', 16)}${t('action.submit')}</button>
            <button type="button" class="btn btn-ghost" id="gb-export">${icon('external', 16)}${t('action.export')}</button>
            <button type="button" class="btn btn-ghost" id="gb-import">${icon('layers', 16)}${t('action.import')}</button>
            <button type="button" class="btn btn-ghost" id="gb-clear">${icon('close', 16)}${t('action.clear')}</button>
            <input type="file" id="gb-file" accept="application/json" hidden>
          </div>
          <p class="guestbook-hint">${icon('info', 14)}${t('page.guestbook.hint')}</p>
        </form>

        <div class="guestbook-list" id="guestbook-list"></div>
      </div>
      ${sidebar()}
    </div>
  `);

  const form = document.getElementById('guestbook-form');
  const nameInput = document.getElementById('gb-name');
  const messageInput = document.getElementById('gb-message');
  const list = document.getElementById('guestbook-list');
  const fileInput = document.getElementById('gb-file');
  const notice = document.createElement('div');
  notice.className = 'guestbook-notice';
  form.appendChild(notice);

  const showNotice = (text, success = false) => {
    notice.textContent = text;
    notice.className = `guestbook-notice show${success ? ' success' : ''}`;
    setTimeout(() => notice.classList.remove('show'), 2200);
  };

  const rerender = async () => {
    const messages = await loadMessages();
    list.innerHTML = messages.length
      ? messages.map(itemHtml).join('')
      : `<div class="empty-state">${icon('pen', 36)}<p>${t('label.empty')}</p></div>`;
  };
  rerender();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (!name) { showNotice(t('page.guestbook.emptyName')); nameInput.focus(); return; }
    if (!message) { showNotice(t('page.guestbook.emptyMessage')); messageInput.focus(); return; }
    await addMessage(name, message);
    messageInput.value = '';
    showNotice(t('page.guestbook.success'), true);
    rerender();
  });

  document.getElementById('gb-export').addEventListener('click', () => {
    exportMessages();
  });

  document.getElementById('gb-import').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      const n = await importMessages(file);
      showNotice(t('page.guestbook.importSuccess', { n }), true);
      rerender();
    } catch (_) {
      showNotice(t('page.guestbook.importFail'));
    }
    fileInput.value = '';
  });

  document.getElementById('gb-clear').addEventListener('click', async () => {
    if (await glassConfirm(t('page.guestbook.confirmClear'))) {
      await clearMessages();
      rerender();
    }
  });
}
