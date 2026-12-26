#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 24 张微信传来的壁纸重命名、写入版权属性并生成中英双语壁纸文章：

- assets/wallpapers/webp/壁纸-XX-名称.webp               展示用 WebP（全分辨率、含水印与 EXIF/XMP 属性）
- assets/wallpapers/download/壁纸-XX-名称-轻量高清.jpg     下载用轻量高清 JPG（全分辨率、4:4:4、含 EXIF/XMP 属性）
- assets/wallpapers/sketch/手绘底图.webp                   Kzure 手绘底图原稿（AI 上色前的铅笔稿）
- assets/wallpapers/manifest.json                         壁纸清单（含中英属性）
- assets/wallpapers/LICENSE.md                            图片开源协议（禁止商业，仅个人使用）
- content/posts/ch/wallpapers.html / content/posts/en/wallpapers-en.html

用法：python scripts/make-wallpapers.py [下载目录]
"""

import glob
import html
import json
import os
import struct
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOWNLOADS = sys.argv[1] if len(sys.argv) > 1 else 'C:/Users/Administrator/Downloads'
WP_DIR = os.path.join(ROOT, 'assets', 'wallpapers')
WEBP_DIR = os.path.join(WP_DIR, 'webp')
DL_DIR = os.path.join(WP_DIR, 'download')
SKETCH_DIR = os.path.join(WP_DIR, 'sketch')
SKETCH_MSGID = '3596682270915719184'
FONT_PATH = 'C:/Windows/Fonts/msyh.ttc'

AUTHOR = 'Kzure'
CREATION_ZH = '底图手绘 · AI 上色'
CREATION_EN = 'Hand-drawn base · AI coloring'
LICENSE_ZH = '禁止商业用途，仅限个人非商用使用'
LICENSE_EN = 'Non-commercial personal use only; commercial use prohibited'
COPYRIGHT = 'Copyright (c) 2026 Kzure. All rights reserved.'
LICENSE_URL = 'assets/wallpapers/LICENSE.md'
WATERMARK = '© Kzure · 个人非商用'

# (序号, MsgID, 中文名, 英文名, 色调, 方向)
WALLPAPERS = [
    (1,  '5788780807675350779', '冰蓝云纹', 'Ice Blue Veins',   '蓝色', '横屏'),
    (2,  '6518389818795190301', '冰蓝浅光', 'Ice Blue Glow',    '蓝色', '横屏'),
    (3,  '4727392572142790657', '深海蓝',   'Deep Ocean Blue',  '蓝色', '横屏'),
    (4,  '1251340897185386296', '晴空蓝',   'Clear Sky Blue',   '蓝色', '横屏'),
    (5,  '384786875430895522',  '暖橙晨光', 'Warm Orange Dawn', '橙色', '横屏'),
    (6,  '9191217067925541459', '琥珀流金', 'Amber Gold',       '橙色', '横屏'),
    (7,  '5550229377826706990', '樱粉浅光', 'Sakura Glow',      '粉色', '横屏'),
    (8,  '1762545314269383748', '玫瑰流霞', 'Rose Blush',       '粉色', '横屏'),
    (9,  '8852968232741272590', '墨绿深林', 'Forest Green',     '绿色', '横屏'),
    (10, '559447068456352567',  '薄荷微光', 'Mint Glow',        '绿色', '横屏'),
    (11, '6679423234170522517', '烟紫暮色', 'Violet Dusk',      '紫色', '横屏'),
    (12, '3826365558571398064', '丁香浅紫', 'Lilac Haze',       '紫色', '横屏'),
    (13, '3295004485923180810', '冰蓝云影', 'Ice Blue Shadow',  '蓝色', '竖屏'),
    (14, '3257430457249767162', '深海蓝',   'Deep Ocean Blue',  '蓝色', '竖屏'),
    (15, '401650000614382411',  '晴空蓝',   'Clear Sky Blue',   '蓝色', '竖屏'),
    (16, '971649893856547579',  '云海浅蓝', 'Cloud Sea Blue',   '蓝色', '竖屏'),
    (17, '6411858772739507396', '玫瑰流霞', 'Rose Blush',       '粉色', '竖屏'),
    (18, '2059195307392895817', '樱粉浅光', 'Sakura Glow',      '粉色', '竖屏'),
    (19, '9141729279398659337', '琥珀流金', 'Amber Gold',       '橙色', '竖屏'),
    (20, '4409903295067871018', '暖橙晨光', 'Warm Orange Dawn', '橙色', '竖屏'),
    (21, '5154542205587481244', '墨绿深林', 'Forest Green',     '绿色', '竖屏'),
    (22, '8750237360591817033', '薄荷微光', 'Mint Glow',        '绿色', '竖屏'),
    (23, '2307899144732919921', '烟紫暮色', 'Violet Dusk',      '紫色', '竖屏'),
    (24, '1012780035327571717', '丁香浅紫', 'Lilac Haze',       '紫色', '竖屏'),
]

TONE_EN = {'蓝色': 'Blue', '橙色': 'Orange', '粉色': 'Pink', '绿色': 'Green', '紫色': 'Purple'}
ORIENT_EN = {'横屏': 'Landscape', '竖屏': 'Portrait'}
E = lambda s: html.escape(str(s), quote=True)


def exif_for(w):
    """构建 EXIF：作者、版权、创作声明、属性、许可。"""
    # ImageDescription 为 ASCII 字段，用英文避免不同阅读器乱码；中文见 UserComment 与 XMP
    desc = (
        f"{w['titleEn']} | {CREATION_EN.replace(' · ', ' + ')} | "
        f"{w['width']}x{w['height']} | {COPYRIGHT} | {LICENSE_EN}"
    )
    comment = json.dumps({
        'id': w['id'], 'title': w['title'], 'titleEn': w['titleEn'],
        'tone': w['tone'], 'orientation': w['orientation'],
        'resolution': f"{w['width']}x{w['height']}",
        'author': AUTHOR, 'creation': CREATION_ZH, 'creationEn': CREATION_EN,
        'license': LICENSE_ZH, 'licenseEn': LICENSE_EN, 'licenseUrl': LICENSE_URL,
    }, ensure_ascii=False)
    ex = Image.Exif()
    ex[0x010E] = desc                       # ImageDescription (ASCII 英文，通用可读)
    ex[0x013B] = AUTHOR                     # Artist
    ex[0x8298] = COPYRIGHT + ' ' + LICENSE_EN  # Copyright
    ex[0x0131] = 'Kzure Wallpaper Studio'   # Software
    ex[0x9286] = b'UNICODE\x00' + comment.encode('utf-16-le')  # UserComment
    return ex


def xmp_for(w):
    """构建最小 XMP：dc:title / dc:creator / dc:rights / dc:description。"""
    esc = lambda s: html.escape(s, quote=True)
    desc = f"{CREATION_ZH} ({CREATION_EN}) | {w['tone']} | {w['orientation']} | {w['width']}x{w['height']} | {LICENSE_EN}"
    return (
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        '<rdf:Description rdf:about="" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" '
        'xmlns:xmp="http://ns.adobe.com/xap/1.0/">'
        f'<dc:title><rdf:Alt><rdf:li xml:lang="zh-CN">{esc(w["title"])}</rdf:li>'
        f'<rdf:li xml:lang="en-US">{esc(w["titleEn"])}</rdf:li></rdf:Alt></dc:title>'
        f'<dc:creator><rdf:Seq><rdf:li>{AUTHOR}</rdf:li></rdf:Seq></dc:creator>'
        f'<dc:rights><rdf:Alt><rdf:li xml:lang="zh-CN">{esc(LICENSE_ZH)}</rdf:li>'
        f'<rdf:li xml:lang="en-US">{esc(LICENSE_EN)}</rdf:li></rdf:Alt></dc:rights>'
        f'<dc:description><rdf:Alt><rdf:li xml:lang="zh-CN">{esc(desc)}</rdf:li></rdf:Alt></dc:description>'
        f'<xmp:CreatorTool>Kzure Wallpaper Studio · {esc(CREATION_EN)}</xmp:CreatorTool>'
        '</rdf:Description></rdf:RDF></x:xmpmeta>'
    ).encode('utf-8')


def inject_jpeg_xmp(path, xmp):
    """手动向 JPEG 注入 XMP APP1 段（Pillow 不直接支持 JPEG XMP）。"""
    with open(path, 'rb') as f:
        data = f.read()
    if not data.startswith(b'\xff\xd8') or b'http://ns.adobe.com/xap/1.0/' in data[:4096]:
        return
    payload = b'http://ns.adobe.com/xap/1.0/\x00' + xmp
    seg = b'\xff\xe1' + struct.pack('>H', len(payload) + 2) + payload
    with open(path, 'wb') as f:
        f.write(data[:2] + seg + data[2:])


def stamp_watermark(img):
    """在展示用 WebP 右下角叠加轻量半透明版权水印。"""
    try:
        font = ImageFont.truetype(FONT_PATH, size=max(18, img.width // 72))
    except OSError:
        font = ImageFont.load_default()
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    dr = ImageDraw.Draw(layer)
    box = dr.textbbox((0, 0), WATERMARK, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    x, y = img.width - tw - 22, img.height - th - 20
    dr.text((x + 1, y + 1), WATERMARK, font=font, fill=(0, 0, 0, 130))
    dr.text((x, y), WATERMARK, font=font, fill=(255, 255, 255, 165))
    return Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')


def build_sketch(all_files):
    """处理 Kzure 手绘底图原稿（AI 上色前的铅笔稿）。"""
    matches = [p for p in all_files if f'MsgID={SKETCH_MSGID}&' in os.path.basename(p)]
    if not matches:
        raise FileNotFoundError(f'找不到手绘底图 MsgID={SKETCH_MSGID}')
    img = Image.open(matches[0]).convert('RGB')
    w, h = img.size
    item = {
        'id': 0, 'name': '手绘底图', 'title': '手绘底图',
        'titleEn': 'Original Hand-drawn Base',
        'tone': '原稿', 'orientation': '手绘',
        'width': w, 'height': h,
        'webp': 'assets/wallpapers/sketch/手绘底图.webp',
        'download': 'assets/wallpapers/sketch/手绘底图.webp',
        'author': AUTHOR, 'creation': '底图手绘原稿', 'creationEn': 'Original hand-drawn base artwork',
        'license': LICENSE_ZH, 'licenseEn': LICENSE_EN,
    }
    shown = stamp_watermark(img)
    shown.save(os.path.join(SKETCH_DIR, '手绘底图.webp'), 'WEBP',
               quality=84, method=6, exif=exif_for(item), xmp=xmp_for(item))
    print(f'SKETCH 手绘底图: {w}x{h}  webp {os.path.getsize(item["webp"])//1024}KB')
    return item


def write_license():
    content = """# 壁纸图片开源协议 / Wallpaper Image License

> 本协议仅适用于 `assets/wallpapers/` 目录下的壁纸图片；站点源代码仍遵循根目录的 MIT License。
> This license applies only to the wallpaper images under `assets/wallpapers/`; site source code remains under the MIT License in the repository root.

## 中文

**版权所有 © 2026 Kzure。保留所有权利。**

- **创作声明**：本套壁纸的底图由 Kzure 手绘完成，并使用 AI 辅助上色。
- **允许**：个人非商业使用，例如设为电脑 / 手机 / 平板壁纸、个人欣赏、学习与非商业分享（须保留署名与本协议链接）。
- **禁止**：
  - 任何商业用途，包括但不限于售卖、付费素材包、广告、商用设计、商品包装、自媒体流量变现等；
  - 去除、遮盖或篡改图片中的版权水印与 EXIF / XMP 版权属性；
  - 将图片声明为本人原创或用于训练商业数据集。
- **修改**：允许个人非商用前提下调整尺寸 / 裁剪以适配屏幕，但不得去除版权信息，且须注明「底图手绘、AI 上色」。
- **免责**：图片按「现状」提供，不作任何明示或默示担保。

## English

**Copyright (c) 2026 Kzure. All rights reserved.**

- **Creation statement**: The base artwork of these wallpapers was hand-drawn by Kzure and colored with the assistance of AI.
- **Permitted**: Personal, non-commercial use only — e.g. as desktop / phone / tablet wallpaper, personal appreciation, study, and non-commercial sharing with attribution and a link to this license.
- **Prohibited**:
  - Any commercial use, including but not limited to selling, paid asset packs, advertising, commercial design, product packaging, or monetized content;
  - Removing, obscuring, or altering the copyright watermark or EXIF / XMP copyright metadata;
  - Claiming the images as your own original work or using them to train commercial datasets.
- **Modification**: Resizing or cropping for personal screen fit is allowed, provided copyright information is preserved and the "hand-drawn base, AI-assisted coloring" credit is retained.
- **Disclaimer**: The images are provided "as is", without warranty of any kind.
"""
    with open(os.path.join(WP_DIR, 'LICENSE.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(content)


def build_post(manifest, lang):
    """生成中文或英文画廊文章 HTML。"""
    en = lang == 'en'
    t = lambda zh, e: e if en else zh
    cards = []
    for w in manifest:
        title = w['titleEn'] if en else w['title']
        tone = TONE_EN[w['tone']] if en else w['tone']
        orient = ORIENT_EN[w['orientation']] if en else w['orientation']
        res = f"{w['width']} × {w['height']}"
        creation = CREATION_EN if en else CREATION_ZH
        lic = LICENSE_EN if en else LICENSE_ZH
        kb = round(w['jpgSize'] / 1024)
        meta = f"{res} · {tone} · {orient}"
        info = f"{meta} · {creation} · {lic} · JPG {kb}KB"
        dl_name = os.path.basename(w['download'])
        cards.append(f'''      <figure class="wp-card" data-orientation="{E(w['orientation'])}" data-tone="{E(w['tone'])}" data-title="{E(w['title'])}" data-title-en="{E(w['titleEn'])}" data-res="{E(res)}" data-created="{E(creation)}" data-license="{E(lic)}">
        <button type="button" class="wp-preview" data-wp-preview="{E(w['webp'])}" data-wp-file="{E(w['webp'])}" data-wp-download="{E(w['download'])}" data-wp-download-name="{E(dl_name)}" data-wp-title="{E(title)}" data-wp-meta="{E(info)}" aria-label="{t('预览', 'Preview')} {E(title)}">
          <img src="{E(w['webp'])}" alt="{E(title)}" loading="lazy" decoding="async" draggable="false" width="{w['width']}" height="{w['height']}">
          <span class="wp-zoom" aria-hidden="true"><svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg></span>
        </button>
        <figcaption class="wp-card-foot">
          <span class="wp-card-info"><strong>{E(title)}</strong><small>{E(tone)} · {E(orient)} · {E(res)}</small><span class="wp-attr-badge">{E(creation)}</span></span>
          <a class="wp-download" href="{E(w['download'])}" download="{E(dl_name)}" data-no-confirm title="{t('下载轻量高清壁纸', 'Download lightweight HD wallpaper')}">{t('下载', 'Download')}</a>
        </figcaption>
      </figure>''')

    tones = [('蓝色', '#6aa8e8'), ('橙色', '#e89642'), ('粉色', '#dc86b6'), ('绿色', '#4ea87c'), ('紫色', '#9c8bd0')]
    tone_btns = ''.join(
        f'      <button type="button" class="wp-filter" data-filter-kind="tone" data-filter-value="{E(zh)}"><i class="wp-dot" style="--dot:{color}"></i>{E(TONE_EN[zh] if en else zh)}</button>\n'
        for zh, color in tones
    )

    sketch_zh = '''<div class="wp-sketch">
  <figure class="wp-sketch-figure">
    <button type="button" class="wp-preview wp-sketch-preview" data-wp-preview="assets/wallpapers/sketch/手绘底图.webp" data-wp-file="assets/wallpapers/sketch/手绘底图.webp" data-wp-title="手绘底图原稿" data-wp-meta="3363 × 2357 · 手绘底图原稿 · Kzure 手绘 · AI 辅助上色 · 禁止商业，仅个人使用" aria-label="预览手绘底图原稿">
      <img src="assets/wallpapers/sketch/手绘底图.webp" alt="Kzure 手绘底图原稿" loading="lazy" decoding="async" draggable="false">
      <span class="wp-zoom" aria-hidden="true"><svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg></span>
    </button>
    <figcaption>手绘底图原稿 · 铅笔稿（署名 Whaleisland 2027）· Kzure 手绘，AI 在此基础上上色</figcaption>
  </figure>
  <div class="wp-sketch-note">
    <h3>创作过程</h3>
    <p>这张流光丝带的铅笔原稿由 Kzure 手绘完成，确定线条、弧度与构图；随后由 AI 辅助上色，衍生出本页 24 张不同色调与方向的壁纸。原稿同样遵循<a href="assets/wallpapers/LICENSE.md" target="_blank" rel="noopener noreferrer">壁纸图片开源协议</a>：禁止商业，仅个人使用。</p>
  </div>
</div>'''

    sketch_en = '''<div class="wp-sketch">
  <figure class="wp-sketch-figure">
    <button type="button" class="wp-preview wp-sketch-preview" data-wp-preview="assets/wallpapers/sketch/手绘底图.webp" data-wp-file="assets/wallpapers/sketch/手绘底图.webp" data-wp-title="Original Hand-drawn Base" data-wp-meta="3363 × 2357 · Original hand-drawn base · Hand-drawn by Kzure, AI-assisted coloring · Non-commercial personal use only" aria-label="Preview original hand-drawn base">
      <img src="assets/wallpapers/sketch/手绘底图.webp" alt="Original hand-drawn base by Kzure" loading="lazy" decoding="async" draggable="false">
      <span class="wp-zoom" aria-hidden="true"><svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg></span>
    </button>
    <figcaption>Original hand-drawn base · pencil sketch (signed "Whaleisland 2027") · hand-drawn by Kzure, AI-assisted coloring</figcaption>
  </figure>
  <div class="wp-sketch-note">
    <h3>Creation Process</h3>
    <p>This pencil sketch of the glass ribbon was hand-drawn by Kzure to establish the lines, curves and composition; AI was then used for coloring, producing the 24 wallpapers in various tones and orientations on this page. The original sketch follows the same <a href="assets/wallpapers/LICENSE.md" target="_blank" rel="noopener noreferrer">Wallpaper Image License</a>: non-commercial personal use only.</p>
  </div>
</div>'''

    sketch_block = sketch_en if en else sketch_zh

    if en:
        intro = (
            '<p>A collection of <strong>24</strong> glass-ribbon abstract wallpapers: '
            '12 landscape (1824 × 1280) and 12 portrait (1152 × 2048), in five tones — '
            'Ice Blue, Warm Orange, Sakura Pink, Forest Green and Violet Dusk — each with light and deep variations, '
            'suited for desktops, tablets and phones.</p>'
        )
        callout = (
            '<p><strong>Creation &amp; License</strong>: The base artwork of every wallpaper was '
            '<strong>hand-drawn by Kzure</strong> and <strong>colored with the assistance of AI</strong>. '
            'Each image carries author, creation-method and license attributes in its EXIF / XMP metadata, '
            'and the preview carries a copyright watermark. '
            f'<a href="{LICENSE_URL}" target="_blank" rel="noopener noreferrer">{E(LICENSE_EN)}</a> — '
            'see the <a href="' + LICENSE_URL + '" target="_blank" rel="noopener noreferrer">Wallpaper Image License</a> for full terms.</p>'
        )
        note = (
            '<p><strong>Preview &amp; Download</strong>: The page displays lightweight WebP '
            '(~30–70 KB each, watermarked) for fast loading; clicking <em>Download</em> saves the '
            'full-resolution <strong>lightweight HD JPG</strong> (4:4:4, progressive, ~140–260 KB, '
            'about 85% smaller than the source with embedded copyright attributes). Click any image for a full-screen preview.</p>'
        )
        fmt_h2 = 'File naming &amp; formats'
        fmt_intro = 'Each wallpaper is named <code>Wallpaper-XX-name</code> (Chinese filenames <code>壁纸-XX-名称</code>) and comes in two files:'
        fmt_list = (
            '<li><code>assets/wallpapers/webp/壁纸-XX-名称.webp</code>: display WebP, full resolution (quality 84, watermarked).</li>\n'
            '<li><code>assets/wallpapers/download/壁纸-XX-名称-轻量高清.jpg</code>: lightweight HD JPG, full resolution, progressive (quality 86, 4:4:4, metadata embedded).</li>'
        )
        fmt_end = 'Click <em>Download</em> on any card to save the lightweight HD version. Please respect the <a href="' + LICENSE_URL + '" target="_blank" rel="noopener noreferrer">image license</a>.'
        sig_h2 = 'Digital Signature &amp; Authenticity'
        sig_body = (
            '<p>Every image (including the original sketch) is signed with <strong>RSA-SHA256</strong> by Kzure. '
            'The signature covers the canonical attributes plus the SHA-256 hash of the decoded pixel data and is '
            'embedded in the image\'s EXIF / XMP metadata; the private key is never published. '
            'Click any image to open the preview and verify its signature live in your browser against the '
            '<a href="assets/wallpapers/public.pem" target="_blank" rel="noopener noreferrer">public key</a> '
            'and <a href="assets/wallpapers/signatures.json" target="_blank" rel="noopener noreferrer">signature manifest</a>. '
            'Any tampering with the pixels invalidates the signature.</p>'
        )
        label_dir, label_tone, all_n, lb_dl, count_fmt, count_all = (
            'Orientation', 'Tone', 'All', 'Download lightweight HD', 'Showing {n} wallpapers', '24 wallpapers'
        )
    else:
        intro = (
            '<p>整理了一套流光玻璃质感的抽象壁纸，共 <strong>24 张</strong>：横屏 12 张（1824 × 1280）、'
            '竖屏 12 张（1152 × 2048），覆盖冰蓝、暖橙、樱粉、墨绿、烟紫五种色调的浅光与深色版本，'
            '适合桌面、平板与手机使用。</p>'
        )
        callout = (
            '<p><strong>创作声明与版权</strong>：本套壁纸<strong>底图由 Kzure 手绘</strong>，'
            '<strong>使用 AI 辅助上色</strong>。每张图片均在 EXIF / XMP 中写入作者、创作方式与许可属性，'
            '展示图带有版权水印。'
            f'<a href="{LICENSE_URL}" target="_blank" rel="noopener noreferrer">{E(LICENSE_ZH)}</a>，'
            '完整条款见 <a href="' + LICENSE_URL + '" target="_blank" rel="noopener noreferrer">壁纸图片开源协议</a>。</p>'
        )
        note = (
            '<p><strong>浏览与下载说明</strong>：页面展示统一使用轻量 WebP（单张约 30–70 KB，含版权水印），'
            '打开秒加载；点击「下载」获取原分辨率的<strong>轻量高清 JPG</strong>（4:4:4 无色度抽样、渐进式，'
            '单张约 140–260 KB，比原图小约 85%，并写入版权属性，兼容手机与电脑壁纸设置）。点击任意图片可放大预览并下载。</p>'
        )
        fmt_h2 = '文件命名与格式'
        fmt_intro = '每张壁纸均以「壁纸-序号-色调名」命名，并同时提供两份文件：'
        fmt_list = (
            '<li><code>assets/wallpapers/webp/壁纸-XX-名称.webp</code>：页面展示用，全分辨率 WebP（质量 84，含版权水印）。</li>\n'
            '<li><code>assets/wallpapers/download/壁纸-XX-名称-轻量高清.jpg</code>：下载用，全分辨率渐进式 JPG（质量 86，4:4:4，写入版权属性）。</li>'
        )
        fmt_end = '如果你喜欢某一张，直接点卡片右下角的「下载」即可保存原图比例的轻量高清版本。请遵守 <a href="' + LICENSE_URL + '" target="_blank" rel="noopener noreferrer">壁纸图片开源协议</a>。'
        sig_h2 = '数字签名与真伪校验'
        sig_body = (
            '<p>每张图片（含手绘底图原稿）均由 Kzure 使用 <strong>RSA-SHA256</strong> 进行数字签名。'
            '签名覆盖规范属性与解码后像素数据的 SHA-256，并嵌入图片的 EXIF / XMP 元数据；私钥不随站点发布。'
            '点击任意图片打开预览弹窗，即可在浏览器中依据<a href="assets/wallpapers/public.pem" target="_blank" rel="noopener noreferrer">公钥</a>'
            '与<a href="assets/wallpapers/signatures.json" target="_blank" rel="noopener noreferrer">签名清单</a>实时校验签名，'
            '任何像素篡改都会导致校验失败。</p>'
        )
        label_dir, label_tone, all_n, lb_dl, count_fmt, count_all = (
            '方向', '色调', '全部', '下载轻量高清壁纸', '共 {n} 张', '共 24 张'
        )

    return f'''{intro}

<div class="wp-callout">
  <span class="wp-callout-mark">©</span>
  {callout}
</div>

{note}

{sketch_block}

<div class="wp-gallery" id="wallpaper-gallery" data-wp-gallery data-count-fmt="{E(count_fmt)}">
  <div class="wp-toolbar">
    <div class="wp-filter-group" role="group" aria-label="{E(label_dir)}">
      <span class="wp-filter-label">{E(label_dir)}</span>
      <button type="button" class="wp-filter is-active" data-filter-kind="orientation" data-filter-value="all">{E(all_n)} <em>24</em></button>
      <button type="button" class="wp-filter" data-filter-kind="orientation" data-filter-value="横屏">{E('横屏' if not en else 'Landscape')} <em>12</em></button>
      <button type="button" class="wp-filter" data-filter-kind="orientation" data-filter-value="竖屏">{E('竖屏' if not en else 'Portrait')} <em>12</em></button>
    </div>
    <div class="wp-filter-group" role="group" aria-label="{E(label_tone)}">
      <span class="wp-filter-label">{E(label_tone)}</span>
      <button type="button" class="wp-filter is-active" data-filter-kind="tone" data-filter-value="all">{E(all_n)}</button>
{tone_btns}    </div>
    <span class="wp-count" data-wp-count>{E(count_all)}</span>
  </div>

  <div class="wp-grid" data-wp-grid>
{chr(10).join(cards)}
  </div>
</div>

<div class="wp-lightbox" data-wp-lightbox hidden role="dialog" aria-modal="true" aria-label="{t('壁纸预览', 'Wallpaper preview')}">
  <div class="wp-lightbox-backdrop" data-wp-close></div>
  <button type="button" class="wp-lightbox-btn wp-lightbox-prev" data-wp-prev aria-label="{t('上一张', 'Previous')}">&#8249;</button>
  <div class="wp-lightbox-stage">
    <img data-wp-lightbox-img src="" alt="">
    <div class="wp-lightbox-bar">
      <div class="wp-lightbox-meta"><strong data-wp-lightbox-title></strong><small data-wp-lightbox-info></small><small class="wp-sig-status" data-wp-sig-status></small></div>
      <a class="wp-download" data-wp-lightbox-download href="#" download data-no-confirm>{E(lb_dl)}</a>
    </div>
  </div>
  <button type="button" class="wp-lightbox-btn wp-lightbox-next" data-wp-next aria-label="{t('下一张', 'Next')}">&#8250;</button>
  <button type="button" class="wp-lightbox-close" data-wp-close aria-label="{t('关闭预览', 'Close preview')}">&#215;</button>
</div>

<h2>{fmt_h2}</h2>
<p>{fmt_intro}</p>
<ul>
  {fmt_list}
</ul>
<p>{fmt_end}</p>

<h2>{sig_h2}</h2>
{sig_body}
'''


def main():
    os.makedirs(WEBP_DIR, exist_ok=True)
    os.makedirs(DL_DIR, exist_ok=True)
    os.makedirs(SKETCH_DIR, exist_ok=True)
    posts_only = '--posts-only' in sys.argv
    if posts_only:
        manifest = json.load(open(os.path.join(WP_DIR, 'manifest.json'), encoding='utf-8'))
        for code, path in [('ch', 'content/posts/ch/wallpapers.html'), ('en', 'content/posts/en/wallpapers-en.html')]:
            with open(os.path.join(ROOT, path), 'w', encoding='utf-8', newline='\n') as f:
                f.write(build_post(manifest, code))
            print('written', path)
        return

    all_files = glob.glob(os.path.join(DOWNLOADS, '*webwxgetmsgimg*'))
    build_sketch(all_files)
    manifest = []

    for num, msgid, name, name_en, tone, orientation in WALLPAPERS:
        matches = [p for p in all_files if f'MsgID={msgid}&' in os.path.basename(p)]
        if not matches:
            raise FileNotFoundError(f'找不到 MsgID={msgid} 的壁纸文件')
        img = Image.open(matches[0]).convert('RGB')
        w, h = img.size

        base = f'壁纸-{num:02d}-{name}'
        webp_name = base + '.webp'
        jpg_name = base + '-轻量高清.jpg'
        webp_path = os.path.join(WEBP_DIR, webp_name)
        jpg_path = os.path.join(DL_DIR, jpg_name)

        item = {
            'id': num, 'name': name, 'title': base,
            'titleEn': f'Wallpaper-{num:02d} {name_en}',
            'tone': tone, 'orientation': orientation,
            'width': w, 'height': h,
            'webp': 'assets/wallpapers/webp/' + webp_name,
            'download': 'assets/wallpapers/download/' + jpg_name,
            'author': AUTHOR, 'creation': CREATION_ZH, 'creationEn': CREATION_EN,
            'license': LICENSE_ZH, 'licenseEn': LICENSE_EN,
        }

        # 展示：WebP 全分辨率 + 版权水印 + EXIF/XMP
        shown = stamp_watermark(img)
        shown.save(webp_path, 'WEBP', quality=84, method=6, exif=exif_for(item), xmp=xmp_for(item))
        # 下载：全分辨率轻量高清 JPG + EXIF/XMP（无水印）
        img.save(jpg_path, 'JPEG', quality=86, optimize=True, progressive=True,
                 subsampling=0, exif=exif_for(item))
        inject_jpeg_xmp(jpg_path, xmp_for(item))

        item['webpSize'] = os.path.getsize(webp_path)
        item['jpgSize'] = os.path.getsize(jpg_path)
        manifest.append(item)
        print(f'{num:02d} {base}: {w}x{h}  webp {item["webpSize"]//1024}KB  jpg {item["jpgSize"]//1024}KB')

    with open(os.path.join(WP_DIR, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    write_license()
    for code, path in [('ch', 'content/posts/ch/wallpapers.html'), ('en', 'content/posts/en/wallpapers-en.html')]:
        out = os.path.join(ROOT, path)
        with open(out, 'w', encoding='utf-8', newline='\n') as f:
            f.write(build_post(manifest, code))
        print('written', path)
    print('total:', len(manifest))


if __name__ == '__main__':
    main()
