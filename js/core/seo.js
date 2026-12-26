/**
 * SEO 管理
 * 按页面动态更新 title / description / keywords / Open Graph / Twitter Card / canonical，
 * 并注入 WebSite、BlogPosting、BreadcrumbList 结构化数据（JSON-LD）。
 */

import { store } from './store.js';

let siteConfig = null;

function site() {
  if (!siteConfig) siteConfig = store.site || {};
  return siteConfig;
}

function baseUrl() {
  return String(site().url || '').replace(/\/$/, '');
}

function absolute(path) {
  const p = String(path || '').replace(/^\.\//, '/');
  if (/^https?:\/\//i.test(p)) return p;
  if (!baseUrl()) return p;
  return baseUrl() + (p.startsWith('/') ? '' : '/') + p;
}

/** 将旧路由路径转换为独立 HTML 页面 URL（多页面架构） */
function pageUrl(path) {
  const raw = String(path || '/');
  const [rawPath, rawQuery] = raw.split('?');
  let clean = rawPath.replace(/^\//, '').replace(/\/$/, '');
  let query = rawQuery || '';
  let file = 'index.html';
  if (clean) {
    const m = clean.match(/^(post|category|group|tag|site)\/(.+)$/);
    if (m) {
      const params = new URLSearchParams(query);
      if (m[1] === 'site') {
        const seg = m[2].split('/');
        params.set('source', seg[0] || 'links');
        params.set('id', seg[1] || '0');
      } else {
        const key = { post: 'id', category: 'name', group: 'name', tag: 'name' }[m[1]];
        params.set(key, decodeURIComponent(m[2]));
      }
      file = m[1] + '.html';
      query = params.toString();
    } else {
      file = clean + '.html';
    }
  }
  return absolute('/' + file) + (query ? '?' + query : '');
}

/** 设置或更新 meta 标签 */
function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', String(content));
}

/** 设置 canonical */
function setCanonical(url) {
  if (!url) return;
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = url;
}

/** 注入/更新 JSON-LD */
function setJsonLd(id, data) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data, null, 2);
}

/** 移除 JSON-LD（非当前页面适用时） */
function removeJsonLd(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

/** 全站基础结构化数据，初始化时调用一次 */
export function initSEO() {
  const s = site();
  setJsonLd('ld-website', {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: s.title || '',
    alternateName: s.brand || '',
    url: absolute('/'),
    description: s.description || '',
    inLanguage: 'zh-CN',
    publisher: {
      '@type': 'Person',
      name: s.author || s.name || ''
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${absolute('/')}search.html?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  });
}

/**
 * 通用页面 SEO 更新
 * @param {Object} o
 * @param {string} o.title 页面标题（不含站点名）
 * @param {string} o.description 页面描述
 * @param {string[]} o.keywords 关键词
 * @param {string} o.path 路由路径，如 /post/class1-2
 * @param {string} o.image 分享图片地址
 * @param {string} o.type og:type
 */
export function updateSEO({ title, description, keywords, path = '/', image, type = 'website' }) {
  const s = site();
  const fullTitle = title ? `${title} | ${s.title || 'Kzure Lab'}` : (s.title || 'Kzure Lab');
  const desc = description || s.description || '';
  const kw = [...new Set([...(keywords || []), ...(s.keywords || [])])].join(', ');
  const url = pageUrl(path);
  const img = absolute(image || s.ogImage || s.cover || '');

  document.title = fullTitle;
  setMeta('name', 'description', desc);
  setMeta('name', 'keywords', kw);
  setMeta('name', 'robots', 'index, follow, max-image-preview:large');
  setMeta('property', 'og:site_name', s.title || '');
  setMeta('property', 'og:type', type);
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:locale', 'zh_CN');
  if (img) setMeta('property', 'og:image', img);

  setMeta('name', 'twitter:card', img ? 'summary_large_image' : 'summary');
  setMeta('name', 'twitter:title', fullTitle);
  setMeta('name', 'twitter:description', desc);
  if (img) setMeta('name', 'twitter:image', img);

  setCanonical(url);
  removeJsonLd('ld-article');
  removeJsonLd('ld-breadcrumb');
}

/** 首页 SEO */
export function seoHome() {
  const s = site();
  updateSEO({
    title: s.seoTitle || '',
    description: s.description || '',
    keywords: s.keywords || [],
    path: '/'
  });
  setJsonLd('ld-breadcrumb', breadcrumbLd([{ name: '首页', path: '/' }]));
}

/** 文章页 SEO */
export function seoPost(post, wordCount = 0) {
  const s = site();
  const keywords = [...(post.keywords || []), ...(post.tags || []), ...(post.categories || [])];
  updateSEO({
    title: post.title,
    description: post.summary || s.description || '',
    keywords,
    path: `/post/${post.id}`,
    image: post.cover || s.ogImage || '',
    type: 'article'
  });

  setJsonLd('ld-article', {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary || '',
    image: absolute(post.cover || s.ogImage || ''),
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: {
      '@type': 'Person',
      name: s.author || s.name || ''
    },
    publisher: {
      '@type': 'Person',
      name: s.author || s.name || ''
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl(`/post/${post.id}`)
    },
    keywords: keywords.join(', '),
    articleSection: (post.categories || []).join(', '),
    inLanguage: 'zh-CN',
    wordCount: wordCount || undefined
  });

  setJsonLd('ld-breadcrumb', breadcrumbLd([
    { name: '首页', path: '/' },
    { name: '归档', path: '/archive' },
    { name: post.title, path: `/post/${post.id}` }
  ]));
}

/** 列表/分类等通用页 SEO */
export function seoPage(title, description, path, keywords = []) {
  updateSEO({ title, description, keywords, path });
  setJsonLd('ld-breadcrumb', breadcrumbLd([
    { name: '首页', path: '/' },
    { name: title, path }
  ]));
}

/** 面包屑结构化数据 */
function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: pageUrl(item.path)
      };
    })
  };
}
