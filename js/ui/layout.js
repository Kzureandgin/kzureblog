/**
 * 站点布局：顶部导航、主体容器、页脚
 */

import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { store } from '../core/store.js';
import { t, pick, lang } from '../core/i18n.js';
import { router } from '../core/router.js';

export function renderShell() {
  document.getElementById('app').innerHTML = `
    <main class="site-main" id="main"></main>
    <footer class="site-footer" id="site-footer"></footer>
  `;
  renderFooter();
}

/** 兼容旧调用：顶栏已取消，不再渲染 */
export function renderHeader() {
  /* no-op */
}

export function renderFooter() {
  const site = store.site;

  const safeIcon = (name, size) => {
    try {
      return icon(name, size);
    } catch (e) {
      return '';
    }
  };

  const pages = (Array.isArray(site?.nav) ? site.nav : []).map((item) => {
    const href = item.route === '/' ? 'index.html' : item.route.replace(/^\//, '') + '.html';
    return `<a class="nav-link footer-nav-link" href="${href}" data-route="${item.route}">
      ${safeIcon(item.icon, 16)}<span>${escapeHtml(item.i18n ? t(item.i18n) : pick(item, 'label', 'labelEn'))}</span>
    </a>`;
  }).join('');

  // 友联数据做数组兜底，避免字段存在但不是数组时 .map 报错导致整个站点白屏
  const friendData =
    store.links ||
    store.friends ||
    store.friendLinks ||
    site?.links ||
    site?.friends ||
    site?.friendLinks;

  const websites = (Array.isArray(friendData) ? friendData : []).map((item) => {
    const url = item.url || item.href || '';
    const label = pick(item, 'label', 'labelEn') || pick(item, 'name', 'nameEn') || item.title || '';
    const external = String(url).startsWith('http');
    return `
      <a class="footer-social-link" href="${escapeHtml(url)}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"${external ? ' target="_blank" rel="noopener"' : ''}>
        ${item.icon ? safeIcon(item.icon, 16) : ''}<span>${escapeHtml(label)}</span>
      </a>`;
  }).join('');

  document.getElementById('site-footer').innerHTML = `
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <span class="brand-mark">${escapeHtml(site?.brand || 'Kzure Lab')}</span>
          <p>${escapeHtml(pick(site, 'subtitle', 'subtitleEn'))}</p>
        </div>
        <nav class="footer-nav" aria-label="${t('label.categoriesWidget')}">${pages}</nav>
        <div class="footer-social">${websites}</div>
      </div>
      <div class="footer-bottom">
        <p>© 2026 Kzure Lab ${t('footer.rights')} · <a class="footer-license" href="LICENSE" rel="license">${t('footer.license')}</a>
          · <a class="footer-license" href="site-info.html">${lang() === 'en' ? 'Site Info' : '站点说明'}</a>
          · <a class="footer-license" href="site-info.html#cookie">${lang() === 'en' ? 'Cookies' : 'Cookie 说明'}</a>
          · <a class="footer-license" href="site-info.html#privacy">${lang() === 'en' ? 'Privacy' : '隐私政策'}</a></p>
        <p class="footer-note">${escapeHtml(pick(site, 'footerNote', 'footerNoteEn'))}</p>
      </div>
    </div>`;
}

export function updateThemeButton() {
  // 主题按钮已移至悬浮任务栏，此处保留兼容
}

/** 高亮当前导航项 */
export function highlightNav(path) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const route = link.getAttribute('data-route');
    const active =
      (route === '/' && path === '/') ||
      (route !== '/' && (path === route || path.startsWith(route + '/')));
    link.classList.toggle('active', active);
  });
}

/** 设置主区域内容 */
export function setMain(html) {
  const main = document.getElementById('main');
  main.innerHTML = html;
  // WinUI3 风格页面切换：重放淡入 + 轻微上滑动效
  main.classList.remove('page-enter');
  void main.offsetWidth;
  main.classList.add('page-enter');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/** 重新渲染当前页面（语言切换时调用） */
export function rerenderCurrent() {
  renderFooter();
  router.resolve();
}
