/**
 * 网站收藏视图：按分类展示网站介绍，提供「立即跳转」与「查看」入口
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, sidebar } from '../ui/components.js';

export function renderBookmarks() {
  const data = store.bookmarks || {};
  const bookmarks = data.bookmarks || [];

  // 按原始数组索引分组，保留 idx 用于详情路由
  const groups = {};
  bookmarks.forEach((bm, idx) => {
    const cat = pick(bm, 'category', 'categoryEn') || 'Other';
    (groups[cat] ||= []).push({ ...bm, _idx: idx });
  });

  const content = Object.entries(groups).map(([cat, items]) => `
    <section class="bookmark-group">
      <h2 class="bookmark-group-title">${icon('bookmark', 18)}${escapeHtml(cat)}</h2>
      <div class="site-grid">
        ${items.map((bm) => {
          const name = pick(bm, 'name', 'nameEn');
          const desc = pick(bm, 'desc', 'descEn');
          const intro = pick(bm, 'intro', 'introEn');
          return `
            <article class="site-card" style="--site-color:${escapeHtml(bm.color || 'var(--accent)')}">
              <div class="site-card-head">
                <div class="site-card-icon">${bm.favicon ? `<img src="${escapeHtml(bm.favicon)}" alt="">` : icon(bm.icon || 'globe', 24)}</div>
                <div class="site-card-title">
                  <h3>${escapeHtml(name)}</h3>
                  <span class="site-card-host">${escapeHtml(String(bm.url || '').replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span>
                </div>
              </div>
              <p class="site-card-desc">${escapeHtml(desc)}</p>
              <p class="site-card-intro">${escapeHtml((intro || desc).slice(0, 90))}${(intro || desc).length > 90 ? '…' : ''}</p>
              <div class="site-card-actions">
                <a class="btn btn-primary btn-sm" href="${escapeHtml(bm.url)}" target="_blank" rel="noopener noreferrer">
                  ${icon('external', 15)}${t('action.visitNow')}
                </a>
                <a class="btn btn-ghost btn-sm" href="site.html?source=bookmarks&id=${bm._idx}">
                  ${icon('eye', 15)}${t('action.view')}
                </a>
              </div>
            </article>`;
        }).join('')}
      </div>
    </section>`).join('');

  setMain(`
    ${pageHeader(t('page.bookmarks.title'), t('page.bookmarks.sub'), 'bookmark')}
    <div class="content-layout">
      <div class="content-primary">
        <div class="link-note">${icon('info', 18)}<p>${escapeHtml(pick(data, 'note', 'noteEn'))}</p></div>
        ${content}
      </div>
      ${sidebar()}
    </div>
  `);
}
