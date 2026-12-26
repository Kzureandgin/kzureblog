/**
 * 归档视图：按 年 -> 月 分组展示全部文章
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml, formatDate } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, sidebar } from '../ui/components.js';

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function renderArchive() {
  const archive = store.archive();
  const years = Object.keys(archive).sort((a, b) => b.localeCompare(a));

  const body = years.map((year) => {
    const months = archive[year];
    const yearCount = months.reduce((sum, m) => sum + m.posts.length, 0);
    return `
      <section class="archive-year">
        <h2 class="archive-year-title">${year}<span class="archive-year-count">${yearCount} ${t('label.articles')}</span></h2>
        ${months.map(({ month, posts }) => {
          const m = parseInt(month.slice(5), 10);
          const monthName = lang() === 'en' ? (MONTHS_EN[m - 1] || month) : m + '月';
          return `
            <div class="archive-month">
              <div class="archive-month-label">${monthName}<span>${posts.length}</span></div>
              <div class="archive-items">
                ${posts.map((post) => `
                  <a class="archive-item" href="post.html?id=${encodeURIComponent(post.id)}">
                    <time>${formatDate(post.date)}</time>
                    <span class="archive-item-title">${escapeHtml(pick(post, 'title', 'titleEn'))}</span>
                    ${icon('arrow-right', 15)}
                  </a>`).join('')}
              </div>
            </div>`;
        }).join('')}
      </section>`;
  }).join('');

  setMain(`
    ${pageHeader(t('page.archive.title'), t('page.archive.sub'), 'archive')}
    <div class="content-layout">
      <div class="content-primary">
        <div class="archive-list">${body}</div>
      </div>
      ${sidebar()}
    </div>
  `);
}
