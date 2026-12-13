#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""绘制 T8 放大器的反馈 一文的示例图，风格与站点灰度极简一致。"""

import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'class2-4')
os.makedirs(OUT, exist_ok=True)

FONT_BOLD = r'C:\Windows\Fonts\msyhbd.ttc'
FONT_REG = r'C:\Windows\Fonts\msyh.ttc'


def font(size, bold=True):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


INK = '#1a1a1a'
SOFT = '#555555'
MUTE = '#8a8a8a'
LINE = '#6b6b6b'
BOX = '#f2f2f2'
BOX2 = '#e8e8e8'
ACCENT = '#3a3a3a'
BG = '#ffffff'


def arrow(d, p1, p2, color=LINE, width=3, head=9):
    d.line([p1, p2], fill=color, width=width)
    import math
    ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
    for a in (ang + 2.6, ang - 2.6):
        d.line([p2, (p2[0] + head * math.cos(a), p2[1] + head * math.sin(a))], fill=color, width=width)


def box(d, x0, y0, x1, y1, text, fill=BOX, fsize=26, bold=True, outline=LINE):
    d.rounded_rectangle([x0, y0, x1, y1], radius=10, fill=fill, outline=outline, width=3)
    f = font(fsize, bold)
    b = d.textbbox((0, 0), text, font=f)
    d.text(((x0 + x1 - (b[2] - b[0])) / 2, (y0 + y1 - (b[3] - b[1])) / 2 - b[1]),
           text, font=f, fill=INK)


def label(d, xy, text, size=24, bold=False, color=SOFT, anchor='mm'):
    d.text(xy, text, font=font(size, bold), fill=color, anchor=anchor)


# ---------------- 图1：反馈基本方框图 ----------------
def fig_block():
    W, H = 960, 380
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    label(d, (W/2, 36), '图 1  反馈放大器的基本方框图', 28, True, INK)

    cy = 180
    x_uin, x_sum, x_a, x_out = 70, 260, 430, 690
    # 输入
    label(d, (x_uin, cy), 'Ui', 26, True, INK)
    arrow(d, (x_uin + 26, cy), (x_sum - 34, cy))
    label(d, ((x_uin+34+x_sum-34)/2, cy-26), '输入信号', 20, False, MUTE)
    # 比较点
    d.ellipse([x_sum-30, cy-30, x_sum+30, cy+30], fill='#ffffff', outline=LINE, width=3)
    label(d, (x_sum, cy-12), '+', 26, True, INK)
    label(d, (x_sum, cy+14), '−', 26, True, INK)
    label(d, (x_sum, cy-56), '比较', 20, False, MUTE)
    # 基本放大 A
    arrow(d, (x_sum + 34, cy), (x_a - 4, cy))
    label(d, ((x_sum+34+x_a-4)/2, cy-26), '净输入 Uid', 19, False, MUTE)
    box(d, x_a, cy-48, x_a+150, cy+48, '基本放大 A', BOX, 24)
    # 输出
    arrow(d, (x_a + 154, cy), (x_out - 4, cy))
    label(d, (x_out+6, cy), 'Uo', 26, True, INK)
    label(d, ((x_a+154+x_out-4)/2, cy-26), '输出信号', 20, False, MUTE)

    # 反馈支路
    fy = 300
    d.line([(x_out+30, cy+12), (x_out+30, fy)], fill=ACCENT, width=3)
    arrow(d, (x_out+30, fy), (x_sum+120, fy), color=ACCENT, width=3)
    box(d, x_sum+120, fy-40, x_sum+270, fy+40, '反馈网络 F', BOX2, 22)
    d.line([(x_sum+120, fy), (x_sum, fy)], fill=ACCENT, width=3)
    arrow(d, (x_sum, fy), (x_sum, cy+32), color=ACCENT, width=3)
    label(d, (x_sum+195, fy-56), '反馈信号 Uf', 20, False, MUTE)
    label(d, (x_sum-96, fy+4), '反馈通路', 20, False, ACCENT)

    label(d, (W/2, 356), '闭环增益  A f = A / (1 + A F)     反馈深度  1 + A F', 24, True, INK)
    img.save(os.path.join(OUT, 'feedback-block.webp'), 'WEBP', quality=92)
    print('created feedback-block.webp')


# ---------------- 图2：瞬时极性法示例 ----------------
def polarity_sign(d, x, y, positive, color=ACCENT, r=15):
    """绘制带圆圈的 + / − 极性符号，避免字体缺字"""
    d.ellipse([x-r, y-r, x+r, y+r], outline=color, width=3)
    d.line([(x-7, y), (x+7, y)], fill=color, width=3)
    if positive:
        d.line([(x, y-7), (x, y+7)], fill=color, width=3)


def ground(d, x, y, color=LINE):
    """绘制接地符号"""
    d.line([(x, y-14), (x, y)], fill=color, width=4)
    for dx, w in ((22, 4), (14, 4), (6, 4)):
        d.line([(x-dx, y), (x+dx, y)], fill=color, width=w)
        y += 10


def fig_polarity():
    W, H = 960, 470
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    label(d, (W/2, 32), '图 2  瞬时极性法判断反馈极性', 28, True, INK)

    cy = 215
    # 输入 Ui
    label(d, (80, cy), 'Ui', 24, True, INK)
    polarity_sign(d, 140, cy-8, True)
    arrow(d, (162, cy), (270, cy))
    # 基极节点
    bx = 270
    d.ellipse([bx-7, cy-7, bx+7, cy+7], fill=INK)
    label(d, (bx, cy-42), 'b', 20, True, MUTE)
    polarity_sign(d, bx, cy+34, True)
    # 三极管（基极竖线 + 集电极/发射极斜线）
    d.line([(335, cy-72), (335, cy+72)], fill=LINE, width=6)
    d.line([(335, cy-32), (450, cy-72)], fill=LINE, width=4)
    d.line([(335, cy+32), (450, cy+72)], fill=LINE, width=4)
    label(d, (390, cy-100), 'T（NPN）', 20, False, MUTE)
    # 集电极电阻 Rc 到电源（标注放在电阻右侧）
    d.line([(450, cy-72), (450, cy-136)], fill=LINE, width=4)
    d.rectangle([438, cy-166, 462, cy-136], outline=LINE, width=3)
    label(d, (500, cy-151), 'Rc 接 Vcc', 19, False, MUTE)
    # 发射极接地
    d.line([(450, cy+72), (450, cy+118)], fill=LINE, width=4)
    ground(d, 450, cy+118)
    # 输出 Uo（集电极）
    d.ellipse([443, cy-79, 457, cy-65], fill=INK)
    arrow(d, (465, cy-72), (640, cy-72))
    label(d, (652, cy-72), 'Uo', 24, True, INK)
    polarity_sign(d, 640, cy-112, False)

    # 反馈电阻 Rf：集电极节点 → 基极节点（走下方，避开发射极）
    fx = 600
    d.line([(458, cy-55), (478, cy-55)], fill=ACCENT, width=3)
    d.line([(478, cy-55), (478, cy+158)], fill=ACCENT, width=3)
    d.line([(478, cy+158), (bx, cy+158)], fill=ACCENT, width=3)
    arrow(d, (bx, cy+158), (bx, cy+56), color=ACCENT, width=3)
    box(d, fx-32, cy+134, fx+32, cy+182, 'Rf', BOX2, 22)
    polarity_sign(d, bx, cy+84, False)

    label(d, (760, cy+188), '反馈信号与原输入反相 → 削弱净输入', 19, False, SOFT)
    label(d, (W/2, 442), '结论：负反馈（电压并联）　　口诀：同向为正，反向为负', 23, True, INK)
    img.save(os.path.join(OUT, 'feedback-polarity.webp'), 'WEBP', quality=92)
    print('created feedback-polarity.webp')


# ---------------- 图3：四种负反馈组态 ----------------
def fig_topologies():
    W, H = 960, 560
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    label(d, (W/2, 34), '图 3  四种负反馈组态及其对电阻的影响', 28, True, INK)

    cards = [
        ('电压串联', '稳定输出电压', '输入电阻 ↑', '输出电阻 ↓', '射随器、运放同相放大'),
        ('电压并联', '稳定输出电压', '输入电阻 ↓', '输出电阻 ↓', '跨阻放大、光电转换'),
        ('电流串联', '稳定输出电流', '输入电阻 ↑', '输出电阻 ↑', '恒流源、压控电流源'),
        ('电流并联', '稳定输出电流', '输入电阻 ↓', '输出电阻 ↑', '电流放大、流控电流源'),
    ]
    cw, ch = 440, 210
    x0, y0, gap = 30, 78, 18
    for i, (name, stable, rin, rout, app) in enumerate(cards):
        col, row = i % 2, i // 2
        x = x0 + col * (cw + gap)
        y = y0 + row * (ch + gap)
        d.rounded_rectangle([x, y, x+cw, y+ch], radius=14, fill='#fafafa', outline=LINE, width=2)
        label(d, (x+18, y+26), name, 25, True, INK, anchor='lm')
        label(d, (x+cw-18, y+26), stable, 20, False, MUTE, anchor='rm')
        d.line([(x+18, y+50), (x+cw-18, y+50)], fill='#d8d8d8', width=2)
        label(d, (x+28, y+86), rin, 23, True, SOFT, anchor='lm')
        label(d, (x+28, y+126), rout, 23, True, SOFT, anchor='lm')
        label(d, (x+28, y+172), '应用：' + app, 19, False, MUTE, anchor='lm')

    label(d, (W/2, H-22), '记忆点：串联改输入电阻，并联改输入电阻；电压改输出电阻，电流改输出电阻', 21, True, INK)
    img.save(os.path.join(OUT, 'feedback-topologies.webp'), 'WEBP', quality=92)
    print('created feedback-topologies.webp')


fig_block()
fig_polarity()
fig_topologies()
