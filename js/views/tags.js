/**
 * 标签总览视图：WhaleislandUI 数据仪表盘（纯色、无渐变）
 * 关键指标 / 标签分布 / 全部标签 / 最近文章 / 快捷入口，全部可点击跳转。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);
const iso = (d) => String(d || '').split('-').map((x) => x.padStart(2, '0')).join('-');

export function renderTags() {
  const stats = store.tagStats();
  const posts = store.posts || [];
  const max = Math.max(...stats.map((x) => x.count), 1);
  const totalUses = stats.reduce((s, x) => s + x.count, 0);
  const topTag = stats[0];
  const avg = stats.length ? (totalUses / stats.length).toFixed(2) : '0';
  const dateSorted = [...posts].sort((a, b) => iso(b.date).localeCompare(iso(a.date)));

  // 关键指标（全部可点击）
  const statItems = [
    { icon: 'tag', value: stats.length, label: L('个标签', 'Tags'), href: 'tags.html' },
    { icon: 'layers', value: totalUses, label: L('次标签引用', 'Tag uses'), href: 'tags.html' },
    { icon: 'hash', value: topTag ? pick(topTag, 'name', 'nameEn') : '-', label: L('最多使用', 'Most used'), href: topTag ? `tag.html?name=${encodeURIComponent(topTag.name)}` : 'tags.html', small: true },
    { icon: 'archive', value: avg, label: L('平均每标签', 'Avg / tag'), href: 'archive.html' },
    { icon: 'grid', value: store.categoryStats().filter((c) => c.count > 0).length, label: L('个分类', 'Categories'), href: 'categories.html' },
    { icon: 'file-text', value: posts.length, label: L('篇文章', 'Posts'), href: 'archive.html' }
  ].map((s) => `
    <a class="dash-stat glass-surface${s.small ? ' dash-stat-text' : ''}" href="${s.href}">
      <span class="dash-stat-icon">${icon(s.icon, 18)}</span>
      <strong class="dash-stat-value">${escapeHtml(String(s.value))}</strong>
      <span class="dash-stat-label">${escapeHtml(s.label)}</span>
    </a>`).join('');

  // 标签占比条（全部可点击）
  const bars = stats.map((tag) => {
    const pct = Math.round((tag.count / totalUses) * 100);
    const bar = Math.round((tag.count / max) * 100);
    return `
      <a class="dash-bar-row" href="tag.html?name=${encodeURIComponent(tag.name)}">
        <span class="dash-bar-label">${escapeHtml(pick(tag, 'name', 'nameEn'))}</span>
        <span class="dash-bar-track"><span class="dash-bar-fill" style="width:${bar}%"></span></span>
        <span class="dash-bar-num">${tag.count} <small>${pct}%</small></span>
      </a>`;
  }).join('');

  // 标签云（全部可点击）
  const cloud = stats.map((tag) => {
    const scale = 0.82 + (tag.count / max) * 0.45;
    return `<a class="tag-cloud-item" style="font-size:${scale.toFixed(2)}rem" href="tag.html?name=${encodeURIComponent(tag.name)}">
      ${icon('hash', 14)}<span>${escapeHtml(pick(tag, 'name', 'nameEn'))}</span><sup>${tag.count}</sup>
    </a>`;
  }).join('');

  // 最近文章（链接到文章页）
  const recentRows = dateSorted.slice(0, 8).map((p) => {
    const tag = (p.tags || [])[0] || '';
    return `
      <a class="dash-post-row" href="post.html?id=${encodeURIComponent(p.id)}">
        <span class="dash-post-title">${escapeHtml(pick(p, 'title', 'titleEn'))}</span>
        <span class="dash-post-meta">${tag ? `#${escapeHtml(tag)} · ` : ''}${escapeHtml(p.date)}</span>
      </a>`;
  }).join('');

  // 快捷入口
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
  ].map((n) => `
    <a class="dash-nav-link" ${n.modal ? 'data-open-search' : 'href="' + n.href + '"'}>${icon(n.icon, 16)}<span>${escapeHtml(n.label)}</span></a>`).join('');

  setMain(`
    ${pageHeader(t('page.tags.title'), t('page.tags.sub'), 'tag')}
    <div class="dash-page">
      <section class="dash-stats" aria-label="${escapeHtml(L('标签概览', 'Tag overview'))}">
        ${statItems}
      </section>

      <div class="dash-grid">
        <section class="dash-card glass-surface dash-card-wide">
          <h3 class="dash-card-title">${icon('hash', 17)}${L('标签分布', 'Tag Distribution')}</h3>
          <div class="dash-bars">${bars}</div>
        </section>

        <section class="dash-card glass-surface dash-card-wide">
          <h3 class="dash-card-title">${icon('tag', 17)}${L('标签云', 'Tag Cloud')}</h3>
          <div class="tag-cloud-large">${cloud}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('clock', 17)}${L('最近文章', 'Recent Posts')} <small class="dash-card-more"><a href="archive.html">${L('归档', 'Archive')} →</a></small></h3>
          <div class="dash-posts">${recentRows}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('link', 17)}${L('快捷入口', 'Quick Links')}</h3>
          <div class="dash-nav-grid">${navLinks}</div>
        </section>
      </div>
    </div>
  `);
}
