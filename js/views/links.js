/**
 * 友情链接视图：WhaleislandUI 数据仪表盘（纯色、无渐变）
 * 关键指标 / 站点卡片 / 快捷入口，「查看」以 WhaleislandUI 模态框打开。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);

export function renderLinks() {
  const data = store.links || {};
  const links = data.links || [];
  const cats = {};
  links.forEach((link) => {
    const c = pick(link, 'category', 'categoryEn') || L('其他', 'Other');
    (cats[c] ||= []).push(link);
  });
  const catCount = Object.keys(cats).length;

  const stats = [
    { icon: 'link', value: links.length, label: L('个友链', 'Links'), href: 'links.html' },
    { icon: 'grid', value: catCount, label: L('个分类', 'Categories'), href: 'categories.html' },
    { icon: 'bookmark', value: (store.bookmarks?.bookmarks || []).length, label: L('个收藏', 'Bookmarks'), href: 'bookmarks.html' },
    { icon: 'file-text', value: store.postCount, label: L('篇文章', 'Posts'), href: 'archive.html' },
    { icon: 'tag', value: store.tagStats().length, label: L('个标签', 'Tags'), href: 'tags.html' },
    { icon: 'image', value: L('壁纸', 'Wallpapers'), label: L('最新专题', 'Latest feature'), href: 'post.html?id=wallpapers', small: true }
  ].map((s) => `
    <a class="dash-stat glass-surface${s.small ? ' dash-stat-text' : ''}" href="${s.href}">
      <span class="dash-stat-icon">${icon(s.icon, 18)}</span>
      <strong class="dash-stat-value">${escapeHtml(String(s.value))}</strong>
      <span class="dash-stat-label">${escapeHtml(s.label)}</span>
    </a>`).join('');

  const cards = links.map((link, idx) => {
    const name = pick(link, 'name', 'nameEn');
    const desc = pick(link, 'desc', 'descEn');
    const intro = pick(link, 'intro', 'introEn');
    const host = String(link.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
    const cat = pick(link, 'category', 'categoryEn');
    return `
      <article class="dash-card glass-surface dash-site-card">
        <div class="dash-site-head">
          <div class="dash-site-icon" style="--site-color:${escapeHtml(link.color || 'var(--accent)')}">
            ${link.favicon ? `<img src="${escapeHtml(link.favicon)}" alt="">` : icon(link.icon || 'globe', 22)}
          </div>
          <div class="dash-site-title">
            <h3>${escapeHtml(name)}</h3>
            <span>${escapeHtml(host)}</span>
          </div>
        </div>
        ${cat ? `<span class="dash-tag">${escapeHtml(cat)}</span>` : ''}
        <p class="dash-site-desc">${escapeHtml(desc)}</p>
        <p class="dash-site-intro">${escapeHtml((intro || desc).slice(0, 96))}${(intro || desc).length > 96 ? '…' : ''}</p>
        <div class="dash-site-actions">
          <a class="btn btn-primary btn-sm" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${icon('external', 15)}${t('action.visitNow')}</a>
          <button type="button" class="btn btn-ghost btn-sm" data-site-modal="links:${idx}">${icon('eye', 15)}${t('action.view')}</button>
        </div>
      </article>`;
  }).join('');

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
    ${pageHeader(t('page.links.title'), t('page.links.sub'), 'link')}
    <div class="dash-page">
      <section class="dash-stats" aria-label="${escapeHtml(L('友链概览', 'Links overview'))}">${stats}</section>
      ${data.note ? `<div class="dash-card glass-surface dash-card-wide dash-note">${icon('info', 17)}<span>${escapeHtml(pick(data, 'note', 'noteEn'))}</span></div>` : ''}
      <div class="dash-grid">
        ${cards}
        <section class="dash-card glass-surface dash-card-wide">
          <h3 class="dash-card-title">${icon('link', 17)}${L('快捷入口', 'Quick Links')}</h3>
          <div class="dash-nav-grid">${navLinks}</div>
        </section>
      </div>
    </div>
  `);
}
