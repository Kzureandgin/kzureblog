/**
 * 友联视图：展示每个网站的介绍，提供「立即跳转」与「查看」两个入口
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, sidebar } from '../ui/components.js';

export function renderLinks() {
  const data = store.links || {};
  const links = data.links || [];

  const cards = links.map((link, idx) => {
    const name = pick(link, 'name', 'nameEn');
    const desc = pick(link, 'desc', 'descEn');
    const intro = pick(link, 'intro', 'introEn');
    return `
      <article class="site-card" style="--site-color:${escapeHtml(link.color || 'var(--accent)')}">
        <div class="site-card-head">
          <div class="site-card-icon">${link.favicon ? `<img src="${escapeHtml(link.favicon)}" alt="">` : icon(link.icon || 'globe', 24)}</div>
          <div class="site-card-title">
            <h3>${escapeHtml(name)}</h3>
            <span class="site-card-host">${escapeHtml(String(link.url || '').replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span>
          </div>
        </div>
        <p class="site-card-desc">${escapeHtml(desc)}</p>
        <p class="site-card-intro">${escapeHtml((intro || desc).slice(0, 90))}${(intro || desc).length > 90 ? '…' : ''}</p>
        <div class="site-card-actions">
          <a class="btn btn-primary btn-sm" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
            ${icon('external', 15)}${t('action.visitNow')}
          </a>
          <a class="btn btn-ghost btn-sm" href="site.html?source=links&id=${idx}">
            ${icon('eye', 15)}${t('action.view')}
          </a>
        </div>
      </article>`;
  }).join('');

  setMain(`
    ${pageHeader(t('page.links.title'), t('page.links.sub'), 'link')}
    <div class="content-layout">
      <div class="content-primary">
        <div class="site-grid">${cards}</div>
        ${data.note ? `<div class="link-note">${icon('info', 18)}<p>${escapeHtml(pick(data, 'note', 'noteEn'))}</p></div>` : ''}
      </div>
      ${sidebar()}
    </div>
  `);
}
