#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""为新文章生成电影质感封面（复用已有背景图模板，纯本地 PIL）。"""

from PIL import Image, ImageDraw, ImageFont
import os, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'covers')
SRC = os.path.join(ROOT, 'assets', 'covers', '_source')

# 找已有背景图
files = glob.glob(os.path.join(SRC, '*.png'))
def find(key):
    for f in files:
        if key in os.path.basename(f):
            return f
    return None

bg_industrial = find('industri')
bg_laptop = find('laptop')
bg_chip = find('close_up')

W, H = 1200, 675

def font(size, bold=False):
    candidates = ([r'C:\Windows\Fonts\msyhbd.ttc'] if bold else []) + [r'C:\Windows\Fonts\msyh.ttc', r'C:\Windows\Fonts\segoeui.ttf']
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def make(pid, bg_path, zh, en, color):
    img = Image.open(bg_path).convert('RGB')
    sw, sh = img.size
    ratio = W / H
    if sw/sh > ratio:
        nw = int(sh*ratio); x = (sw-nw)//2
        img = img.crop((x,0,x+nw,sh))
    else:
        nh = int(sw/ratio); y = (sh-nh)//2
        img = img.crop((0,y,sw,y+nh))
    img = img.resize((W,H), Image.LANCZOS)
    overlay = Image.new('RGBA',(W,H),(0,0,0,0))
    od = ImageDraw.Draw(overlay)
    for y in range(0,180):
        a = int(150*(1-y/180))
        od.line([(0,y),(W,y)], fill=(0,0,0,a))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    d = ImageDraw.Draw(img)
    fs = 46 if len(zh)<=14 else 38
    d.text((48,28), zh, font=font(fs,True), fill='#ffffff')
    en_text = en
    while d.textlength(en_text, font=font(22)) > W-96 and len(en_text)>10:
        en_text = en_text[:-2]+'…'
    d.text((48,28+fs+8), en_text, font=font(22), fill='#ddd6c8')
    path = os.path.join(OUT, pid+'.webp')
    img.save(path,'WEBP',quality=88,method=6)
    print('created',pid+'.webp')

make('aiuse', bg_laptop, '和 AI 在 2023 相见年，我认为每个人必须会用', 'AI in 2023 — Why Everyone Must Know How to Use It', '#1a73e8')
make('class1-8', bg_industrial, '接触器联锁正反转控制电路', 'Contactor-Interlocked Forward/Reverse Control', '#c2410c')
make('class1-9', bg_industrial, '按钮接触器双重联锁正反转控制', 'Pushbutton & Contactor Double Interlock', '#c2410c')
