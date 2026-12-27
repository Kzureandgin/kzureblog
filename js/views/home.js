/**
 * 首页视图：灰度极简风格，三个发布区 + 单行横向分类栏
 * 分类横滑与文章竖滑使用自绘滚动条；搜索入口在分类标题右侧，点击弹出模态框
 */

import { store } from '../core/store.js';
import { escapeHtml, debounce, sortByDateDesc } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { pick } from '../core/i18n.js';
import { search } from '../core/search.js';
import { setMain } from '../ui/layout.js';

const FALLBACK_CATEGORY = { name: '其他', nameEn: 'Others' };

/** 按当前语言把日期格式化为“12月5日”/“Dec 5” */
function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return escapeHtml(value || '');
  return escapeHtml(
    new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-US' : 'zh-CN', {
      month: 'short',
      day: 'numeric'
    }).format(date)
  );
}

/** 统一补零，便于日期字符串比较 */
function isoDate(value) {
  const parts = String(value || '').split('-');
  if (parts.length !== 3) return '';
  return parts.map((part) => part.padStart(2, '0')).join('-');
}

/** 发布区卡片：封面背景 + 渐变遮罩 + 标题 */
function releaseCard(post, label, modifier, fallbackCover) {
  if (!post) return '';
  const cover = post.cover || fallbackCover || '';
  return `
    <a class="home-release-card home-release-${modifier}" href="post.html?id=${encodeURIComponent(post.id)}">
      ${cover ? `<span class="home-release-cover"><img src="${escapeHtml(cover)}" alt="" loading="lazy"></span>` : ''}
      <span class="home-release-scrim"></span>
      <span class="home-release-body">
        <span class="home-release-label">${escapeHtml(pick(label, 'label', 'labelEn'))}</span>
        <span class="home-release-title">${escapeHtml(pick(post, 'title', 'titleEn'))}</span>
        <time>${formatDate(post.date)}</time>
      </span>
    </a>`;
}

/** 文章卡片：封面图 + 标题 + 日期 */
function articleCard(post, fallbackCover) {
  const cover = post.cover || fallbackCover || '';
  return `
    <li class="home-column-item">
      <a class="home-article" href="post.html?id=${encodeURIComponent(post.id)}">
        <span class="home-article-cover">
          ${cover ? `<img src="${escapeHtml(cover)}" alt="" loading="lazy">` : ''}
        </span>
        <span class="home-article-body">
          <span class="home-article-title">${escapeHtml(pick(post, 'title', 'titleEn'))}</span>
          <time>${formatDate(post.date)}</time>
        </span>
      </a>
    </li>`;
}

/**
 * 自绘滚动条：隐藏原生滚动条，用轨道 + 滑块实现横向/纵向滚动。
 * options.both 仅在横向滚动时生效，会在容器上下各放一条轨道并同步。
 */
export function initCustomScroll(element, axis, options = {}) {
  const vertical = axis === 'y';
  const both = !vertical && options.both === true;
  const host = element.parentElement;
  const tracks = [];

  const addTrack = (position) => {
    const track = document.createElement('div');
    track.className = `custom-scroll-track custom-scroll-track-${axis}${position ? ` custom-scroll-track-${axis}-${position}` : ''}`;
    const thumb = document.createElement('span');
    thumb.className = 'custom-scroll-thumb';
    track.appendChild(thumb);
    host.appendChild(track);
    tracks.push({ track, thumb });
  };
  addTrack();
  if (both) addTrack('top');
  element.classList.add('custom-scroll-hidden');

  const metrics = () => {
    const viewport = vertical ? element.clientHeight : element.clientWidth;
    const total = vertical ? element.scrollHeight : element.scrollWidth;
    const trackSize = vertical ? tracks[0].track.clientHeight : tracks[0].track.clientWidth;
    const maxScroll = Math.max(0, total - viewport);
    const thumbSize = trackSize > 0 && total > 0
      ? Math.max(24, Math.round(trackSize * viewport / total))
      : 24;
    const maxOffset = Math.max(0, trackSize - thumbSize);
    return { viewport, total, trackSize, maxScroll, thumbSize, maxOffset };
  };

  const update = () => {
    const m = metrics();
    const hidden = m.maxScroll <= 1 || m.trackSize <= 0;
    const offset = m.maxScroll > 0
      ? Math.round(m.maxOffset * (vertical ? element.scrollTop : element.scrollLeft) / m.maxScroll)
      : 0;
    tracks.forEach(({ track, thumb }) => {
      if (hidden) {
        track.style.display = 'none';
        return;
      }
      track.style.display = '';
      if (vertical) {
        thumb.style.height = `${m.thumbSize}px`;
        thumb.style.top = `${offset}px`;
      } else {
        thumb.style.width = `${m.thumbSize}px`;
        thumb.style.left = `${offset}px`;
      }
    });
  };

  element.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  element._updateCustomScroll = update;
  update();

  let dragging = false;
  let startPointer = 0;
  let startScroll = 0;
  let activeThumb = null;

  tracks.forEach(({ track, thumb }) => {
    thumb.addEventListener('pointerdown', (event) => {
      dragging = true;
      activeThumb = thumb;
      startPointer = vertical ? event.clientY : event.clientX;
      startScroll = vertical ? element.scrollTop : element.scrollLeft;
      thumb.classList.add('dragging');
      thumb.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    thumb.addEventListener('pointermove', (event) => {
      if (!dragging || activeThumb !== thumb) return;
      const m = metrics();
      if (m.maxOffset <= 0) return;
      const delta = (vertical ? event.clientY : event.clientX) - startPointer;
      const scroll = startScroll + delta * m.maxScroll / m.maxOffset;
      if (vertical) element.scrollTop = scroll;
      else element.scrollLeft = scroll;
    });
    const stopDrag = () => {
      if (activeThumb !== thumb) return;
      dragging = false;
      activeThumb = null;
      thumb.classList.remove('dragging');
    };
    thumb.addEventListener('pointerup', stopDrag);
    thumb.addEventListener('pointercancel', stopDrag);

    track.addEventListener('pointerdown', (event) => {
      if (event.target === thumb) return;
      const m = metrics();
      if (m.maxScroll <= 0) return;
      const rect = track.getBoundingClientRect();
      const ratio = vertical
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width;
      const scroll = Math.max(0, Math.min(1, ratio)) * m.maxScroll;
      if (vertical) element.scrollTop = scroll;
      else element.scrollLeft = scroll;
    });
  });

  return update;
}

export function renderHome(params, path) {
  const site = store.site;
  const posts = store.posts;
  const fallbackCover = posts[0]?.cover || '';

  // 按索引中的分类顺序排列，未归入任何分类的文章放到最后
  const sections = store.categoryStats().map((cat) => ({
    category: cat,
    posts: store.getPostsByCategory(cat.name)
  })).filter((section) => section.posts.length > 0);

  const categorized = new Set(sections.flatMap((section) => section.posts.map((post) => post.id)));
  const uncategorized = posts.filter((post) => !categorized.has(post.id));
  if (uncategorized.length) {
    sections.push({ category: FALLBACK_CATEGORY, posts: uncategorized });
  }

  sections.forEach((section) => {
    section.posts = sortByDateDesc(section.posts);
  });

  const columnsHtml = sections.map(({ category, posts: list }) => `
    <section class="home-column">
      <header class="home-column-head">
        <h2><a href="category.html?name=${encodeURIComponent(category.name)}">${escapeHtml(pick(category, 'name', 'nameEn'))}</a></h2>
        <span class="home-column-count">${list.length}</span>
      </header>
      <div class="home-column-list-wrap">
        <ul class="home-column-list">
          ${list.map((post) => articleCard(post, fallbackCover)).join('')}
        </ul>
      </div>
    </section>`).join('');

  // 发布区取按日期倒序的前三篇，标签由日期顺序自动决定
  const latest = sortByDateDesc(posts).slice(0, 3);
  const releaseCover = fallbackCover;
  const labels = {
    first: { label: '最新发布', labelEn: 'Latest' },
    second: { label: '近期发布', labelEn: 'Recent' },
    third: { label: '更早发布', labelEn: 'Earlier' }
  };
  const text = {
    search: { label: '搜索', labelEn: 'Search' },
    all: { label: '全部', labelEn: 'All' },
    category: { label: '分类', labelEn: 'Category' },
    tag: { label: '标签', labelEn: 'Tag' },
    from: { label: '起始日期', labelEn: 'From' },
    to: { label: '结束日期', labelEn: 'To' },
    categories: { label: '分类文章', labelEn: 'Posts by Category' },
    articles: { label: '篇文章', labelEn: 'posts' },
    hint: { label: '输入关键词或选择筛选条件', labelEn: 'Enter a keyword or choose filters' },
    noResult: { label: '没有找到相关内容', labelEn: 'No results found' },
    viewAll: { label: '查看全部结果', labelEn: 'View all results' },
    empty: { label: '这里还没有文章', labelEn: 'No posts here yet' }
  };
  const tr = (item) => escapeHtml(pick(item, 'label', 'labelEn'));

  const categoryOptions = [
    `<option value="">${tr(text.all)}</option>`,
    ...store.categoryStats().map((cat) => `<option value="${escapeHtml(cat.name)}">${escapeHtml(pick(cat, 'name', 'nameEn'))}</option>`)
  ].join('');
  const tagOptions = [
    `<option value="">${tr(text.all)}</option>`,
    ...store.tagStats().map((tag) => `<option value="${escapeHtml(tag.name)}">${escapeHtml(pick(tag, 'name', 'nameEn'))}</option>`)
  ].join('');

  setMain(`
    <header class="home-intro">
      <p class="home-kicker">${escapeHtml(pick(site || {}, 'subtitle', 'subtitleEn'))}</p>
      <h1>${escapeHtml(site?.brand || 'Kzure Lab')}</h1>
    </header>

    <section class="home-release" aria-label="${tr(labels.first)}">
      ${releaseCard(latest[2], labels.third, 'third', releaseCover)}
      ${releaseCard(latest[0], labels.first, 'first', releaseCover)}
      ${releaseCard(latest[1], labels.second, 'second', releaseCover)}
    </section>

    <section class="home-columns-wrap">
      <div class="home-columns-head">
        <strong>${tr(text.categories)}</strong>
        <div class="home-columns-actions">
          <span>${posts.length} ${tr(text.articles)}</span>
          <button type="button" class="home-search-open" id="home-search-open">${icon('search', 16)}${tr(text.search)}</button>
        </div>
      </div>
      <div class="home-columns-scroll-wrap">
        <div class="home-columns-scroll">
          <div class="home-columns">
            ${columnsHtml || `<p class="home-empty">${tr(text.empty)}</p>`}
          </div>
        </div>
      </div>
    </section>

    <div class="home-search-modal" id="home-search-modal" hidden>
      <div class="home-search-backdrop" data-close-search></div>
      <div class="home-search-dialog" role="dialog" aria-modal="true" aria-label="${tr(text.search)}">
        <header class="home-search-dialog-head">
          <strong>${tr(text.search)}</strong>
          <button type="button" class="home-search-close" data-close-search aria-label="关闭">×</button>
        </header>
        <div class="home-search-dialog-body">
          <div class="home-search-field">
            ${icon('search', 18)}
            <input id="home-modal-input" type="search" placeholder="${tr(text.hint)}" autocomplete="off">
          </div>
          <div class="home-search-filters">
            <label>${tr(text.category)}<select id="home-modal-category">${categoryOptions}</select></label>
            <label>${tr(text.tag)}<select id="home-modal-tag">${tagOptions}</select></label>
            <label>${tr(text.from)}<input type="date" id="home-modal-from"></label>
            <label>${tr(text.to)}<input type="date" id="home-modal-to"></label>
          </div>
          <div class="home-search-dropdown-wrap">
            <div class="home-search-dropdown" id="home-search-dropdown"></div>
          </div>
          <div class="home-search-dialog-foot">
            <span>${tr(text.hint)}</span>
            <button type="button" id="home-modal-submit">${tr(text.viewAll)}</button>
          </div>
        </div>
      </div>
    </div>
  `);

  const $ = (selector) => document.querySelector(selector);
  const modal = $('#home-search-modal');
  const input = $('#home-modal-input');
  const dropdown = $('#home-search-dropdown');

  // 自绘滚动条
  initCustomScroll($('.home-columns-scroll'), 'x', { both: true });
  document.querySelectorAll('.home-column-list').forEach((list) => initCustomScroll(list, 'y'));
  initCustomScroll(dropdown, 'y');

  const modalFilters = () => ({
    category: $('#home-modal-category').value,
    tag: $('#home-modal-tag').value,
    from: isoDate($('#home-modal-from').value),
    to: isoDate($('#home-modal-to').value)
  });
  const matchesFilters = (post, filters) => {
    const date = isoDate(post.date);
    if (filters.category && !(post.categories || []).includes(filters.category)) return false;
    if (filters.tag && !(post.tags || []).includes(filters.tag)) return false;
    if (filters.from && (!date || date < filters.from)) return false;
    if (filters.to && (!date || date > filters.to)) return false;
    return true;
  };

  const renderDropdown = async () => {
    const q = input.value.trim();
    const filters = modalFilters();
    const hasAny = q || filters.category || filters.tag || filters.from || filters.to;
    if (!hasAny) {
      dropdown.innerHTML = `<div class="home-search-hint">${tr(text.hint)}</div>`;
      dropdown._updateCustomScroll?.();
      return;
    }
    let list;
    if (q) list = await search(q);
    else list = store.posts.map((post) => ({ post, snippet: post.summary || '' }));
    list = list.filter(({ post }) => matchesFilters(post, filters)).slice(0, 8);
    if (!list.length) {
      dropdown.innerHTML = `<div class="home-search-hint">${tr(text.noResult)}</div>`;
      dropdown._updateCustomScroll?.();
      return;
    }
    dropdown.innerHTML = list.map(({ post }) => {
      const cat = (post.categories || [])[0]
        ? store.categories.find((item) => item.name === post.categories[0]) || { name: post.categories[0] }
        : FALLBACK_CATEGORY;
      return `
        <button type="button" class="home-search-option" data-id="${escapeHtml(post.id)}">
          <span class="home-search-option-title">${escapeHtml(pick(post, 'title', 'titleEn'))}</span>
          <span class="home-search-option-meta">${formatDate(post.date)} · ${escapeHtml(pick(cat, 'name', 'nameEn'))}</span>
        </button>`;
    }).join('');
    dropdown._updateCustomScroll?.();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.removeEventListener('keydown', onModalKeydown);
  };
  const onModalKeydown = (event) => {
    if (event.key === 'Escape') closeModal();
  };
  const openModal = () => {
    modal.hidden = false;
    document.addEventListener('keydown', onModalKeydown);
    setTimeout(() => input.focus(), 0);
    renderDropdown();
  };

  $('#home-search-open').addEventListener('click', openModal);
  modal.querySelectorAll('[data-close-search]').forEach((element) => {
    element.addEventListener('click', closeModal);
  });
  input.addEventListener('input', debounce(renderDropdown, 200));
  ['#home-modal-category', '#home-modal-tag', '#home-modal-from', '#home-modal-to']
    .forEach((selector) => $(selector).addEventListener('change', renderDropdown));
  dropdown.addEventListener('click', (event) => {
    const option = event.target.closest('.home-search-option');
    if (!option) return;
    closeModal();
    location.href = 'post.html?id=' + encodeURIComponent(option.dataset.id);
  });
  $('#home-modal-submit').addEventListener('click', () => {
    const q = input.value.trim();
    closeModal();
    document.dispatchEvent(new CustomEvent('fans:search', { detail: { query: q } }));
  });
}
