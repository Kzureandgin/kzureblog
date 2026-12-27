/**
 * 网站收藏视图：WhaleislandUI 数据仪表盘（纯色、无渐变）
 * 关键指标 / 分类分布 / 按分类站点卡片 / 快捷入口，「查看」以模态框打开。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);

export function renderBookmarks() {
  const data = store.bookmarks || {};
  const bookmarks = data.bookmarks || [];

  // 按原始数组索引分组，保留 idx 用于模态框路由
  const groups = {};
  bookmarks.forEach((bm, idx) => {
    const cat = pick(bm, 'category', 'categoryEn') || L('其他', 'Other');
    (groups[cat] ||= []).push({ ...bm, _idx: idx });
  });
  const groupEntries = Object.entries(groups);
  const maxGroup = Math.max(...groupEntries.map(([, items]) => items.length), 1);

  const stats = [
    { icon: 'bookmark', value: bookmarks.length, label: L('个收藏', 'Bookmarks'), href: 'bookmarks.html' },
    { icon: 'grid', value: groupEntries.length, label: L('个分类', 'Categories'), href: 'categories.html' },
    { icon: 'link', value: (store.links?.links || []).length, label: L('个友链', 'Links'), href: 'links.html' },
    { icon: 'file-text', value: store.postCount, label: L('篇文章', 'Posts'), href: 'archive.html' },
    { icon: 'tag', value: store.tagStats().length, label: L('个标签', 'Tags'), href: 'tags.html' },
    { icon: 'image', value: L('壁纸', 'Wallpapers'), label: L('最新专题', 'Latest feature'), href: 'post.html?id=wallpapers', small: true }
  ].map((s) => `
    <a class="dash-stat glass-surface${s.small ? ' dash-stat-text' : ''}" href="${s.href}">
      <span class="dash-stat-icon">${icon(s.icon, 18)}</span>
      <strong class="dash-stat-value">${escapeHtml(String(s.value))}</strong>
      <span class="dash-stat-label">${escapeHtml(s.label)}</span>
    </a>`).join('');

  const distRows = groupEntries.map(([cat, items]) => {
    const pct = Math.round((items.length / bookmarks.length) * 100);
    const bar = Math.round((items.length / maxGroup) * 100);
    return `
      <div class="dash-bar-row">
        <span class="dash-bar-label">${escapeHtml(cat)}</span>
        <span class="dash-bar-track"><span class="dash-bar-fill" style="width:${bar}%"></span></span>
        <span class="dash-bar-num">${items.length} <small>${pct}%</small></span>
      </div>`;
  }).join('');

  const content = groupEntries.map(([cat, items]) => `
    <section class="dash-group">
      <h3 class="dash-card-title">${icon('bookmark', 17)}${escapeHtml(cat)}<span class="dash-tag">${items.length}</span></h3>
      <div class="dash-grid">
        ${items.map((bm) => {
          const name = pick(bm, 'name', 'nameEn');
          const desc = pick(bm, 'desc', 'descEn');
          const intro = pick(bm, 'intro', 'introEn');
          const host = String(bm.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
          return `
            <article class="dash-card glass-surface dash-site-card">
              <div class="dash-site-head">
                <div class="dash-site-icon" style="--site-color:${escapeHtml(bm.color || 'var(--accent)')}">
                  ${bm.favicon ? `<img src="${escapeHtml(bm.favicon)}" alt="">` : icon(bm.icon || 'globe', 22)}
                </div>
                <div class="dash-site-title">
                  <h3>${escapeHtml(name)}</h3>
                  <span>${escapeHtml(host)}</span>
                </div>
              </div>
              <p class="dash-site-desc">${escapeHtml(desc)}</p>
              <p class="dash-site-intro">${escapeHtml((intro || desc).slice(0, 96))}${(intro || desc).length > 96 ? '…' : ''}</p>
              <div class="dash-site-actions">
                <a class="btn btn-primary btn-sm" href="${escapeHtml(bm.url)}" target="_blank" rel="noopener noreferrer">${icon('external', 15)}${t('action.visitNow')}</a>
                <button type="button" class="btn btn-ghost btn-sm" data-site-modal="bookmarks:${bm._idx}">${icon('eye', 15)}${t('action.view')}</button>
              </div>
            </article>`;
        }).join('')}
      </div>
    </section>`).join('');

  const navLinks = [
    { icon: 'file-text', label: t('nav.posts'), href: 'index.html' },
    { icon: 'archive', label: t('nav.archive'), href: 'archive.html' },
    { icon: 'grid', label: t('nav.categories'), href: 'categories.html' },
    { icon: 'tag', label: t('nav.tags'), href: 'tags.html' },
    { icon: 'search', label: t('nav.search'), modal: 'search' },
    { icon: 'link', label: t('nav.links'), href: 'links.html' },
    { icon: 'bookmark', label: t('nav.bookmarks'), href: 'bookmarks.html' },
    { icon: 'pen', label: t('nav.guestbook'), href: 'guestbook.html' },
    { icon: 'image', label: L('壁纸', 'Wallpapers'), href: 'post.html?id=wallpapers' },
    { icon: 'info', label: L('站点说明', 'Site Info'), href: 'site-info.html' }
  ].map((n) => `<a class="dash-nav-link" ${n.modal ? 'data-open-search' : 'href="' + n.href + '"'}>${icon(n.icon, 16)}<span>${escapeHtml(n.label)}</span></a>`).join('');

  setMain(`
    ${pageHeader(t('page.bookmarks.title'), t('page.bookmarks.sub'), 'bookmark')}
    <div class="dash-page">
      <section class="dash-stats" aria-label="${escapeHtml(L('收藏概览', 'Bookmarks overview'))}">${stats}</section>
      ${data.note ? `<div class="dash-card glass-surface dash-card-wide dash-note">${icon('info', 17)}<span>${escapeHtml(pick(data, 'note', 'noteEn'))}</span></div>` : ''}
      <section class="dash-card glass-surface dash-card-wide">
        <h3 class="dash-card-title">${icon('grid', 17)}${L('分类分布', 'Category Distribution')}</h3>
        <div class="dash-bars">${distRows}</div>
      </section>
      ${content}
      <section class="dash-card glass-surface dash-card-wide">
        <h3 class="dash-card-title">${icon('link', 17)}${L('快捷入口', 'Quick Links')}</h3>
        <div class="dash-nav-grid">${navLinks}</div>
      </section>
    </div>
  `);
}
