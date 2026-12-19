#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成网站分享封面 PNG（1200x630），无需在线服务。"""

from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'media', 'og-cover.webp')

W, H = 1200, 630
img = Image.new('RGB', (W, H), '#faf9f6')
d = ImageDraw.Draw(img)

# 渐变背景
for y in range(H):
    t = y / H
    r = int(250 - 7 * t)
    g = int(249 - 15 * t)
    b = int(246 - 32 * t)
    d.line([(0, y), (W, y)], fill=(r, g, b))

# 字体（Windows 中文字体）
def font(size, bold=False):
    candidates = [
        r'C:\Windows\Fonts\msyhbd.ttc' if bold else r'C:\Windows\Fonts\msyh.ttc',
        r'C:\Windows\Fonts\simhei.ttf',
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

f_brand = font(24, True)
f_title = font(58, True)
f_sub = font(26)
f_small = font(20)
f_kz = font(36, True)

# 边框
d.rounded_rectangle([24, 24, W - 24, H - 24], radius=12, outline='#e7d9c0', width=2)

# 右侧装饰：抽象电路
d.rounded_rectangle([880, 140, 1100, 360], radius=24, outline='#c2410c', width=8)
d.ellipse([940, 200, 1040, 300], outline='#c2410c', width=8)
d.line([(990, 150), (990, 350)], fill='#c2410c', width=8)
d.line([(890, 250), (1090, 250)], fill='#c2410c', width=8)
d.ellipse([975, 235, 1005, 265], fill='#c2410c')

# 品牌标识
d.rounded_rectangle([72, 72, 160, 160], radius=18, fill='#c2410c')
d.text((116, 116), 'KZ', font=f_kz, fill='#ffffff', anchor='mm')
d.text((180, 116), 'Kzure Lab', font=font(44, True), fill='#24231f', anchor='lm')

# 主标语
d.text((72, 280), '把想法写下来，', font=f_title, fill='#24231f')
d.text((72, 360), '让它慢慢生长。', font=f_title, fill='#24231f')

# 网站介绍
d.text((72, 450), '电气控制 · 电子技术 · 前端开发 · 独立建站', font=f_sub, fill='#5c5950')
d.text((72, 492), 'Kzure 的个人技术博客 — 学习笔记与实践经验', font=f_small, fill='#918d80')

# 网址
d.text((72, 565), 'azurelab-azure.github.io/kzureblog', font=f_small, fill='#918d80')

img.save(OUT, 'PNG', optimize=True)
print('created', OUT, img.size)
