/**
 * 文章详情视图
 * 根据 type 分派渲染：md（Markdown 组件）/ html（原文注入）/ video / music
 * 标题、摘要按语言切换；正文保留原文。
 */

import { store } from '../core/store.js';
import { markdown } from '../core/markdown.js';
import { icon } from '../core/icons.js';
import { escapeHtml, formatDate, readingTime } from '../core/utils.js';
import { t, lang, pick } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { tagChip, categoryChip, breadcrumb, mediaPlayer, typeMeta } from '../ui/components.js';

export async function renderPost(params) {
  const post = store.getPost(params.id);
  if (!post) {
    setMain(`<div class="not-found">${icon('file-text', 48)}<h1>${t('notFound.post')}</h1><p>${t('notFound.postSub', { id: params.id || '' })}</p><a class="btn btn-primary" href="index.html">${t('action.backHome')}</a></div>`);
    return;
  }

  let contentHtml = '';
  try {
    const raw = await store.getPostContent(post);
    if (post.type === 'html') {
      contentHtml = raw;
    } else {
      const body = String(raw || '').replace(/^\s*#\s+[^\n]+\n?/, '');
      contentHtml = markdown.render(body);
    }
  } catch (err) {
    contentHtml = `<p class="error-note">${escapeHtml(err.message)}</p>`;
  }

  const title = pick(post, 'title', 'titleEn');
  const summary = pick(post, 'summary', 'summaryEn');
  const meta = typeMeta(post.type);
  const player = mediaPlayer(post);
  const categories = (post.categories || []).map(categoryChip).join('');
  const tags = (post.tags || []).map(tagChip).join('');
  const prev = store.getPrevPost(post);
  const next = store.getNextPost(post);
  const related = store.getRelatedPosts(post, 3);

  const relatedHtml = related.length ? `
    <section class="related-section">
      <h2 class="related-title">${icon('layers', 18)}${t('label.related')}</h2>
      <div class="related-grid">
        ${related.map((item) => `
          <a class="related-card" href="post.html?id=${encodeURIComponent(item.id)}">
            <span class="related-category">${escapeHtml((item.categories || [])[0] || t('label.articles'))}</span>
            <strong>${escapeHtml(pick(item, 'title', 'titleEn'))}</strong>
            <span class="related-summary">${escapeHtml(pick(item, 'summary', 'summaryEn').slice(0, 60))}…</span>
          </a>`).join('')}
      </div>
    </section>` : '';

  const navHtml = (prev || next) ? `
    <nav class="post-nav">
      ${prev ? `<a class="post-nav-item prev" href="post.html?id=${encodeURIComponent(prev.id)}"><span class="post-nav-dir">${icon('arrow-left', 15)}${t('label.prev')}</span><strong>${escapeHtml(pick(prev, 'title', 'titleEn'))}</strong></a>` : '<div class="post-nav-item"></div>'}
      ${next ? `<a class="post-nav-item next" href="post.html?id=${encodeURIComponent(next.id)}"><span class="post-nav-dir">${t('label.next')}${icon('arrow-right', 15)}</span><strong>${escapeHtml(pick(next, 'title', 'titleEn'))}</strong></a>` : '<div class="post-nav-item"></div>'}
    </nav>` : '';

  const translateNote = lang() === 'en'
    ? `<div class="translate-note">${icon('info', 15)}${t('translate.note')}</div>`
    : '';

  // 分享链接：使用站点规范地址，保证在本地预览时分享的仍是线上文章地址
  const shareUrl = `${String(store.site?.url || '').replace(/\/$/, '')}/post.html?id=${encodeURIComponent(post.id)}`;
  const encUrl = encodeURIComponent(shareUrl);
  const encTitle = encodeURIComponent(title);
  const encDesc = encodeURIComponent(summary || '');

  setMain(`
    <article class="post-detail">
      <div class="post-detail-head">
        ${breadcrumb([
          { label: t('label.home'), href: 'index.html' },
          { label: t('nav.archive'), href: 'archive.html' },
          { label: title }
        ])}
        <div class="post-type-badge">${icon(meta.icon, 15)}${meta.label}</div>
        <h1 class="post-title">${escapeHtml(title)}</h1>
        ${summary ? `<p class="post-summary">${escapeHtml(summary)}</p>` : ''}
        ${translateNote}
        <div class="post-meta">
          <span>${icon('calendar', 16)}<time datetime="${escapeHtml(post.date)}">${formatDate(post.date)}</time></span>
          <span>${icon('clock', 16)}${readingTime(contentHtml)}</span>
          <span>${icon('user', 16)}${escapeHtml(store.site?.author || '')}</span>
        </div>
        ${(categories || tags) ? `<div class="post-taxonomy">${categories}${tags}</div>` : ''}
      </div>

      ${post.cover ? `<div class="post-detail-cover"><img src="${escapeHtml(post.cover)}" alt="${escapeHtml(title)}"></div>` : ''}

      ${player}

      <div class="post-content prose ${post.type === 'html' ? 'prose-html' : ''}">
        ${contentHtml}
      </div>

      <div class="post-end">
        <span class="post-end-line"></span>
        <span class="post-end-mark">${icon('quote', 20)}</span>
        <span class="post-end-line"></span>
      </div>

      <section class="post-share" aria-label="${t('label.share')}">
        <span class="post-share-label">${icon('share', 15)}${t('label.share')}</span>
        <div class="post-share-actions">
          <button type="button" class="post-share-btn" data-share="copy" data-url="${escapeHtml(shareUrl)}" title="${t('action.copyLink')}" aria-label="${t('action.copyLink')}">
            ${icon('copy', 16)}<span class="post-share-text">${t('action.copyLink')}</span>
          </button>
          <button type="button" class="post-share-btn" data-share="wechat" data-url="${escapeHtml(shareUrl)}" title="${t('label.share')} · WeChat" aria-label="微信">
            ${icon('wechat', 16)}<span class="post-share-text">微信</span>
          </button>
          <a class="post-share-btn" href="https://service.weibo.com/share/share.php?url=${encUrl}&title=${encTitle}" target="_blank" rel="noopener noreferrer" data-no-confirm title="微博" aria-label="微博">
            ${icon('weibo', 16)}<span class="post-share-text">微博</span>
          </a>
          <a class="post-share-btn" href="https://connect.qq.com/widget/shareqq/index.html?url=${encUrl}&title=${encTitle}&desc=${encDesc}" target="_blank" rel="noopener noreferrer" data-no-confirm title="QQ" aria-label="QQ">
            ${icon('qq', 16)}<span class="post-share-text">QQ</span>
          </a>
          <a class="post-share-btn" href="https://twitter.com/intent/tweet?url=${encUrl}&text=${encTitle}" target="_blank" rel="noopener noreferrer" data-no-confirm title="X" aria-label="X">
            ${icon('x', 16)}<span class="post-share-text">X</span>
          </a>
        </div>
        <span class="post-share-toast" role="status" aria-live="polite"></span>
      </section>

      ${relatedHtml}
      ${navHtml}
    </article>
  `);

  bindShareEvents();
}

/** 分享按钮交互：复制链接 / 微信提示 + 复制反馈 */
function bindShareEvents() {
  const bar = document.querySelector('.post-share');
  if (!bar) return;
  const toast = bar.querySelector('.post-share-toast');
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(bar._toastTimer);
    bar._toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const legacyCopy = (text) => new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); }
    catch (err) { reject(err); }
    finally { document.body.removeChild(ta); }
  });
  const copyText = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    }
    return legacyCopy(text);
  };
  bar.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', async (event) => {
      event.preventDefault();
      const url = btn.getAttribute('data-url') || location.href;
      try {
        await copyText(url);
        showToast(btn.dataset.share === 'wechat' ? `${t('action.copied')} · WeChat` : t('action.copied'));
        btn.classList.add('copied');
        const original = btn.innerHTML;
        btn.innerHTML = `${icon('check', 16)}<span class="post-share-text">${t('action.copied')}</span>`;
        setTimeout(() => { btn.innerHTML = original; btn.classList.remove('copied'); }, 1800);
      } catch (_) {
        showToast(t('action.copyFail'));
      }
    });
  });
}
