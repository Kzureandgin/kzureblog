/**
 * 应用入口
 * 负责：初始化数据仓库 -> 渲染布局 -> 注册路由 -> 绑定全局交互
 */

import { store } from './core/store.js';
import { router } from './core/router.js';
import { icon } from './core/icons.js';
import { initTheme, setTheme, cycleTheme, currentPref, current as currentTheme, THEME_OPTIONS } from './core/theme.js';
import { initDevice, exposeDevAPI } from './core/device.js';
import { initSEO, seoHome, seoPost, seoPage } from './core/seo.js';
import { initI18n, toggleLang, setLang, lang, pick } from './core/i18n.js';
import { renderShell, rerenderCurrent } from './ui/layout.js';
import { renderDocks, highlightDockNav, syncDockAnnotate } from './ui/dock.js';
import {
  syncAnnotator, notifyDockRebuilt, toggleAnnotator,
  isAnnotatorVisible, hasAnnotator
} from './ui/annotate.js';
import { initCookieConsent } from './ui/cookie-consent.js';
import { renderHome } from './views/home.js';
import { renderPost } from './views/post.js';
import { renderArchive } from './views/archive.js';
import { renderCategories } from './views/categories.js';
import { renderCategory } from './views/category.js';
import { renderGroup } from './views/group.js';
import { renderTags } from './views/tags.js';
import { renderTag } from './views/tag.js';
import { renderLinks } from './views/links.js';
import { renderAbout } from './views/about.js';
import { renderGuestbook } from './views/guestbook.js';
import { renderBookmarks } from './views/bookmarks.js';
import { renderSiteDetail } from './views/site-detail.js';
import { renderSearch } from './views/search.js';
import { renderRedirect } from './views/redirect.js';
import { renderNotFound } from './views/notfound.js';
import { initContextMenu, glassConfirm } from './ui/glass-ui.js';

/** 绑定全局交互事件 */
function bindEvents() {
  document.addEventListener('click', (event) => {
    // 站外链接统一进入确认页（新标签/带修饰键点击保持原生行为）
    const link = event.target.closest('a[href]');
    if (link && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
      && !link.hasAttribute('data-no-confirm')) {
      const href = link.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href)) {
        event.preventDefault();
        const from = window.location.hash || '#/';
        const query = new URLSearchParams({ url: href, from });
        router.navigate(`/go?${query.toString()}`);
        return;
      }
    }

    // 悬浮功能坞：语言 / 搜索 / 主题 / 返回顶部
    const langBtn = event.target.closest('#dock-lang, #lang-toggle');
    if (langBtn) {
      toggleLang();
      renderDocks();
      rerenderCurrent();
      return;
    }
    if (event.target.closest('#dock-search')) {
      router.navigate('/search');
      return;
    }
    if (event.target.closest('#dock-annotate')) {
      toggleAnnotator();
      syncDockAnnotate(hasAnnotator(), isAnnotatorVisible());
      return;
    }
    if (event.target.closest('#dock-top')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (event.target.closest('#dock-theme')) {
      cycleTheme();
      return;
    }

    // 代码复制
    const copyBtn = event.target.closest('.code-copy');
    if (copyBtn) {
      const text = copyBtn.getAttribute('data-copy') || '';
      copyToClipboard(text)
        .then(() => {
          const original = copyBtn.innerHTML;
          copyBtn.innerHTML = icon('check', 14) + '已复制';
          copyBtn.classList.add('copied');
          setTimeout(() => {
            copyBtn.innerHTML = original;
            copyBtn.classList.remove('copied');
          }, 1600);
        })
        .catch(() => {
          copyBtn.textContent = '复制失败';
        });
      return;
    }

  });

  // 键盘快捷键：Ctrl/⌘ + K 打开搜索
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      router.navigate('/search');
    }
  });
}

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      resolve();
    } catch (err) {
      reject(err);
    } finally {
      document.body.removeChild(ta);
    }
  });
}

/** 根据路由应用 SEO 元信息 */
function applySeo(path) {
  const site = store.site || {};
  const clean = path.split('?')[0];

  if (clean === '/' || /^\/page\/\d+$/.test(clean)) {
    seoHome();
    return;
  }

  const postMatch = clean.match(/^\/post\/([^/]+)$/);
  if (postMatch) {
    const post = store.getPost(decodeURIComponent(postMatch[1]));
    if (post) {
      seoPost(post);
      return;
    }
  }

  const routes = {
    '/archive': ['归档', '按时间与月份整理的全部文章'],
    '/categories': ['分类', '按主题浏览全部文章分类'],
    '/tags': ['标签', '通过标签快速找到相关文章'],
    '/links': ['友情链接', '友情链接与相关站点'],
    '/about': ['关于', `关于 ${site.name || '本站'} 与这个博客的故事`],
    '/guestbook': ['留言板', '留下你的想法，一起交流'],
    '/bookmarks': ['网站收藏', '日常喜欢用的网站与工具'],
    '/search': ['搜索', '在全部文章中搜索关键词'],
    '/go': ['外部链接', '即将跳转到外部网站']
  };

  if (routes[clean]) {
    const [title, desc] = routes[clean];
    seoPage(title, desc, clean);
    return;
  }

  const categoryMatch = clean.match(/^\/category\/([^/]+)$/);
  if (categoryMatch) {
    const name = decodeURIComponent(categoryMatch[1]);
    seoPage(`分类：${name}`, `「${name}」分类下的全部文章`, clean, [name]);
    return;
  }

  const groupMatch = clean.match(/^\/group\/([^/]+)$/);
  if (groupMatch) {
    const name = decodeURIComponent(groupMatch[1]);
    const group = store.groups.find((g) => g.name === name);
    seoPage(`组合：${name}`, group?.description || `「${name}」组合下的全部文章`, clean, [name]);
    return;
  }

  const siteMatch = clean.match(/^\/site\/(links|bookmarks)\/(\d+)$/);
  if (siteMatch) {
    const source = siteMatch[1];
    const idx = parseInt(siteMatch[2], 10);
    const list = source === 'links' ? (store.links?.links || []) : (store.bookmarks?.bookmarks || []);
    const site = list[idx];
    if (site) {
      seoPage(pick(site, 'name', 'nameEn'), pick(site, 'intro', 'introEn') || pick(site, 'desc', 'descEn'), clean, [site.url]);
      return;
    }
  }

  const tagMatch = clean.match(/^\/tag\/([^/]+)$/);
  if (tagMatch) {
    const name = decodeURIComponent(tagMatch[1]);
    seoPage(`标签：${name}`, `带有「${name}」标签的全部文章`, clean, [name]);
    return;
  }

  seoPage('页面未找到', '访问的页面不存在', clean);
}

async function boot() {
  try {
    initTheme();
    initI18n();
    initDevice();
    exposeDevAPI({
      confirm: glassConfirm,
      lang: {
        get: lang,
        set: setLang,
        toggle: toggleLang
      },
      theme: {
        list: () => THEME_OPTIONS.map((t) => t.value),
        get: currentPref,
        resolved: currentTheme,
        set: setTheme,
        cycle: cycleTheme
      }
    });
    await store.init();

    // 维护模式开关：结束时间前跳转到维护页，到期自动恢复访问
    if (store.site && store.site.maintenanceMode === true) {
      const end = store.site.maintenanceEnd ? Date.parse(store.site.maintenanceEnd) : NaN;
      if (!Number.isFinite(end) || Date.now() < end) {
        window.location.replace('test/index.html');
        return;
      }
    }

    initSEO();
    renderShell();
    renderDocks();

    // 注册路由
    router
      .on('/', renderHome)
      .on('/page/:page', renderHome)
      .on('/post/:id', renderPost)
      .on('/archive', renderArchive)
      .on('/categories', renderCategories)
      .on('/category/:name', renderCategory)
      .on('/group/:name', renderGroup)
      .on('/tags', renderTags)
      .on('/tag/:name', renderTag)
      .on('/links', renderLinks)
      .on('/about', renderAbout)
      .on('/guestbook', renderGuestbook)
      .on('/bookmarks', renderBookmarks)
      .on('/site/:source/:id', renderSiteDetail)
      .on('/search', renderSearch)
      .on('/go', renderRedirect)
      .fallback(renderNotFound);

    router.beforeRender = () => {
      // 渲染前可在此处理加载态
    };
    router.afterRender = (path) => {
      highlightDockNav(path);
      notifyDockRebuilt();
      applySeo(path);
      syncAnnotator(path);
      syncDockAnnotate(hasAnnotator(), isAnnotatorVisible());
    };

    bindEvents();
    initContextMenu();
    initCookieConsent();
    router.start();
  } catch (err) {
    console.error('应用启动失败：', err);
    document.getElementById('app').innerHTML = `
      <div class="not-found">
        <h1>启动失败</h1>
        <p>${String(err.message || err)}</p>
        <p>请确认通过本地 HTTP 服务访问（例如 python3 -m http.server），而非直接打开文件。</p>
      </div>`;
  }
}

boot();
