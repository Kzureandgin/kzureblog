#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成全站文章封面 PNG（模仿 hello-kz 风格）
==========================================
风格：米黄背景 + 浅绿细边框 + 左侧绿竖条 + 中英文标题 + 右侧倾斜浏览器窗口 + 左下角 KZ 方块
数据源：data/posts.json（自动读取标题与摘要）
纯本地 PIL 生成，无外部依赖。
"""

from PIL import Image, ImageDraw, ImageFont
import json
import os
import sys

# 个别文章封面使用英文原文标题（posts.json 的 titleEn/summaryEn 尚未同步）
COVER_TEXT = {
    'content/posts/ch/AI1.md': {
        'titleEn': 'Learn to Use AI and Improve Yourself',
        'summaryEn': 'Learn smarter with AI, think clearly',
    },
}

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'covers')
POSTS = os.path.join(ROOT, 'data', 'posts.json')
os.makedirs(OUT, exist_ok=True)

W, H = 1200, 675

# 配色
BG = '#fbf6e9'
BORDER = '#a8e0c0'
GREEN = '#059669'
DARK = '#1c1c1a'
GRAY = '#6b6b66'
WHITE = '#ffffff'
WIN_BORDER = '#d8d5cc'

def font(size, bold=False):
    candidates = []
    if bold:
        candidates += [r'C:\Windows\Fonts\msyhbd.ttc', r'C:\Windows\Fonts\seguibd.ttf']
    candidates += [r'C:\Windows\Fonts\msyh.ttc', r'C:\Windows\Fonts\segoeui.ttf', r'C:\Windows\Fonts\simhei.ttf']
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def draw_browser(d, box, color_accent, title='Kzureblog'):
    """画一个简化的浏览器窗口（带标题栏与内容块）"""
    x, y, w, h = box
    # 窗口阴影效果用双层矩形
    d.rounded_rectangle([x+6, y+6, x+w+6, y+h+6], radius=10, fill='#e8e4d8')
    d.rounded_rectangle([x, y, x+w, y+h], radius=10, fill=WHITE, outline=WIN_BORDER, width=2)
    # 标题栏
    d.rounded_rectangle([x, y, x+w, y+36], radius=10, fill='#f2efe6')
    d.rectangle([x, y+26, x+w, y+36], fill='#f2efe6')
    # 三个圆点
    for i, c in enumerate(['#e06c5a', '#e6b34a', '#61b77a']):
        cx = x + 18 + i*18
        d.ellipse([cx-5, y+12, cx+5, y+22], fill=c)
    # 地址栏
    d.rounded_rectangle([x+76, y+9, x+w-20, y+28], radius=9, fill=WHITE, outline=WIN_BORDER, width=1)
    # 内容区
    cy = y + 52
    # 左侧色块
    d.rounded_rectangle([x+18, cy, x+90, cy+int(h*0.42)], radius=8, fill=color_accent)
    # 右侧文本条
    for i in range(5):
        yy = cy + i*22
        width = [int(w*0.42), int(w*0.32), int(w*0.38), int(w*0.28), int(w*0.35)][i]
        d.rounded_rectangle([x+110, yy, x+110+width, yy+9], radius=4, fill='#d9d5cb')
    # 下方卡片
    card_y = cy + int(h*0.52)
    for i in range(2):
        cx = x + 18 + i*(int(w*0.46))
        d.rounded_rectangle([cx, card_y, cx+int(w*0.42), card_y+int(h*0.24)], radius=8,
                            fill='#faf7f0', outline='#e2ded4', width=1)
        d.rounded_rectangle([cx+12, card_y+14, cx+int(w*0.22), card_y+22], radius=4, fill=color_accent)
        d.rounded_rectangle([cx+12, card_y+34, cx+int(w*0.34), card_y+42], radius=4, fill='#d9d5cb')

def make_cover(post):
    pid = post['id']
    zh = post.get('title', pid)
    override = COVER_TEXT.get(post.get('file', ''), {})
    en = override.get('titleEn') or post.get('titleEn', pid)
    summary = post.get('summary', '')
    summary_en = override.get('summaryEn') or post.get('summaryEn', '')
    # 主题色按分类
    cats = post.get('categories', [])
    cat = cats[0] if cats else ''
    accent = GREEN
    if cat in ('电子技术',):
        accent = '#2563eb'
    elif cat in ('随笔', '开发'):
        accent = GREEN

    img = Image.new('RGB', (W, H), hexrgb(BG))
    d = ImageDraw.Draw(img)

    # 外边框
    d.rounded_rectangle([22, 22, W-22, H-22], radius=12, outline=hexrgb(BORDER), width=2)

    # 左侧绿竖条
    d.rounded_rectangle([76, 150, 84, 325], radius=4, fill=hexrgb(accent))

    # 标题：按字数自动缩放，确保不越过右侧窗口区域（x < 580）
    title_font_size = 50
    if len(zh) > 12:
        title_font_size = 42
    if len(zh) > 18:
        title_font_size = 34
    if len(zh) > 26:
        title_font_size = 28
    f_title = font(title_font_size, True)
    # 英文标题自适应
    en_font_size = 28
    if len(en) > 32:
        en_font_size = 24
    if len(en) > 45:
        en_font_size = 20
    f_en = font(en_font_size, True)
    f_desc = font(22)
    f_desc_en = font(17)

    # 中文标题较长时折行，优先在逗号/冒号等标点处断开，避免末行孤字
    max_title_width = 500
    lines = []
    for i, ch in enumerate(zh):
        if ch in '，：、' and i + 1 < len(zh):
            first, second = zh[:i + 1], zh[i + 1:]
            if (d.textlength(first, font=f_title) <= max_title_width and
                    d.textlength(second, font=f_title) <= max_title_width):
                lines = [first, second]
                break
    if not lines:
        current = ''
        for ch in zh:
            test = current + ch
            if d.textlength(test, font=f_title) > max_title_width and current:
                lines.append(current)
                current = ch
            else:
                current = test
        if current:
            lines.append(current)
    y = 150
    for line in lines[:2]:
        d.text((110, y), line, font=f_title, fill=hexrgb(DARK))
        y += title_font_size + 8

    # 英文标题（单行截断）
    en_text = en
    while d.textlength(en_text, font=f_en) > 500 and len(en_text) > 10:
        en_text = en_text[:-2] + '…'
    y += 6
    d.text((110, y), en_text, font=f_en, fill=hexrgb(DARK))
    y += en_font_size + 16

    # 描述（截取）
    desc = summary[:18] + ('…' if len(summary) > 18 else '')
    desc_en = summary_en[:36] + ('…' if len(summary_en) > 36 else '')
    d.text((110, y), desc, font=f_desc, fill=hexrgb(GRAY))
    d.text((110, y + 36), desc_en, font=f_desc_en, fill=hexrgb(GRAY))

    # 右侧两个倾斜浏览器窗口（用旋转模拟）
    # 后窗口（右上）
    back = Image.new('RGBA', (480, 330), (0,0,0,0))
    bd = ImageDraw.Draw(back)
    draw_browser(bd, (0, 0, 460, 310), accent)
    back = back.rotate(6, expand=True, resample=Image.BICUBIC)
    img.paste(back, (660, 92), back)

    # 前窗口（右下）
    front = Image.new('RGBA', (380, 265), (0,0,0,0))
    fd = ImageDraw.Draw(front)
    draw_browser(fd, (0, 0, 360, 235), accent)
    front = front.rotate(-6, expand=True, resample=Image.BICUBIC)
    img.paste(front, (620, 355), front)

    # 左下角 KZ 方块
    d.rounded_rectangle([76, 570, 132, 626], radius=12, fill=hexrgb(accent))
    d.text((104, 598), 'KZ', font=font(22, True), fill=WHITE, anchor='mm')

    cover = post.get('cover', '')
    name = os.path.basename(cover) if cover.startswith('./assets/covers/') else pid + '.webp'
    path = os.path.join(OUT, name)
    img.save(path, 'WEBP', quality=88, method=6)
    print('created', name)

# 从 posts.json 读取全部文章
# 注意：harry-potter-preview 使用 AI 生成的电影质感封面，跳过模板生成
# 可选传入文章文件名或 id 仅生成指定文章，如：python scripts/make-covers.py AI1.md
targets = sys.argv[1:]
data = json.load(open(POSTS, encoding='utf-8'))
for post in data.get('posts', []):
    if post.get('id') in ('harry-potter-preview', 'notice-migration'):
        print('skip', post.get('id'), '(uses AI-generated cinematic cover)')
        continue
    if targets and not any(t in post.get('file', '') or t == post.get('id') for t in targets):
        continue
    make_cover(post)
