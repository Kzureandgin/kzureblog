/**
 * 分类详情视图：某个分类下的文章列表
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, postList, breadcrumb, sidebar } from '../ui/components.js';

export function renderCategory(params) {
  const name = params.name;
  const cat = store.categories.find((c) => c.name === name);
  const posts = store.getPostsByCategory(name);
  const group = store.getGroupOfCategory(name);

  const crumbs = [
    { label: t('label.home'), href: 'index.html' },
    { label: t('label.categories'), href: 'categories.html' }
  ];
  if (group) crumbs.push({ label: pick(group, 'name', 'nameEn'), href: `group.html?name=${encodeURIComponent(group.name)}` });
  crumbs.push({ label: cat ? pick(cat, 'name', 'nameEn') : name || '' });

  setMain(`
    ${breadcrumb(crumbs)}
    ${pageHeader(cat ? pick(cat, 'name', 'nameEn') : name || t('label.categories'), cat ? pick(cat, 'description', 'descriptionEn') : '', cat?.icon || 'folder')}
    <div class="content-layout">
      <div class="content-primary">
        ${posts.length ? `<div class="group-summary"><span>${icon('layers', 15)}${posts.length} ${t('label.articles')}</span></div>` : ''}
        ${postList(posts)}
      </div>
      ${sidebar()}
    </div>
  `);
}
