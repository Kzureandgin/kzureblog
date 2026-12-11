/**
 * 搜索视图：输入关键词，支持分类 / 标签 / 日期高级筛选，实时展示匹配文章
 */

import { icon } from '../core/icons.js';
import { escapeHtml, debounce } from '../core/utils.js';
import { search, highlight } from '../core/search.js';
import { store } from '../core/store.js';
import { router } from '../core/router.js';
import { t, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, sidebar } from '../ui/components.js';

/** 统一补零，便于日期字符串比较 */
function isoDate(value) {
  const parts = String(value || '').split('-');
  if (parts.length !== 3) return '';
  return parts.map((part) => part.padStart(2, '0')).join('-');
}

function option(value, label, current) {
  return `<option value="${escapeHtml(value)}"${value === current ? ' selected' : ''}>${escapeHtml(label)}</option>`;
}

export function renderSearch() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const filters = {
    category: params.get('category') || '',
    tag: params.get('tag') || '',
    from: isoDate(params.get('from')),
    to: isoDate(params.get('to'))
  };
  const hasFilters = Boolean(filters.category || filters.tag || filters.from || filters.to);

  const categoryOptions = [
    option('', t('search.all'), filters.category),
    ...store.categoryStats().map((cat) => option(cat.name, pick(cat, 'name', 'nameEn'), filters.category))
  ].join('');
  const tagOptions = [
    option('', t('search.all'), filters.tag),
    ...store.tagStats().map((tag) => option(tag.name, pick(tag, 'name', 'nameEn'), filters.tag))
  ].join('');

  setMain(`
    ${pageHeader(t('page.search.title'), t('page.search.sub'), 'search')}
    <div class="content-layout">
      <div class="content-primary">
        <div class="search-panel">
          <div class="search-field">
            ${icon('search', 20)}
            <input id="search-input" type="search" placeholder="${t('page.search.placeholder')}" autocomplete="off" aria-label="${t('nav.search')}">
            <kbd class="search-kbd">↵</kbd>
          </div>
          <details class="search-advanced"${hasFilters ? ' open' : ''}>
            <summary>${t('search.advanced')}</summary>
            <div class="search-advanced-body">
              <label>${t('search.category')}<select id="filter-category">${categoryOptions}</select></label>
              <label>${t('search.tag')}<select id="filter-tag">${tagOptions}</select></label>
              <label>${t('search.from')}<input type="date" id="filter-from" value="${escapeHtml(filters.from)}"></label>
              <label>${t('search.to')}<input type="date" id="filter-to" value="${escapeHtml(filters.to)}"></label>
              <button type="button" id="filter-apply">${t('search.apply')}</button>
            </div>
          </details>
        </div>
        <div class="search-meta" id="search-meta"></div>
        <div class="search-results" id="search-results">
          <div class="search-placeholder">${icon('target', 32)}<p>${t('page.search.hint')}</p><span>${t('page.search.hintSub')}</span></div>
        </div>
      </div>
      ${sidebar()}
    </div>
  `);

  const input = document.getElementById('search-input');
  const meta = document.getElementById('search-meta');
  const results = document.getElementById('search-results');

  const applyFilters = (list) => list.filter(({ post }) => {
    const date = isoDate(post.date);
    if (filters.category && !(post.categories || []).includes(filters.category)) return false;
    if (filters.tag && !(post.tags || []).includes(filters.tag)) return false;
    if (filters.from && (!date || date < filters.from)) return false;
    if (filters.to && (!date || date > filters.to)) return false;
    return true;
  });

  const renderResults = async (query) => {
    const q = query.trim();
    if (!q && !hasFilters) {
      meta.textContent = '';
      results.innerHTML = `<div class="search-placeholder">${icon('target', 32)}<p>${t('page.search.hint')}</p><span>${t('page.search.hintSub')}</span></div>`;
      return;
    }

    meta.textContent = t('label.searching');
    let list;
    if (q) {
      list = await search(q);
    } else {
      list = store.posts.map((post) => ({ post, snippet: post.summary || '' }));
    }
    list = applyFilters(list);

    if (!list.length) {
      meta.textContent = '';
      results.innerHTML = `<div class="search-no-result">${icon('search', 36)}<p>${t('page.search.noResult', { q: escapeHtml(q) })}</p><span>${t('page.search.tryAnother')}</span></div>`;
      return;
    }

    meta.textContent = t('page.search.result', { n: list.length });
    results.innerHTML = list.map(({ post, snippet }) => {
      const tags = (post.tags || []).slice(0, 3)
        .map((tag) => `<span class="chip chip-static">${icon('hash', 12)}${escapeHtml(tag)}</span>`).join('');
      return `
        <article class="search-result">
          <h2 class="search-result-title"><a href="#/post/${encodeURIComponent(post.id)}">${highlight(post.title, q)}</a></h2>
          <p class="search-result-snippet">${highlight(snippet, q)}</p>
          <div class="search-result-footer">
            <time>${escapeHtml(post.date)}</time>
            <div class="search-result-tags">${tags}</div>
          </div>
        </article>`;
    }).join('');
  };

  input.addEventListener('input', debounce((e) => renderResults(e.target.value), 220));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      renderResults(input.value);
    }
  });

  document.getElementById('filter-apply').addEventListener('click', () => {
    const next = new URLSearchParams();
    const q = input.value.trim();
    if (q) next.set('q', q);
    const category = document.getElementById('filter-category').value;
    const tag = document.getElementById('filter-tag').value;
    const from = document.getElementById('filter-from').value;
    const to = document.getElementById('filter-to').value;
    if (category) next.set('category', category);
    if (tag) next.set('tag', tag);
    if (from) next.set('from', from);
    if (to) next.set('to', to);
    const queryString = next.toString();
    router.navigate(`/search${queryString ? `?${queryString}` : ''}`);
  });

  const initial = params.get('q') || '';
  if (initial || hasFilters) {
    input.value = initial;
    renderResults(initial);
  } else {
    setTimeout(() => input.focus(), 0);
  }
}
