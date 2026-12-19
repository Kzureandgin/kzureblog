#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
全站翻译维护脚本（纯本地，无在线翻译）
========================================
规则：
1. 读取 data/ 下所有 JSON，为缺少 *En 字段的项补充英文（取自 i18n-dict.json 词典）
2. 读取 data/posts.json，补 titleEn / summaryEn / keywordsEn，并修正 file / fileEn / cover
3. 保持文件读写规则：UTF-8、indent=2、ensure_ascii=False、末尾单个换行
4. 幂等：重复运行不会破坏已有翻译；可用 --force 强制用词典覆盖

用法：
    python scripts/translate.py           # 补全缺失翻译
    python scripts/translate.py --force   # 用词典覆盖全部翻译
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
DICT_PATH = os.path.join(ROOT, 'scripts', 'i18n-dict.json')
FORCE = '--force' in sys.argv


def read_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)


def write_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('  updated', os.path.relpath(path, ROOT))


def get(d, key, default=None):
    return d.get(key, default)


def fill(obj, field, en_value, label=''):
    """为对象补英文规则段：字段存在且非空且未强制时跳过"""
    if not en_value:
        return False
    if not FORCE and obj.get(field):
        return False
    obj[field] = en_value
    if label:
        print('    +', label, '->', field, '=', str(en_value)[:50])
    return True


# ---------- 1. 加载词典 ----------
if not os.path.exists(DICT_PATH):
    print('词典不存在:', DICT_PATH)
    sys.exit(1)
DICT = read_json(DICT_PATH)
POSTS_DICT = DICT.get('posts', {})
KW_DICT = DICT.get('keywords', {})

print('[*] 翻译脚本启动（force=%s）' % FORCE)

# ---------- 2. posts.json ----------
posts_path = os.path.join(DATA, 'posts.json')
posts_data = read_json(posts_path)
count = 0
for post in posts_data.get('posts', []):
    pid = post.get('id')
    entry = POSTS_DICT.get(pid, {})
    # 标题/摘要
    if fill(post, 'titleEn', entry.get('titleEn'), pid):
        count += 1
    if fill(post, 'summaryEn', entry.get('summaryEn'), pid):
        count += 1
    # 关键词英文数组
    if not post.get('keywordsEn') or FORCE:
        post['keywordsEn'] = [KW_DICT.get(k, k) for k in post.get('keywords', [])]
    # 文件路径规则：ch/中文.md + en/名en.md
    old_file = post.get('file', '')
    name = os.path.basename(old_file)
    stem = name[:-3] if name.endswith('.md') else name
    post['file'] = 'content/posts/ch/%s.md' % stem
    post['fileEn'] = 'content/posts/en/%sen.md' % stem
    # 封面规则：assets/covers/{id}.png（SVG 作备份，PNG 保证浏览器兼容）
    post['cover'] = './assets/covers/%s.webp' % pid
write_json(posts_path, posts_data)

# ---------- 3. 站点/分类/标签/友链/关于/收藏 ----------
COMMON_EN = {
    'site.json': {
        'titleEn': 'Kzure Lab',
        'seoTitleEn': 'Notes on Electrical Control & Frontend Dev',
        'subtitleEn': 'Notes between code, design and life',
        'descriptionEn': "Kzure Lab — Kzure's personal tech blog about low-voltage electrical components, circuit analysis, frontend development and indie web building.",
    },
    'categories.json': {
        'categories': {
            '电子技术': ('Electronics', 'Semiconductors, diodes, transistors and amplifiers'),
            '电工基础': ('Electrical Basics', 'Circuit concepts, series/parallel and complex circuit analysis'),
            '工厂电气': ('Factory Electrical', 'Low-voltage apparatus, breakers, fuses and control components'),
            '开发': ('Development', 'Frontend, web building and development practice'),
            '随笔': ('Essays', 'Thoughts, diaries and unstructured writing'),
            '公告': ('Announcements', 'Blog updates, announcements and notes'),
        },
        'groups': {
            '电气技术': ('Electrical Tech', 'From circuit basics to factory electrical apparatus'),
            '创作与记录': ('Creation & Notes', 'Writing code, ideas and life'),
            '站点信息': ('Site Info', 'Blog announcements and updates'),
        }
    },
    'tags.json': {
        '开始': 'Start', '独立开发': 'Indie Dev', '静态站点': 'Static Site',
        '工厂电气': 'Factory Electrical', '低压电器': 'Low Voltage',
        '低压断路器': 'Circuit Breaker', '电器分类': 'Classification',
        '熔断器': 'Fuse', '电工基础': 'Electrical Basics',
        '电路概念': 'Circuit Concepts', '元器件': 'Components',
        '电阻': 'Resistor', '电路化简': 'Simplification',
        '电路分析': 'Circuit Analysis', '戴维南': 'Thevenin',
        '电子技术': 'Electronics', '二极管': 'Diode', '三极管': 'Transistor',
        '公式速查': 'Formula Sheet', '复习': 'Review',
    }
}

# site.json
p = os.path.join(DATA, 'site.json')
d = read_json(p)
for k, v in COMMON_EN['site.json'].items():
    if fill(d, k, v, 'site'):
        count += 1
# 导航双语
NAV_EN = {'文章':'Posts','归档':'Archive','标签':'Tags','分类':'Categories','关于':'About',
          '友情链接':'Links','留言板':'Guestbook','网站收藏':'Bookmarks','搜索':'Search'}
for item in d.get('nav', []):
    fill(item, 'labelEn', NAV_EN.get(item.get('label'), ''), 'nav')
for item in d.get('social', []):
    fill(item, 'labelEn', NAV_EN.get(item.get('label'), 'RSS'), 'social')
# Hero 双语
hero = d.get('hero', {})
fill(hero, 'titleEn', 'Write it down,\nlet it grow.', 'hero')
fill(hero, 'descriptionEn', "This is Kzure's corner of the web. Writing about tech and everything beyond. No algorithms, no feed — just words in chronological order.", 'hero')
fill(d, 'footerNoteEn', 'Built with vanilla HTML / CSS / JS · No backend · Content in JSON and Markdown', 'site')
write_json(p, d)

# categories.json
p = os.path.join(DATA, 'categories.json')
d = read_json(p)
catmap = COMMON_EN['categories.json']['categories']
grpmap = COMMON_EN['categories.json']['groups']
for c in d.get('categories', []):
    pair = catmap.get(c.get('name'))
    if pair:
        if fill(c, 'nameEn', pair[0], 'category'):
            count += 1
        if fill(c, 'descriptionEn', pair[1], 'category'):
            count += 1
for g in d.get('groups', []):
    pair = grpmap.get(g.get('name'))
    if pair:
        if fill(g, 'nameEn', pair[0], 'group'):
            count += 1
        if fill(g, 'descriptionEn', pair[1], 'group'):
            count += 1
write_json(p, d)

# tags.json
p = os.path.join(DATA, 'tags.json')
d = read_json(p)
tagmap = COMMON_EN['tags.json']
for t in d.get('tags', []):
    if fill(t, 'nameEn', tagmap.get(t.get('name'), ''), 'tag'):
        count += 1
write_json(p, d)

# links.json
p = os.path.join(DATA, 'links.json')
d = read_json(p)
LINKS_EN = {
    "CodeGin's Blog": ("CodeGin's Blog", 'Live in the present with clarity and gain higher awareness.'),
    'MDN Web Docs': ('MDN Web Docs', 'The authoritative Web platform docs, first stop for API reference.'),
    'Web.dev': ('Web.dev', 'Web performance and best practices from the Chrome team.'),
    'CSS-Tricks': ('CSS-Tricks', 'CSS tips and layout inspiration.'),
    'GitHub': ('GitHub', 'Code hosting and open source community.'),
    'Invalid Date': ('Invalid Date', 'Chinese podcast about design and independent creation.'),
    '少数派': ('SSPAI', 'Digital lifestyle guide for productive work and quality living.'),
}
for l in d.get('links', []):
    pair = LINKS_EN.get(l.get('name'))
    if pair:
        fill(l, 'nameEn', pair[0], 'link')
        fill(l, 'descEn', pair[1], 'link')
fill(d, 'noteEn', 'Want to exchange links? Email chzurelab@outlook.com with your site name, URL and a one-line intro.', 'links')
write_json(p, d)

# about.json
p = os.path.join(DATA, 'about.json')
d = read_json(p)
intro = d.get('intro', {})
fill(intro, 'titleEn', 'About Me', 'about')
fill(intro, 'paragraphsEn', [
    "Hi, I'm Kzure. I like breaking complex problems into simple modules. I write frontend code, occasionally design notes, and mostly observe overlooked details of daily life.",
    "This blog is built entirely with vanilla HTML, CSS and JavaScript — no backend. Data lives in JSON, posts in Markdown folders, and rendering happens in the browser.",
    "If you have thoughts about any of this, feel free to email me."
], 'about')
FACT_EN = {'身份':('Role','Student'),'所在地':('Location','China'),'开始写作':('Writing since','2026'),'邮箱':('Email','chzurelab@outlook.com')}
for f in d.get('facts', []):
    pair = FACT_EN.get(f.get('label'))
    if pair:
        fill(f, 'labelEn', pair[0], 'fact')
        fill(f, 'valueEn', pair[1], 'fact')
SKILL_EN = {'SVG / 动效':'SVG / Animation','Node.js 工具链':'Node.js Tooling'}
for s in d.get('skills', []):
    fill(s, 'nameEn', SKILL_EN.get(s.get('name'), s.get('name')), 'skill')
TIME_EN = {
    '搭建 Kzure Lab': ('Built Kzure Lab','Rebuilt a personal blog as a pure static site with a built-in Markdown component.'),
    '使用hexo技术': ('Started with Hexo','Built my first blog and learned Markdown.'),
}
for t in d.get('timeline', []):
    pair = TIME_EN.get(t.get('title'))
    if pair:
        fill(t, 'titleEn', pair[0], 'timeline')
        fill(t, 'descEn', pair[1], 'timeline')
write_json(p, d)

# bookmarks.json
p = os.path.join(DATA, 'bookmarks.json')
if os.path.exists(p):
    d = read_json(p)
    BM_EN = {
        '开发':'Development','设计':'Design','阅读':'Reading','博客':'Blogs'
    }
    for b in d.get('bookmarks', []):
        fill(b, 'categoryEn', BM_EN.get(b.get('category'), b.get('category')), 'bookmark')
    fill(d, 'noteEn', 'Sites I visit regularly, organized by category.', 'bookmarks')
    write_json(p, d)

print('[*] 完成，共补充 %d 处翻译' % count)
