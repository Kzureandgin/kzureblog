/**
 * 归档视图：WhaleislandUI 数据仪表盘（纯色、无渐变）
 * 关键指标 / 年度与月度分布 / 按时间排列的全部文章 / 快捷入口，全部可点击跳转。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml, formatDate } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);
const iso = (d) => String(d || '').split('-').map((x) => x.padStart(2, '0')).join('-');
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function renderArchive() {
  const archive = store.archive();
  const years = Object.keys(archive).sort((a, b) => b.localeCompare(a));
  const posts = store.posts || [];
  const total = posts.length;
  const months = years.flatMap((y) => archive[y].map((m) => ({ ...m, year: y })));
  const maxMonth = Math.max(...months.map((m) => m.posts.length), 1);
  const firstDate = [...posts].sort((a, b) => iso(a.date).localeCompare(iso(b.date)))[0]?.date || '';
  const lastDate = [...posts].sort((a, b) => iso(b.date).localeCompare(iso(a.date)))[0]?.date || '';
  const busiest = [...months].sort((a, b) => b.posts.length - a.posts.length)[0];

  const monthName = (ym) => {
    const m = parseInt(String(ym).slice(5), 10);
    return lang() === 'en' ? `${MONTHS_EN[m - 1] || ym} ${String(ym).slice(0, 4)}` : `${String(ym).slice(0, 4)} 年 ${m} 月`;
  };

  // 关键指标（全部可点击）
  const stats = [
    { icon: 'archive', value: total, label: L('篇文章', 'Posts'), href: 'archive.html' },
    { icon: 'calendar', value: years.length, label: L('个年份', 'Years'), href: '#timeline' },
    { icon: 'clock', value: months.length, label: L('个月份', 'Months'), href: '#distribution' },
    { icon: 'grid', value: store.categoryStats().filter((c) => c.count > 0).length, label: L('个分类', 'Categories'), href: 'categories.html' },
    { icon: 'tag', value: store.tagStats().length, label: L('个标签', 'Tags'), href: 'tags.html' },
    { icon: 'image', value: L('壁纸', 'Wallpapers'), label: L('最新专题', 'Latest feature'), href: 'post.html?id=wallpapers', small: true }
  ].map((s) => `
    <a class="dash-stat glass-surface${s.small ? ' dash-stat-text' : ''}" href="${s.href}">
      <span class="dash-stat-icon">${icon(s.icon, 18)}</span>
      <strong class="dash-stat-value">${escapeHtml(String(s.value))}</strong>
      <span class="dash-stat-label">${escapeHtml(s.label)}</span>
    </a>`).join('');

  // 月度分布占比条（点击跳到对应月份锚点）
  const distRows = months.map((m) => {
    const pct = Math.round((m.posts.length / total) * 100);
    const bar = Math.round((m.posts.length / maxMonth) * 100);
    return `
      <a class="dash-bar-row" href="#m-${m.month}">
        <span class="dash-bar-label">${escapeHtml(monthName(m.month))}</span>
        <span class="dash-bar-track"><span class="dash-bar-fill" style="width:${bar}%"></span></span>
        <span class="dash-bar-num">${m.posts.length} <small>${pct}%</small></span>
      </a>`;
  }).join('');

  // 按年 -> 月分组的文章列表（每篇可点击）
  const timeline = years.map((year) => {
    const yMonths = archive[year];
    const yCount = yMonths.reduce((sum, m) => sum + m.posts.length, 0);
    return `
      <div class="dash-archive-year">
        <h4 class="dash-archive-year-title">${year}<span class="dash-tag">${yCount} ${t('label.articles')}</span></h4>
        ${yMonths.map(({ month, posts }) => {
          const m = parseInt(month.slice(5), 10);
          const label = lang() === 'en' ? (MONTHS_EN[m - 1] || month) : m + '月';
          return `
            <div class="dash-archive-month" id="m-${month}">
              <div class="dash-archive-month-label">${escapeHtml(label)}<span>${posts.length}</span></div>
              <div class="dash-posts">
                ${posts.map((post) => `
                  <a class="dash-post-row" href="post.html?id=${encodeURIComponent(post.id)}">
                    <span class="dash-post-title">${escapeHtml(pick(post, 'title', 'titleEn'))}</span>
                    <span class="dash-post-meta">${escapeHtml((post.categories || [])[0] || '')} · ${escapeHtml(formatDate(post.date))}</span>
                  </a>`).join('')}
              </div>
            </div>`;
        }).join('')}
      </div>`;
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
    ${pageHeader(t('page.archive.title'), t('page.archive.sub'), 'archive')}
    <div class="dash-page">
      <section class="dash-stats" aria-label="${escapeHtml(L('归档概览', 'Archive overview'))}">
        ${stats}
      </section>

      <div class="dash-grid">
        <section class="dash-card glass-surface dash-card-wide" id="distribution">
          <h3 class="dash-card-title">${icon('clock', 17)}${L('月度分布', 'Monthly Distribution')}</h3>
          <div class="dash-kv-grid" style="margin-bottom:16px">
            <div class="dash-kv"><span>${L('首篇文章', 'First post')}</span><strong>${escapeHtml(firstDate || '-')}</strong></div>
            <div class="dash-kv"><span>${L('最近更新', 'Last update')}</span><strong>${escapeHtml(lastDate || '-')}</strong></div>
            <div class="dash-kv"><span>${L('最高产月份', 'Busiest month')}</span><strong>${escapeHtml(busiest ? monthName(busiest.month) : '-')}</strong></div>
          </div>
          <div class="dash-bars">${distRows}</div>
        </section>

        <section class="dash-card glass-surface dash-card-wide" id="timeline">
          <h3 class="dash-card-title">${icon('archive', 17)}${L('全部文章', 'All Posts')}</h3>
          <div class="dash-archive">${timeline}</div>
        </section>

        <section class="dash-card glass-surface dash-card-wide">
          <h3 class="dash-card-title">${icon('link', 17)}${L('快捷入口', 'Quick Links')}</h3>
          <div class="dash-nav-grid">${navLinks}</div>
        </section>
      </div>
    </div>
  `);
}
