#!/usr/bin/env node
/**
 * 预渲染原站视图为静态 HTML 片段（供 scripts/build-pages.py 组装独立页面）。
 * 直接调用 js/views/* 的原版渲染函数，保证静态 HTML 与运行时 UI 100% 一致。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ---------- 最小 DOM 桩：仅用于捕获 setMain() 输出 ---------- */
function makeEl(tag = 'div') {
  const el = {
    tagName: tag.toUpperCase(),
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    className: '',
    dataset: {},
    style: { setProperty() {}, getPropertyValue() { return ''; } },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    attributes: {},
    clientWidth: 800,
    clientHeight: 600,
    scrollWidth: 800,
    scrollHeight: 600,
    scrollLeft: 0,
    scrollTop: 0,
    parentElement: null,
    children: [],
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] ?? null; },
    removeAttribute(k) { delete this.attributes[k]; },
    appendChild(child) { this.children.push(child); if (child) child.parentElement = this; return child; },
    removeChild(child) { this.children = this.children.filter((c) => c !== child); },
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; },
    querySelector() { return makeEl(); },
    querySelectorAll() { return []; },
    closest() { return null; },
    focus() {},
    click() {},
    setPointerCapture() {},
    getBoundingClientRect() { return { top: 0, left: 0, width: 800, height: 600 }; }
  };
  return el;
}

const elements = new Map();
function getEl(id) {
  if (!elements.has(id)) elements.set(id, makeEl());
  return elements.get(id);
}

const root = makeEl('html');
root.setAttribute('lang', 'zh-CN');
root.setAttribute('data-theme', 'light');

globalThis.document = {
  documentElement: root,
  head: makeEl('head'),
  body: makeEl('body'),
  cookie: '',
  hidden: false,
  readyState: 'complete',
  title: '',
  getElementById: (id) => getEl(id),
  querySelector: () => {
    const el = makeEl();
    el.parentElement = makeEl();
    return el;
  },
  querySelectorAll: () => [],
  createElement: (tag) => makeEl(tag),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return true; }
};

const locationObj = {
  href: '',
  hash: '',
  search: '',
  pathname: '/index.html',
  origin: 'https://azurelab-azure.github.io'
};
globalThis.location = locationObj;
globalThis.window = {
  location: locationObj,
  innerWidth: 1440,
  innerHeight: 900,
  devicePixelRatio: 1,
  addEventListener() {},
  removeEventListener() {},
  scrollTo() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} })
};
try {
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0', clipboard: null }, configurable: true });
} catch (_) { /* Node 内置 navigator，保持默认 */ }
globalThis.localStorage = {
  _data: {},
  getItem(k) { return this._data[k] ?? null; },
  setItem(k, v) { this._data[k] = String(v); },
  removeItem(k) { delete this._data[k]; }
};
globalThis.CustomEvent = class CustomEvent {
  constructor(type, detail) { this.type = type; this.detail = detail; }
};
globalThis.fetch = async (url) => {
  const clean = String(url).split('?')[0].replace(/^\.\//, '');
  const file = path.join(ROOT, clean);
  if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
  const text = fs.readFileSync(file, 'utf8');
  return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
};

/* ---------- 加载数据与原版视图 ---------- */
const { store } = await import('../js/core/store.js');
const { initI18n } = await import('../js/core/i18n.js');
const { initTheme } = await import('../js/core/theme.js');
const { initDevice } = await import('../js/core/device.js');
const { renderFooter } = await import('../js/ui/layout.js');

const views = {
  home: (await import('../js/views/home.js')).renderHome,
  archive: (await import('../js/views/archive.js')).renderArchive,
  categories: (await import('../js/views/categories.js')).renderCategories,
  category: (await import('../js/views/category.js')).renderCategory,
  group: (await import('../js/views/group.js')).renderGroup,
  tags: (await import('../js/views/tags.js')).renderTags,
  tag: (await import('../js/views/tag.js')).renderTag,
  links: (await import('../js/views/links.js')).renderLinks,
  about: (await import('../js/views/about.js')).renderAbout,
  guestbook: (await import('../js/views/guestbook.js')).renderGuestbook,
  bookmarks: (await import('../js/views/bookmarks.js')).renderBookmarks,
  site: (await import('../js/views/site-detail.js')).renderSiteDetail,
  search: (await import('../js/views/search.js')).renderSearch,
  post: (await import('../js/views/post.js')).renderPost,
  go: (await import('../js/views/redirect.js')).renderRedirect,
  notfound: (await import('../js/views/notfound.js')).renderNotFound
};

initI18n();
initTheme();
initDevice();
await store.init();

const params = new URLSearchParams();
const firstPost = store.posts[0];
const firstCat = store.categories[0];
const firstGroup = store.groups[0];
const firstTag = store.tagStats()[0];
const firstLink = store.links?.links?.[0] || store.bookmarks?.bookmarks?.[0];

const cases = [
  ['home', () => views.home({}, '/')],
  ['archive', () => views.archive()],
  ['categories', () => views.categories()],
  ['category', () => views.category({ name: firstCat?.name || '' })],
  ['group', () => views.group({ name: firstGroup?.name || '' })],
  ['tags', () => views.tags()],
  ['tag', () => views.tag({ name: firstTag?.name || '' })],
  ['links', () => views.links()],
  ['about', () => views.about()],
  ['guestbook', () => views.guestbook()],
  ['bookmarks', () => views.bookmarks()],
  ['site', () => views.site({ source: 'links', id: '0' })],
  ['search', () => views.search()],
  ['post', () => views.post({ id: firstPost?.id || '' })],
  ['go', () => { locationObj.search = '?url=https%3A%2F%2Fexample.com'; views.go(); locationObj.search = ''; }],
  ['404', () => views.notfound()]
];

const out = { footer: '', pages: {} };
renderFooter();
out.footer = getEl('site-footer').innerHTML;

for (const [name, fn] of cases) {
  getEl('main').innerHTML = '';
  try {
    await fn();
    out.pages[name] = getEl('main').innerHTML;
  } catch (err) {
    out.pages[name] = '';
    console.error(`[render-views] ${name} 失败:`, err);
  }
}

process.stdout.write(JSON.stringify(out));
process.exit(0);
