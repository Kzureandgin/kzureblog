/**
 * WhaleislandUI 模态框：站点详情 / 全文搜索
 * 基于 WhaleislandUI 的 .dialog-overlay / .dialog-panel 玻璃模态框，
 * 取代独立的 site.html 与 search.html 实体页面。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml, debounce } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { search, highlight } from '../core/search.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);
const isoDate = (v) => (v ? String(v).split('-').map((x) => x.padStart(2, '0')).join('-') : '');

let overlay = null;
let panel = null;
let onClose = null;

function ensure() {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'dialog-overlay wl-modal';
  overlay.id = 'wl-modal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.hidden = true;
  overlay.innerHTML = `<div class="dialog-panel wl-modal-panel"></div>`;
  document.body.appendChild(overlay);
  panel = overlay.querySelector('.wl-modal-panel');
  overlay.addEventListener('pointerdown', (event) => {
    if (event.target === overlay) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.hidden) closeModal();
  });
  return overlay;
}

export function openModal(html, after) {
  ensure();
  panel.innerHTML = html;
  overlay.hidden = false;
  overlay.classList.add('flex');
  document.body.style.overflow = 'hidden';
  panel.querySelectorAll('[data-wl-close]').forEach((el) => el.addEventListener('click', closeModal));
  if (after) after(panel);
  const focus = panel.querySelector('input, button, a');
  if (focus) setTimeout(() => focus.focus(), 30);
}

export function closeModal() {
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  overlay.classList.remove('flex');
  document.body.style.overflow = '';
  if (onClose) { onClose(); onClose = null; }
}

/** 站点详情模态框：source = links | bookmarks, id = 数组索引 */
export function openSiteModal(source, id) {
  const list = source === 'links'
    ? (store.links?.links || [])
    : source === 'bookmarks'
      ? (store.bookmarks?.bookmarks || [])
      : [];
  const site = list[parseInt(id, 10)];
  if (!site) return;

  const name = pick(site, 'name', 'nameEn');
  const desc = pick(site, 'desc', 'descEn');
  const intro = pick(site, 'intro', 'introEn');
  const category = pick(site, 'category', 'categoryEn');
  const url = site.url || '';
  const host = String(url).replace(/^https?:\/\//, '').replace(/\/$/, '');

  openModal(`
    <div class="dialog-top">
      <div class="wl-modal-head">
        <div class="wl-modal-icon" style="--site-color:${escapeHtml(site.color || 'var(--accent)')}">
          ${site.favicon ? `<img src="${escapeHtml(site.favicon)}" alt="">` : icon(site.icon || 'globe', 30)}
        </div>
        <div>
          <h2 class="dialog-title">${escapeHtml(name)}</h2>
          <p class="dialog-desc">${escapeHtml(host)}</p>
        </div>
      </div>
      <button type="button" class="dialog-close" data-wl-close aria-label="${L('关闭', 'Close')}">${icon('close', 18)}</button>
    </div>
    ${category ? `<span class="dash-tag" style="margin-top:14px">${escapeHtml(category)}</span>` : ''}
    <p class="wl-modal-lead">${escapeHtml(desc)}</p>
    <div class="wl-modal-intro">${escapeHtml(intro || desc)}</div>
    <div class="dialog-actions">
      <a class="btn btn-primary btn-sm" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${icon('external', 15)}${t('action.visitNow')}</a>
      <button type="button" class="btn btn-ghost btn-sm" data-wl-close>${L('关闭', 'Close')}</button>
    </div>
  `);
}

/** 全文搜索模态框：支持关键词 + 分类/标签/日期筛选 */
export function openSearchModal(initialQuery = '') {
  const catOptions = [
    `<option value="">${t('search.all')}</option>`,
    ...store.categoryStats().map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(pick(c, 'name', 'nameEn'))}</option>`)
  ].join('');
  const tagOptions = [
    `<option value="">${t('search.all')}</option>`,
    ...store.tagStats().map((tg) => `<option value="${escapeHtml(tg.name)}">${escapeHtml(pick(tg, 'name', 'nameEn'))}</option>`)
  ].join('');

  openModal(`
    <div class="dialog-top">
      <h2 class="dialog-title">${icon('search', 18)} ${t('nav.search')}</h2>
      <button type="button" class="dialog-close" data-wl-close aria-label="${L('关闭', 'Close')}">${icon('close', 18)}</button>
    </div>
    <div class="wl-search-box">
      <span class="wl-search-icon">${icon('search', 18)}</span>
      <input type="search" id="wl-search-input" value="${escapeHtml(initialQuery)}" placeholder="${t('page.search.placeholder')}" autocomplete="off" aria-label="${t('nav.search')}">
    </div>
    <details class="wl-search-advanced">
      <summary>${t('search.advanced')}</summary>
      <div class="wl-search-filters">
        <label>${t('search.category')}<select id="wl-f-cat">${catOptions}</select></label>
        <label>${t('search.tag')}<select id="wl-f-tag">${tagOptions}</select></label>
        <label>${t('search.from')}<input type="date" id="wl-f-from"></label>
        <label>${t('search.to')}<input type="date" id="wl-f-to"></label>
      </div>
    </details>
    <div class="wl-search-meta" id="wl-search-meta"></div>
    <div class="wl-search-results" id="wl-search-results"></div>
  `, (root) => {
    const input = root.querySelector('#wl-search-input');
    const meta = root.querySelector('#wl-search-meta');
    const results = root.querySelector('#wl-search-results');
    const fCat = root.querySelector('#wl-f-cat');
    const fTag = root.querySelector('#wl-f-tag');
    const fFrom = root.querySelector('#wl-f-from');
    const fTo = root.querySelector('#wl-f-to');

    const run = async () => {
      const q = input.value.trim();
      const cat = fCat.value, tag = fTag.value, from = isoDate(fFrom.value), to = isoDate(fTo.value);
      const hasFilter = Boolean(q || cat || tag || from || to);
      if (!hasFilter) {
        meta.textContent = '';
        results.innerHTML = `<div class="wl-search-empty">${icon('target', 28)}<p>${t('page.search.hint')}</p></div>`;
        return;
      }
      meta.textContent = t('label.searching');
      let list = q ? await search(q) : store.posts.map((post) => ({ post, snippet: post.summary || '' }));
      list = list.filter(({ post }) => {
        const date = isoDate(post.date);
        if (cat && !(post.categories || []).includes(cat)) return false;
        if (tag && !(post.tags || []).includes(tag)) return false;
        if (from && (!date || date < from)) return false;
        if (to && (!date || date > to)) return false;
        return true;
      });
      if (!list.length) {
        meta.textContent = '';
        results.innerHTML = `<div class="wl-search-empty">${icon('search', 28)}<p>${t('page.search.noResult', { q: escapeHtml(q) })}</p></div>`;
        return;
      }
      meta.textContent = t('page.search.result', { n: list.length });
      results.innerHTML = list.map(({ post, snippet }) => `
        <a class="wl-search-item" href="post.html?id=${encodeURIComponent(post.id)}">
          <strong>${highlight(post.title, q)}</strong>
          <span>${highlight(snippet, q)}</span>
          <small>${escapeHtml(post.date)} · ${escapeHtml((post.categories || [])[0] || '')}</small>
        </a>`).join('');
    };

    input.addEventListener('input', debounce(run, 200));
    [fCat, fTag, fFrom, fTo].forEach((el) => el.addEventListener('change', run));
    run();
  });
}

/** 全局事件委托：拦截所有 [data-site-modal] / [data-open-search] */
export function bindModalTriggers() {
  document.addEventListener('click', (event) => {
    const siteBtn = event.target.closest('[data-site-modal]');
    if (siteBtn) {
      event.preventDefault();
      const [source, id] = siteBtn.dataset.siteModal.split(':');
      openSiteModal(source, id);
      return;
    }
    const searchBtn = event.target.closest('[data-open-search]');
    if (searchBtn) {
      event.preventDefault();
      openSearchModal(searchBtn.dataset.openSearch || '');
      return;
    }
    // 兼容旧链接：search.html / site.html 改为模态框
    const link = event.target.closest('a[href]');
    if (link && link.origin === location.origin) {
      if (link.pathname.endsWith('/search.html')) {
        event.preventDefault();
        openSearchModal(new URLSearchParams(link.search).get('q') || '');
      } else if (link.pathname.endsWith('/site.html')) {
        const p = new URLSearchParams(link.search);
        event.preventDefault();
        openSiteModal(p.get('source') || '', p.get('id') || '');
      }
    }
  });
}
