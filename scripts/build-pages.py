#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成多页面静态站点：每个界面独立的 HTML + CSS + JS。
- 正文 DOM 由 scripts/render-views.mjs 直接调用原站 js/views/* 预渲染，
  保证静态 HTML 与运行时 UI 100% 一致（UI 不变、只换内核、拆文件）。
- 控件内核采用 WhaleislandUI（悬浮任务栏 / 右键菜单 / Cookie / 弹窗 / 主题 / 语言 / 搜索）。
- 样式沿用原站 css/base.css、layout.css、components.css、responsive.css、glass.css
  与按界面拆分的 css/pages/<name>.css，不引入覆盖原 UI 的新样式表。
"""

import json
import os
import html as H
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = 'https://cat.codegin.top/'
OG_IMAGE = 'assets/media/og-cover.webp'


def load(name):
    with open(os.path.join(ROOT, 'data', name + '.json'), encoding='utf-8') as f:
        return json.load(f)


def e(s):
    return H.escape(str(s if s is not None else ''), quote=True)


SITE = load('site')
POSTS = sorted(load('posts')['posts'], key=lambda p: p.get('date', ''), reverse=True)
SITE_NAME = SITE.get('name', 'Kzureblog')
SITE_DESC = SITE.get('description', '')
SITE_KEYWORDS = SITE.get('keywords', [])

# WhaleislandUI 27.1.0 最小注入（与首页 index.html 保持一致）：固定版本 + SRI 校验 + overlay 模块配置与事件桥接。
WHALE_CDN_CSS = '''  <!-- 功能：旧网站最小注入，固定 27.1.0 版本并通过 SRI 校验；只启用 overlay 模块。 -->
  <link rel="stylesheet"
    href="https://cdn.jsdelivr.net/npm/whaleisland-ui@27.1.0/dist/whaleisland-ui.full.css"
    integrity="sha384-2Pz30K6dJZda1I3dvN32o9lCkrWtufMW+wVBgFAFWqG0KPrNwa6U7Cc6eMyrPth/"
    crossorigin="anonymous">'''

WHALE_STYLE = '''  <style>
    /* 功能：隔离 27.1.0 右键菜单与本页旧玻璃态样式，避免 .ctx-menu / .glass-surface 覆盖定位与显示。 */
    [data-whale-context-menu].ctx-menu.glass-surface { position: fixed; display: none; }
    [data-whale-context-menu].ctx-menu.glass-surface[data-whale-open] { display: flex; }
    /* 功能：加宽搜索模态框并限制高度，使筛选表单与结果列表完整可用。 */
    [data-whale-modal] { width: min(560px, 92vw); max-height: 86vh; display: flex; flex-direction: column; }
    [data-whale-modal-body] { overflow-y: auto; }
  </style>'''

WHALE_SHELL = r'''  <script type="application/json" data-whale-config>
  {
    "modules": {
      "contextMenu": {
        "isEnabled": true,
        "appendBuiltinItems": true,
        "componentMenus": {
          "[data-whale-taskbar]": [
            { "type": "label", "label": "任务栏吸附" },
            { "label": "吸附到顶部", "icon": "arrowUp", "action": "dockSnap", "value": "top" },
            { "label": "吸附到右侧", "icon": "arrowRight", "action": "dockSnap", "value": "right" },
            { "label": "吸附到底部", "icon": "arrowDown", "action": "dockSnap", "value": "bottom" },
            { "label": "吸附到左侧", "icon": "arrowLeft", "action": "dockSnap", "value": "left" },
            { "type": "separator" },
            { "label": "合并任务栏", "icon": "layers", "action": "dockCombine" },
            { "label": "拆分任务栏", "icon": "swap", "action": "dockSplit" }
          ]
        },
        "menuItems": [
          { "type": "label", "label": "快捷入口" },
          { "label": "回到首页", "icon": "home", "action": "link", "value": "index.html" },
          { "label": "搜索文章", "icon": "search", "action": "emit", "eventName": "fans:search" },
          { "type": "separator" },
          { "label": "复制链接", "icon": "copy", "action": "copyLink", "when": ["link"] },
          { "label": "打开链接", "icon": "external", "action": "openLink", "when": ["link"] },
          { "label": "复制图片地址", "icon": "copy", "action": "copyImage", "when": ["image"] },
          { "label": "打开图片", "icon": "external", "action": "openImage", "when": ["image"] },
          { "label": "复制", "icon": "copy", "action": "copy", "when": ["selection", "editable"] },
          { "label": "剪切", "icon": "copy", "action": "cut", "when": ["editable"] },
          { "label": "粘贴", "icon": "copy", "action": "paste", "when": ["editable"] },
          { "label": "全选", "icon": "check", "action": "selectAll", "when": ["editable"] },
          { "label": "搜索所选文字", "icon": "search", "action": "search", "when": ["selection"] },
          { "type": "separator" },
          { "label": "任务栏贴顶", "icon": "arrowUp", "action": "dockSnap", "value": "top" },
          { "label": "任务栏贴左", "icon": "arrowLeft", "action": "dockSnap", "value": "left" },
          { "label": "任务栏贴底", "icon": "arrowDown", "action": "dockSnap", "value": "bottom" },
          { "label": "任务栏贴右", "icon": "arrowRight", "action": "dockSnap", "value": "right" },
          { "type": "separator" },
          { "label": "切换语言", "icon": "translate", "action": "lang" },
          { "label": "复制页面地址", "icon": "link", "action": "copyUrl" },
          { "label": "查看页面源码", "icon": "code", "action": "viewSource" }
        ]
      },
      "theme": { "isEnabled": true, "preferredTheme": "white" },
      "liquidGlass": { "isEnabled": true },
      "modal": {
        "isEnabled": true,
        "title": "搜索文章",
        "icon": "search",
        "bodyText": "",
        "closeOnBackdrop": true
      },
      "taskbar": {
        "isEnabled": true,
        "style": "winui3",
        "edge": "top",
        "offset": 0.5,
        "shape": "pill",
        "height": 44,
        "margin": 12,
        "navIndicator": true,
        "isDraggable": true,
        "storageKey": "kzureblog-dock",
        "taskbarItems": [
          { "id": "home", "label": "文章", "icon": "fileText", "href": "index.html" },
          { "id": "wallpapers", "label": "壁纸", "icon": "image", "href": "post.html?id=wallpapers" },
          { "id": "archive", "label": "归档", "icon": "archive", "href": "archive.html" },
          { "id": "tags", "label": "标签", "icon": "tag", "href": "tags.html" },
          { "id": "categories", "label": "分类", "icon": "grid", "href": "categories.html" },
          { "id": "about", "label": "关于", "icon": "user", "href": "about.html" },
          { "id": "links", "label": "友情链接", "icon": "link", "href": "links.html" },
          { "id": "guestbook", "label": "留言板", "icon": "pen", "href": "guestbook.html" },
          { "id": "bookmarks", "label": "网站收藏", "icon": "bookmark", "href": "bookmarks.html" }
        ],
        "tools": ["search", "music", "annotate", "lang", "theme", "top"]
      }
    }
  }
  </script>
  <script
    src="https://cdn.jsdelivr.net/npm/whaleisland-ui@27.1.0/dist/whaleisland-ui.full.js"
    integrity="sha384-K1IICtsq8J6CdtGXyvGBAlbxiQnlJECOFovciMGvwIJpcN8NnGq0+9W5pG1xqJfY"
    crossorigin="anonymous"></script>
  <script>
    /* 功能：把 27.1.0 内部事件总线转发为站点 DOM 事件，使任务栏工具与右键动作生效。 */
    (function () {
      const bus = window.whaleislandUI && window.whaleislandUI.eventBus;
      if (!bus) return;
      const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
      bus.on('fans:search', () => bus.emit('modalOpenRequested'));
      bus.on('fans:lang', () => emit('fans:lang'));
      bus.on('fans:annotate', () => emit('fans:annotate'));
      bus.on('fans:music', (payload) => emit('fans:music', payload || {}));
      bus.on('scrollTopRequested', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      /* 功能：拦截首页搜索按钮与 Ctrl+K，改为打开框架搜索模态框。 */
      document.addEventListener('click', (event) => {
        if (event.target.closest && event.target.closest('#home-search-open')) {
          event.preventDefault();
          event.stopPropagation();
          bus.emit('modalOpenRequested');
        }
      }, true);
      document.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          event.stopImmediatePropagation();
          bus.emit('modalOpenRequested');
        }
      }, true);
      /* 功能：在框架模态框体内注入全文搜索表单，复用站点搜索与数据仓库。 */
      let searchReady = null;
      const buildSearch = async () => {
        const body = document.querySelector('[data-whale-modal-body]');
        if (!body || searchReady) return searchReady;
        searchReady = (async () => {
          const [{ store }, { search, highlight }, { t, pick }, { escapeHtml, debounce, formatDate }] = await Promise.all([
            import('./js/core/store.js'),
            import('./js/core/search.js'),
            import('./js/core/i18n.js'),
            import('./js/core/utils.js')
          ]);
          if (!store.ready) await store.init();
          const isoDate = (v) => (v ? String(v).split('-').map((x) => x.padStart(2, '0')).join('-') : '');
          const catOptions = ['<option value="">' + t('search.all') + '</option>']
            .concat(store.categoryStats().map((c) => '<option value="' + escapeHtml(c.name) + '">' + escapeHtml(pick(c, 'name', 'nameEn')) + '</option>')).join('');
          const tagOptions = ['<option value="">' + t('search.all') + '</option>']
            .concat(store.tagStats().map((tg) => '<option value="' + escapeHtml(tg.name) + '">' + escapeHtml(pick(tg, 'name', 'nameEn')) + '</option>')).join('');
          body.innerHTML =
            '<div class="wl-search-box"><span class="wl-search-icon">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
            '</span><input type="search" id="kz-whale-search-input" placeholder="' + escapeHtml(t('page.search.placeholder')) + '" autocomplete="off" aria-label="' + escapeHtml(t('nav.search')) + '"></div>' +
            '<details class="wl-search-advanced"><summary>' + escapeHtml(t('search.advanced')) + '</summary>' +
            '<div class="wl-search-filters"><label>' + escapeHtml(t('search.category')) + '<select id="kz-whale-f-cat">' + catOptions + '</select></label>' +
            '<label>' + escapeHtml(t('search.tag')) + '<select id="kz-whale-f-tag">' + tagOptions + '</select></label>' +
            '<label>' + escapeHtml(t('search.from')) + '<input type="date" id="kz-whale-f-from"></label>' +
            '<label>' + escapeHtml(t('search.to')) + '<input type="date" id="kz-whale-f-to"></label></div></details>' +
            '<div class="wl-search-meta" id="kz-whale-search-meta"></div>' +
            '<div class="wl-search-results" id="kz-whale-search-results"></div>';
          const input = body.querySelector('#kz-whale-search-input');
          const meta = body.querySelector('#kz-whale-search-meta');
          const results = body.querySelector('#kz-whale-search-results');
          const fCat = body.querySelector('#kz-whale-f-cat');
          const fTag = body.querySelector('#kz-whale-f-tag');
          const fFrom = body.querySelector('#kz-whale-f-from');
          const fTo = body.querySelector('#kz-whale-f-to');
          const run = async () => {
            const q = input.value.trim();
            const cat = fCat.value, tag = fTag.value, from = isoDate(fFrom.value), to = isoDate(fTo.value);
            if (!q && !cat && !tag && !from && !to) {
              meta.textContent = '';
              results.innerHTML = '<div class="wl-search-empty"><p>' + escapeHtml(t('page.search.hint')) + '</p></div>';
              return;
            }
            meta.textContent = t('label.searching');
            let list = q ? await search(q) : store.posts.map((post) => ({ post, snippet: post.summary || '' }));
            list = list.filter(({ post }) => {
              const date = isoDate(post.date);
              if (cat && !(post.categories || []).includes(cat)) return false;
              if (tag && !(post.tags || []).includes(tag)) return false;
              if (from && (!date || date < from)) return false;
              if (to && (!date || date > to)) return false;
              return true;
            });
            if (!list.length) {
              meta.textContent = '';
              results.innerHTML = '<div class="wl-search-empty"><p>' + escapeHtml(t('page.search.noResult', { q: escapeHtml(q) })) + '</p></div>';
              return;
            }
            meta.textContent = t('page.search.result', { n: list.length });
            results.innerHTML = list.map(({ post, snippet }) =>
              '<a class="wl-search-item" href="post.html?id=' + encodeURIComponent(post.id) + '">' +
              '<strong>' + highlight(post.title, q) + '</strong><span>' + highlight(snippet, q) + '</span>' +
              '<small>' + escapeHtml(formatDate(post.date)) + ' · ' + escapeHtml((post.categories || [])[0] || '') + '</small></a>'
            ).join('');
          };
          input.addEventListener('input', debounce(run, 200));
          [fCat, fTag, fFrom, fTo].forEach((el) => el.addEventListener('change', run));
          run();
          return { focus: () => setTimeout(() => input.focus(), 0) };
        })();
        return searchReady;
      };
      bus.on('modalOpened', () => { buildSearch().then((ui) => ui && ui.focus()); });
      const THEME_MAP = { white: 'white', black: 'black', color: 'color', blue: 'blue', sepia: 'color' };
      bus.on('themeChanged', (payload) => {
        const theme = THEME_MAP[payload && payload.theme] || 'white';
        emit('fans:theme', theme);
      });
      document.addEventListener('kz:ready', () => {
        const siteTheme = document.documentElement.getAttribute('data-theme');
        if (siteTheme && THEME_MAP[siteTheme]) bus.emit('themeChangeRequested', { theme: siteTheme });
      });
    })();
  </script>'''


def render_views():
    """调用原版视图函数预渲染各页面主体与页脚，保证 DOM 与运行时完全一致。"""
    script = os.path.join(ROOT, 'scripts', 'render-views.mjs')
    proc = subprocess.run(
        ['node', script], cwd=ROOT, capture_output=True, text=True, encoding='utf-8'
    )
    if proc.returncode != 0:
        raise RuntimeError('预渲染失败:\n' + proc.stderr)
    if proc.stderr.strip():
        print(proc.stderr.strip(), file=sys.stderr)
    return json.loads(proc.stdout)


def head(title_zh, title_en, desc, keywords, canonical_name, page_css, jsonld=None):
    kw = ', '.join(keywords) if isinstance(keywords, list) else str(keywords or '')
    canonical = SITE_URL + (canonical_name or '')
    ld = json.dumps(jsonld, ensure_ascii=False) if jsonld else json.dumps({
        '@context': 'https://schema.org', '@type': 'WebSite',
        'name': SITE_NAME, 'url': SITE_URL,
        'description': SITE_DESC, 'inLanguage': 'zh-CN',
        'publisher': {'@type': 'Person', 'name': SITE.get('author', 'Kzure')}
    }, ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="zh-CN" data-theme="light" data-fans-config="config.json">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="page-title-zh" content="{e(title_zh)}">
  <meta name="page-title-en" content="{e(title_en)}">
  <meta name="description" content="{e(desc)}">
  <meta name="keywords" content="{e(kw)}">
  <meta name="author" content="{e(SITE.get('author', 'Kzure'))}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#ffffff">
  <title>{e(title_zh)} — {e(SITE_NAME)}</title>
  <meta property="og:site_name" content="{e(SITE_NAME)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{e(title_zh)}">
  <meta property="og:description" content="{e(desc)}">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:image" content="{OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{OG_IMAGE}">
  <link rel="icon" href="assets/media/cover.svg" type="image/svg+xml">
  <link rel="canonical" href="{e(canonical)}">
  <link rel="stylesheet" href="assets/vendor/whaleisland-ui.css">
{WHALE_CDN_CSS}
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/dashboard.css">
  <link rel="stylesheet" href="css/pages/{page_css}.css">
  <link rel="stylesheet" href="css/responsive.css">
  <link rel="stylesheet" href="css/glass.css">
  <link rel="stylesheet" href="css/whaleisland-fold.css">
  <link rel="stylesheet" href="css/whaleisland-player.css">
{WHALE_STYLE}
  <script type="application/ld+json">
  {ld}
  </script>
</head>'''


def shell(name, title_zh, title_en, desc, keywords, canonical, page_css, main_html, footer_html, jsonld=None):
    return f'''{head(title_zh, title_en, desc, keywords, canonical, page_css, jsonld)}
<body>
  <div id="app">
    <main class="site-main" id="main">
{main_html}
    </main>
    <footer class="site-footer" id="site-footer">
{footer_html}
    </footer>
  </div>
  <noscript>本站静态内容可直接阅读；启用 JavaScript 可获得完整交互体验。</noscript>
{WHALE_SHELL}
  <script type="module" src="js/common.js"></script>
  <script type="module" src="js/pages/{name}.js"></script>
</body>
</html>
'''


def write(name, content):
    path = os.path.join(ROOT, name)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(content)
    print('generated', name)


# 每个界面：HTML 文件名 -> (页面标题中/英, 描述, 独立 CSS/JS 名, canonical)
PAGES = [
    ('index',      ('电气控制与前端开发', 'Electrical Control & Frontend'), SITE_DESC, 'home',      ''),
    ('archive',    ('归档', 'Archive'), '按时间与月份整理的全部文章', 'archive', 'archive.html'),
    ('categories', ('分类', 'Categories'), '按主题浏览全部文章分类', 'categories', 'categories.html'),
    ('tags',       ('标签', 'Tags'), '通过标签快速找到相关文章', 'tags', 'tags.html'),
    ('links',      ('友情链接', 'Links'), '友情链接与相关站点', 'links', 'links.html'),
    ('bookmarks',  ('网站收藏', 'Bookmarks'), '日常喜欢用的网站与工具', 'bookmarks', 'bookmarks.html'),
    ('about',      ('关于', 'About'), f'关于 {SITE_NAME} 与这个博客的故事', 'about', 'about.html'),
    ('site-info',  ('站点说明', 'Site Info'), '站点说明、Cookie 详细说明与隐私政策', 'site-info', 'site-info.html'),
    ('guestbook',  ('留言板', 'Guestbook'), '留下你的想法，一起交流', 'guestbook', 'guestbook.html'),
    ('post',       ('文章', 'Post'), '文章详情', 'post', 'post.html'),
    ('category',   ('分类', 'Category'), '分类下的全部文章', 'category', 'category.html'),
    ('tag',        ('标签', 'Tag'), '标签下的全部文章', 'tag', 'tag.html'),
    ('group',      ('组合', 'Group'), '组合下的全部文章', 'group', 'group.html'),
    ('go',         ('外部链接', 'External Link'), '即将跳转到外部网站', 'go', 'go.html'),
    ('404',        ('页面未找到', 'Not Found'), '访问的页面不存在', '404', '404.html'),
]


def build_sitemap():
    from datetime import date
    today = date.today().isoformat()
    entries = [
        ('index.html', today, 'weekly', '1.0'),
        ('archive.html', today, 'weekly', '0.6'),
        ('categories.html', today, 'weekly', '0.7'),
        ('tags.html', today, 'monthly', '0.5'),
        ('about.html', today, 'monthly', '0.4'),
        ('site-info.html', today, 'monthly', '0.3'),
        ('links.html', today, 'monthly', '0.3'),
        ('bookmarks.html', today, 'monthly', '0.3'),
        ('guestbook.html', today, 'monthly', '0.2'),
        ('LICENSE', today, 'yearly', '0.1'),
    ]
    seen = set()
    for post in POSTS:
        pid = post['id']
        if pid in seen:
            continue
        seen.add(pid)
        lastmod = str(post.get('updated') or post.get('date') or today)[:10]
        entries.append(('post.html?id=' + H.escape(pid, quote=True), lastmod, 'monthly', '0.8'))
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
    ]
    for path, lastmod, freq, prio in entries:
        lines += ['  <url>', f'    <loc>{e(SITE_URL + path)}</loc>',
                  f'    <lastmod>{lastmod}</lastmod>', f'    <changefreq>{freq}</changefreq>',
                  f'    <priority>{prio}</priority>']
        if path.startswith('post.html?id='):
            pid = H.unescape(path.split('id=', 1)[1])
            match = next((p for p in POSTS if p['id'] == pid), None)
            cover = (match or {}).get('cover')
            if cover:
                img = SITE_URL + cover.lstrip('./')
                lines += ['    <image:image>', f'      <image:loc>{e(img)}</image:loc>', '    </image:image>']
        lines.append('  </url>')
    lines.append('</urlset>')
    write('sitemap.xml', '\n'.join(lines) + '\n')


if __name__ == '__main__':
    data = render_views()
    footer = data['footer']
    pages = data['pages']
    for filename, (title, title_en), desc, css_name, canonical in PAGES:
        view_key = {'index': 'home', '404': '404', 'site-info': 'siteInfo'}.get(filename, filename)
        main_html = pages.get(view_key, '')
        if not main_html:
            raise RuntimeError(f'视图 {view_key} 预渲染为空，请检查 scripts/render-views.mjs')
        write(filename + '.html', shell(
            css_name, title, title_en, desc, SITE_KEYWORDS, canonical,
            css_name, main_html, footer
        ))
    build_sitemap()
    print('done')
