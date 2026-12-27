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
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/dashboard.css">
  <link rel="stylesheet" href="css/pages/{page_css}.css">
  <link rel="stylesheet" href="css/responsive.css">
  <link rel="stylesheet" href="css/glass.css">
  <link rel="stylesheet" href="css/whaleisland-fold.css">
  <link rel="stylesheet" href="css/whaleisland-player.css">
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
  <script src="assets/vendor/whaleisland-ui.js" defer></script>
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
