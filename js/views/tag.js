/**
 * 标签详情视图：某个标签下的文章列表
 */

import { store } from '../core/store.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, postList, breadcrumb, sidebar } from '../ui/components.js';

export function renderTag(params) {
  const name = params.name;
  const posts = store.getPostsByTag(name);
  const tag = store.tags.find((t) => t.name === name);
  const label = tag ? pick(tag, 'name', 'nameEn') : name || '';

  setMain(`
    ${breadcrumb([
      { label: t('label.home'), href: 'index.html' },
      { label: t('label.tags'), href: 'tags.html' },
      { label: label }
    ])}
    ${pageHeader(`# ${label}`, `${label} · ${t('label.allArticles')}`, 'tag')}
    <div class="content-layout">
      <div class="content-primary">
        ${postList(posts)}
      </div>
      ${sidebar()}
    </div>
  `);
}
