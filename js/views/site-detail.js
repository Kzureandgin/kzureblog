/**
 * 网站详情视图：展示网站介绍 + 立即跳转 + 返回
 */

import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, lang, pick } from '../core/i18n.js';
import { store } from '../core/store.js';
import { setMain } from '../ui/layout.js';
import { breadcrumb } from '../ui/components.js';

export function renderSiteDetail(params) {
  const source = params.source;
  const idx = parseInt(params.id, 10);

  // 数据源
  const list = source === 'links'
    ? (store.links?.links || [])
    : source === 'bookmarks'
      ? (store.bookmarks?.bookmarks || [])
      : [];

  const site = list[idx];

  if (!site) {
    setMain(`<div class="not-found">
      <div class="not-found-code">404</div>
      <h1>${t('page.404.title')}</h1>
      <p>${t('page.404.sub')}</p>
      <a class="btn btn-primary" href="index.html">${t('action.backHome')}</a>
    </div>`);
    return;
  }

  const name = pick(site, 'name', 'nameEn');
  const desc = pick(site, 'desc', 'descEn');
  const intro = pick(site, 'intro', 'introEn');
  const url = site.url || '';
  const category = pick(site, 'category', 'categoryEn');
  const backRoute = source === 'links' ? 'links.html' : 'bookmarks.html';
  const backLabel = source === 'links' ? t('nav.links') : t('nav.bookmarks');
  const host = String(url).replace(/^https?:\/\//, '').replace(/\/$/, '');

  const categoryHtml = category
    ? `<span class="site-detail-category">${icon('folder', 14)}${escapeHtml(category)}</span>`
    : '';

  setMain(`
    <article class="site-detail">
      ${breadcrumb([
        { label: t('label.home'), href: 'index.html' },
        { label: backLabel, href: backRoute },
        { label: name }
      ])}

      <header class="site-detail-head" style="--site-color:${escapeHtml(site.color || 'var(--accent)')}">
        <div class="site-detail-icon">${site.favicon ? `<img src="${escapeHtml(site.favicon)}" alt="">` : icon(site.icon || 'globe', 36)}</div>
        <div class="site-detail-heading">
          <h1>${escapeHtml(name)}</h1>
          <div class="site-detail-meta">
            ${categoryHtml}
            <span>${icon('link', 14)}${escapeHtml(host)}</span>
          </div>
        </div>
      </header>

      <div class="site-detail-body">
        <p class="site-detail-lead">${escapeHtml(desc)}</p>
        <div class="site-detail-intro">
          <h2>${icon('info', 18)}${lang() === 'en' ? 'About this site' : '网站介绍'}</h2>
          <p>${escapeHtml(intro || desc)}</p>
        </div>
      </div>

      <div class="site-detail-actions">
        <a class="btn btn-primary" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
          ${icon('external', 18)}${t('action.visitNow')}
        </a>
        <a class="btn btn-ghost" href="${backRoute}">
          ${icon('arrow-left', 18)}${t('action.exit')}
        </a>
      </div>
    </article>
  `);
}
