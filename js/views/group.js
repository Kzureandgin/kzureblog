/**
 * 组合视图：展示某个组合下的全部分类与文章
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, postCard, breadcrumb, sidebar } from '../ui/components.js';

export function renderGroup(params) {
  const name = params.name;
  const group = store.groups.find((g) => g.name === name);

  if (!group) {
    setMain(`<div class="not-found">${icon('file-text', 48)}<h1>${t('notFound.group')}</h1><p>${t('notFound.groupSub', { name: name || '' })}</p><a class="btn btn-primary" href="categories.html">${t('action.backCategories')}</a></div>`);
    return;
  }

  const posts = store.getPostsByGroup(name);
  const stats = store.categoryStats();
  const byName = new Map(stats.map((c) => [c.name, c]));

  const catChips = (group.categories || []).map((catName) => {
    const cat = byName.get(catName);
    if (!cat || !cat.count) return '';
    return `<a class="chip chip-category" href="category.html?name=${encodeURIComponent(catName)}">${icon('folder', 13)}${escapeHtml(catName)} <span class="count">${cat.count}</span></a>`;
  }).join('');

  setMain(`
    ${breadcrumb([
      { label: t('label.home'), href: 'index.html' },
      { label: t('label.categories'), href: 'categories.html' },
      { label: group.name }
    ])}
    ${pageHeader(pick(group, 'name', 'nameEn'), pick(group, 'description', 'descriptionEn'), group.icon || 'layers')}
    <div class="content-layout">
      <div class="content-primary">
        <div class="group-summary">
          <span>${icon('layers', 15)}${t('group.count', { n: posts.length })}</span>
          <div class="group-cats">${catChips}</div>
        </div>
        <div class="post-list">
          ${posts.length ? posts.map(postCard).join('') : `<div class="empty-state">${icon('file-text', 36)}<p>${t('group.empty')}</p></div>`}
        </div>
      </div>
      ${sidebar()}
    </div>
  `);
}
