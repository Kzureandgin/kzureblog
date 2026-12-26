/**
 * 共享 UI 组件
 */

import { icon } from '../core/icons.js';
import { escapeHtml, formatDate, truncate } from '../core/utils.js';
import { store } from '../core/store.js';
import { t, pick } from '../core/i18n.js';

/** 文章类型对应的图标与文字 */
const TYPE_META = {
  md: { icon: 'file-text', key: 'type.md' },
  html: { icon: 'layers', key: 'type.html' },
  video: { icon: 'video', key: 'type.video' },
  music: { icon: 'music', key: 'type.music' }
};

export function typeMeta(type) {
  const meta = TYPE_META[type] || TYPE_META.md;
  return { icon: meta.icon, label: t(meta.key) };
}

/** 标签胶囊 */
export function tagChip(name, link = true) {
  if (!name) return '';
  const label = store.tags.find((tag) => tag.name === name) ? pick(store.tags.find((tag) => tag.name === name), 'name', 'nameEn') : name;
  if (!link) return `<span class="chip chip-static">${icon('hash', 13)}${escapeHtml(label)}</span>`;
  return `<a class="chip" href="tag.html?name=${encodeURIComponent(name)}">${icon('hash', 13)}${escapeHtml(label)}</a>`;
}

/** 分类胶囊 */
export function categoryChip(name) {
  if (!name) return '';
  const cat = store.categories.find((c) => c.name === name);
  const label = cat ? pick(cat, 'name', 'nameEn') : name;
  return `<a class="chip chip-category" href="category.html?name=${encodeURIComponent(name)}">${icon('folder', 13)}${escapeHtml(label)}</a>`;
}

/** 文章卡片 */
export function postCard(post) {
  const meta = typeMeta(post.type);
  const tags = (post.tags || []).slice(0, 3).map((t) => tagChip(t)).join('');
  const cover = post.cover
    ? `<div class="post-card-cover"><img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" loading="lazy"></div>`
    : '';
  return `
    <article class="post-card">
      <div class="post-card-main">
        <div class="post-card-meta">
          <span class="meta-type">${icon(meta.icon, 15)}${meta.label}</span>
          <span class="meta-dot">·</span>
          <time datetime="${escapeHtml(post.date)}">${formatDate(post.date)}</time>
        </div>
        <h2 class="post-card-title"><a href="post.html?id=${encodeURIComponent(post.id)}">${escapeHtml(pick(post, 'title', 'titleEn'))}</a></h2>
        <p class="post-card-summary">${escapeHtml(truncate(pick(post, 'summary', 'summaryEn'), 120))}</p>
        <div class="post-card-footer">
          <div class="post-card-tags">${tags}</div>
          <a class="read-more" href="post.html?id=${encodeURIComponent(post.id)}" aria-label="${t('action.readMore')} ${escapeHtml(pick(post, 'title', 'titleEn'))}">${t('action.readMore')} ${icon('arrow-right', 16)}</a>
        </div>
      </div>
      ${cover}
    </article>`;
}

/** 文章列表（可选是否显示卡片序号） */
export function postList(posts) {
  if (!posts || !posts.length) return emptyState(t('label.noPosts'));
  return `<div class="post-list">${posts.map(postCard).join('')}</div>`;
}

/** 空状态 */
export function emptyState(text = t('label.noContent')) {
  return `<div class="empty-state">${icon('file-text', 36)}<p>${escapeHtml(text)}</p></div>`;
}

/** 分页 */
export function pagination(current, total, basePath) {
  if (total <= 1) return '';
  const pages = [];
  for (let i = 1; i <= total; i++) {
    const active = i === current ? ' active' : '';
    pages.push(`<a class="page-link${active}" href="#${basePath}${i === 1 ? '' : '/page/' + i}">${i}</a>`);
  }
  return `<nav class="pagination" aria-label="${t('label.pagination')}">${pages.join('')}</nav>`;
}

/** 页面标题区 */
export function pageHeader(title, subtitle = '', iconName = '') {
  return `
    <header class="page-header">
      <div class="page-header-icon">${icon(iconName || 'layers', 28)}</div>
      <div>
        <h1>${escapeHtml(title)}</h1>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
      </div>
    </header>`;
}

/** 侧边栏：站点简介 */
export function sidebarAbout() {
  const site = store.site;
  return `
    <div class="widget widget-about">
      <div class="widget-avatar">KZ</div>
      <h3>${escapeHtml(site?.name || '')}</h3>
      <p>${escapeHtml(site?.subtitle || '')}</p>
      <a class="widget-link" href="about.html">${t('label.learnMore')} ${icon('arrow-right', 14)}</a>
    </div>`;
}

/** 侧边栏：分类 */
export function sidebarCategories() {
  const stats = store.categoryStats();
  return `
    <div class="widget">
      <h3 class="widget-title">${icon('folder', 16)}${t('label.categoriesWidget')}</h3>
      <ul class="widget-list">
        ${stats.map((cat) => `<li><a href="category.html?name=${encodeURIComponent(cat.name)}"><span>${escapeHtml(cat.name)}</span><span class="count">${cat.count}</span></a></li>`).join('')}
      </ul>
    </div>`;
}

/** 侧边栏：标签云 */
export function sidebarTags() {
  const stats = store.tagStats();
  const max = Math.max(...stats.map((t) => t.count), 1);
  return `
    <div class="widget">
      <h3 class="widget-title">${icon('tag', 16)}${t('label.tagsWidget')}</h3>
      <div class="tag-cloud">
        ${stats.map((tag) => {
          const scale = 0.85 + (tag.count / max) * 0.4;
          return `<a class="chip" style="font-size:${scale.toFixed(2)}rem" href="tag.html?name=${encodeURIComponent(tag.name)}">${escapeHtml(tag.name)}</a>`;
        }).join('')}
      </div>
    </div>`;
}

/** 侧边栏：最新文章 */
export function sidebarRecent() {
  const recent = store.posts.slice(0, 5);
  return `
    <div class="widget">
      <h3 class="widget-title">${icon('clock', 16)}${t('label.recentWidget')}</h3>
      <ul class="widget-list recent-list">
        ${recent.map((post) => `<li><a href="post.html?id=${encodeURIComponent(post.id)}"><span>${escapeHtml(post.title)}</span></a><time>${formatDate(post.date, false)}</time></li>`).join('')}
      </ul>
    </div>`;
}

/** 完整侧边栏：已按用户要求移除 */
export function sidebar() {
  return '';
}

/** 媒体播放器（视频/音乐） */
export function mediaPlayer(post) {
  const media = post.media;
  if (!media || !media.src) return '';
  if (post.type === 'video') {
    const poster = media.poster ? ` poster="${escapeHtml(media.poster)}"` : '';
    return `<div class="media-player">
      <video controls preload="metadata"${poster} src="${escapeHtml(media.src)}">${t('label.videoUnsupported')}</video>
    </div>`;
  }
  if (post.type === 'music') {
    return `<div class="media-player media-audio">
      <div class="audio-art">${icon('music', 36)}</div>
      <audio controls preload="metadata" src="${escapeHtml(media.src)}">${t('label.audioUnsupported')}</audio>
    </div>`;
  }
  return '';
}

/** 面包屑 */
export function breadcrumb(items) {
  return `<nav class="breadcrumb">${items.map((item, idx) => {
    const last = idx === items.length - 1;
    return last
      ? `<span>${escapeHtml(item.label)}</span>`
      : `<a href="${item.href}">${escapeHtml(item.label)}</a>${icon('chevron-right', 14)}`;
  }).join('')}</nav>`;
}
