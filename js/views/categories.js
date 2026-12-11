/**
 * 分类总览视图：分组标签筛选 + 单行横向分类栏，文章带封面纵向滚动
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml, formatDate } from '../core/utils.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';
import { initCustomScroll } from './home.js';

const FALLBACK_GROUP = { slug: 'other', name: '其他', nameEn: 'Others' };

export function renderCategories() {
  const stats = store.categoryStats().filter((cat) => cat.count > 0);
  const fallbackCover = store.posts[0]?.cover || '';

  const groupOf = (cat) => store.groups.find((group) => (group.categories || []).includes(cat.name)) || FALLBACK_GROUP;
  const groups = store.groupStats().filter((group) => group.count > 0);
  const hasOther = stats.some((cat) => groupOf(cat).slug === FALLBACK_GROUP.slug);

  const tabs = [
    { key: 'all', label: t('search.all') },
    ...groups.map((group) => ({ key: group.slug || group.name, label: pick(group, 'name', 'nameEn') })),
    ...(hasOther ? [{ key: FALLBACK_GROUP.slug, label: t('group.other') }] : [])
  ].map((tab, index) => `
    <button type="button" class="cat-tab${index === 0 ? ' active' : ''}" data-group="${escapeHtml(tab.key)}">${escapeHtml(tab.label)}</button>
  `).join('');

  const columns = stats.map((cat) => {
    const group = groupOf(cat);
    const posts = store.getPostsByCategory(cat.name).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return `
      <section class="cat-column" data-group="${escapeHtml(group.slug || group.name)}">
        <header class="cat-column-head">
          <span class="cat-column-icon">${icon(cat.icon || 'folder', 20)}</span>
          <div class="cat-column-text">
            <h2><a href="#/category/${encodeURIComponent(cat.name)}">${escapeHtml(pick(cat, 'name', 'nameEn'))}</a></h2>
            <p>${escapeHtml(pick(cat, 'description', 'descriptionEn'))}</p>
          </div>
          <span class="cat-column-count">${cat.count}</span>
        </header>
        <div class="cat-column-list-wrap">
          <ul class="cat-column-list">
            ${posts.map((post) => `
              <li>
                <a class="cat-post" href="#/post/${encodeURIComponent(post.id)}">
                  <span class="cat-post-cover"><img src="${escapeHtml(post.cover || fallbackCover)}" alt="" loading="lazy"></span>
                  <span class="cat-post-title">${escapeHtml(pick(post, 'title', 'titleEn'))}</span>
                  <time>${escapeHtml(formatDate(post.date))}</time>
                </a>
              </li>`).join('')}
          </ul>
        </div>
      </section>`;
  }).join('');

  setMain(`
    ${pageHeader(t('page.categories.title'), t('page.categories.sub', { n: stats.length }), 'grid')}
    <div class="cat-page">
      <div class="cat-toolbar">
        <div class="cat-tabs" role="tablist">${tabs}</div>
        <span class="cat-summary">${stats.length} ${t('label.categories')} · ${store.postCount} ${t('label.articles')}</span>
      </div>
      <div class="cat-rail-wrap">
        <div class="cat-rail">
          ${columns || `<p class="cat-empty">${t('label.noPosts')}</p>`}
        </div>
      </div>
    </div>
  `);

  const railUpdate = initCustomScroll(document.querySelector('.cat-rail-wrap'), 'x');
  document.querySelectorAll('.cat-column-list').forEach((list) => initCustomScroll(list, 'y'));

  const tabsEl = document.querySelector('.cat-tabs');
  tabsEl.addEventListener('click', (event) => {
    const button = event.target.closest('.cat-tab');
    if (!button) return;
    tabsEl.querySelectorAll('.cat-tab').forEach((tab) => tab.classList.toggle('active', tab === button));
    const key = button.dataset.group;
    document.querySelectorAll('.cat-column').forEach((column) => {
      column.hidden = key !== 'all' && column.dataset.group !== key;
    });
    railUpdate();
  });
}
