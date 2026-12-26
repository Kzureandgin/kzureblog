#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""为 assets/wallpapers/ 下全部图片写入 RSA-SHA256 数字签名与作者安全信息。

签名对象为「规范化属性 + 像素内容 SHA-256」，与元数据容器无关，
因此写入 EXIF/XMP 后签名依然有效，且任何像素篡改都会导致校验失败。

- 私钥：C:/Users/Administrator/.kzure-signing/wallpaper-private.pem（不随站点发布）
- 公钥：assets/wallpapers/public.pem（随站点发布，供浏览器与脚本验签）
- 清单：assets/wallpapers/signatures.json

用法：python scripts/sign-wallpapers.py
"""

import base64
import glob
import hashlib
import json
import os
import struct
import subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WP_DIR = os.path.join(ROOT, 'assets', 'wallpapers')
PRIVATE_KEY = os.environ.get('KZURE_WP_KEY', 'C:/Users/Administrator/.kzure-signing/wallpaper-private.pem')
PUBLIC_KEY = os.path.join(WP_DIR, 'public.pem')
MANIFEST = os.path.join(WP_DIR, 'manifest.json')
SIG_MANIFEST = os.path.join(WP_DIR, 'signatures.json')
SIGNED_AT = '2026-12-26'

AUTHOR = 'Kzure'
CREATION = 'Hand-drawn base + AI coloring'
LICENSE = 'Non-commercial personal use only; commercial use prohibited'


def canon_payload(title, title_en, width, height, pixel_sha):
    return f'KZURE-WP-V1|{title}|{title_en}|{AUTHOR}|{CREATION}|{LICENSE}|{width}x{height}|{pixel_sha}'


def rsa_sign(payload: str) -> str:
    proc = subprocess.run(
        ['openssl', 'dgst', '-sha256', '-sign', PRIVATE_KEY],
        input=payload.encode('utf-8'), capture_output=True, check=True
    )
    return base64.b64encode(proc.stdout).decode('ascii')


def pixel_hash(path):
    im = Image.open(path).convert('RGB')
    return hashlib.sha256(im.tobytes()).hexdigest(), im.size


def inject_jpeg_xmp(path, xmp):
    with open(path, 'rb') as f:
        data = f.read()
    if not data.startswith(b'\xff\xd8'):
        return
    # 移除已有 XMP APP1 段后重新注入
    start = 2
    out = bytearray(data[:2])
    while start + 4 <= len(data):
        if data[start] != 0xFF:
            break
        marker = data[start + 1]
        if marker == 0xDA:  # SOS
            break
        if marker == 0xE1:
            seg_len = struct.unpack('>H', data[start + 2:start + 4])[0]
            payload = data[start + 4:start + 2 + seg_len]
            if payload.startswith(b'http://ns.adobe.com/xap/1.0/\x00'):
                start += 2 + seg_len
                continue
        seg_len = struct.unpack('>H', data[start + 2:start + 4])[0]
        out.extend(data[start:start + 2 + seg_len])
        start += 2 + seg_len
    payload = b'http://ns.adobe.com/xap/1.0/\x00' + xmp
    seg = b'\xff\xe1' + struct.pack('>H', len(payload) + 2) + payload
    out.extend(seg)
    out.extend(data[start:])
    with open(path, 'wb') as f:
        f.write(out)


def xmp_with_sig(w, sig, pixel_sha):
    esc = lambda s: str(s).replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;').replace('>', '&gt;')
    return (
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        '<rdf:Description rdf:about="" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" '
        'xmlns:xmp="http://ns.adobe.com/xap/1.0/" '
        'xmlns:kzure="https://kzure.blog/ns/wallpaper/1.0/">'
        f'<dc:title><rdf:Alt><rdf:li xml:lang="zh-CN">{esc(w["title"])}</rdf:li>'
        f'<rdf:li xml:lang="en-US">{esc(w["titleEn"])}</rdf:li></rdf:Alt></dc:title>'
        f'<dc:creator><rdf:Seq><rdf:li>{AUTHOR}</rdf:li></rdf:Seq></dc:creator>'
        f'<dc:rights><rdf:Alt><rdf:li xml:lang="zh-CN">禁止商业用途，仅限个人非商用使用</rdf:li>'
        f'<rdf:li xml:lang="en-US">{esc(LICENSE)}</rdf:li></rdf:Alt></dc:rights>'
        f'<xmp:CreatorTool>Kzure Wallpaper Studio</xmp:CreatorTool>'
        f'<kzure:SignatureAlgorithm>RSA-SHA256</kzure:SignatureAlgorithm>'
        f'<kzure:Signature>{esc(sig)}</kzure:Signature>'
        f'<kzure:PixelSHA256>{pixel_sha}</kzure:PixelSHA256>'
        f'<kzure:SignedAt>{SIGNED_AT}</kzure:SignedAt>'
        f'<kzure:PublicKey>assets/wallpapers/public.pem</kzure:PublicKey>'
        '</rdf:Description></rdf:RDF></x:xmpmeta>'
    ).encode('utf-8')


def make_exif(im, sig, pixel_sha, payload):
    ex = im.getexif()
    ex[0x013B] = AUTHOR
    ex[0x8298] = f'Copyright (c) 2026 {AUTHOR}. {LICENSE}. RSA-SHA256 signed.'
    info = {
        'alg': 'RSA-SHA256', 'author': AUTHOR, 'signedAt': SIGNED_AT,
        'signature': sig, 'pixelSha256': pixel_sha,
        'payload': payload, 'publicKey': 'assets/wallpapers/public.pem',
    }
    ex[0x9286] = b'UNICODE\x00' + json.dumps(info, ensure_ascii=False).encode('utf-16-le')
    # Pillow tobytes() 带 'Exif\x00\x00' 前缀（JPEG APP1 用），WebP/裸 TIFF 需去掉
    return ex.tobytes(), ex.tobytes()[6:]


def inject_webp_chunks(path, exif_raw, xmp):
    """直接替换 WebP 的 EXIF / XMP 块，不重新编码像素。"""
    data = open(path, 'rb').read()
    assert data[:4] == b'RIFF' and data[8:12] == b'WEBP'
    body = bytearray()
    p = 12
    while p + 8 <= len(data):
        cc = data[p:p + 4]
        sz = int.from_bytes(data[p + 4:p + 8], 'little')
        chunk = data[p + 8:p + 8 + sz]
        if cc == b'EXIF':
            chunk = exif_raw
        elif cc == b'XMP ':
            chunk = xmp
        body.extend(cc)
        body.extend(len(chunk).to_bytes(4, 'little'))
        body.extend(chunk)
        if len(chunk) % 2:
            body.append(0)
        p += 8 + sz + (sz % 2)
    out = b'RIFF' + (4 + len(body)).to_bytes(4, 'little') + b'WEBP' + bytes(body)
    with open(path, 'wb') as f:
        f.write(out)


def embed(path, w, sig, pixel_sha, payload):
    """把签名与作者安全信息以二进制方式写入，保持像素字节完全不变。"""
    im = Image.open(path)
    exif_full, exif_raw = make_exif(im, sig, pixel_sha, payload)
    xmp = xmp_with_sig(w, sig, pixel_sha)
    if path.lower().endswith('.webp'):
        inject_webp_chunks(path, exif_raw, xmp)
    else:
        # JPEG：替换/注入 EXIF 与 XMP APP1 段，不触碰熵编码数据
        data = open(path, 'rb').read()
        assert data[:2] == b'\xff\xd8'
        out = bytearray(data[:2])
        p = 2
        while p + 4 <= len(data):
            if data[p] != 0xFF:
                break
            marker = data[p + 1]
            if marker == 0xDA:  # SOS，之后为图像数据
                break
            seg_len = struct.unpack('>H', data[p + 2:p + 4])[0]
            seg = data[p:p + 2 + seg_len]
            is_exif = seg[4:10] == b'Exif\x00\x00'
            is_xmp = seg[4:35] == b'http://ns.adobe.com/xap/1.0/\x00'
            if not (is_exif or is_xmp):
                out.extend(seg)
            p += 2 + seg_len
        ex_payload = b'Exif\x00\x00' + exif_raw
        out.extend(b'\xff\xe1' + struct.pack('>H', len(ex_payload) + 2) + ex_payload)
        x_payload = b'http://ns.adobe.com/xap/1.0/\x00' + xmp
        out.extend(b'\xff\xe1' + struct.pack('>H', len(x_payload) + 2) + x_payload)
        out.extend(data[p:])
        with open(path, 'wb') as f:
            f.write(out)


def main():
    if not os.path.exists(PRIVATE_KEY) or not os.path.exists(PUBLIC_KEY):
        raise RuntimeError('缺少密钥：请先生成 RSA 密钥对')
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    by_path = {m['webp']: m for m in manifest}
    by_path.update({m['download']: m for m in manifest})
    sketch = {
        'title': '手绘底图', 'titleEn': 'Original Hand-drawn Base',
        'author': AUTHOR, 'creation': '底图手绘原稿', 'creationEn': 'Original hand-drawn base',
        'license': LICENSE,
    }
    by_path['assets/wallpapers/sketch/手绘底图.webp'] = sketch

    files = sorted(glob.glob(os.path.join(WP_DIR, '**', '*.webp'), recursive=True)) + \
            sorted(glob.glob(os.path.join(WP_DIR, '**', '*.jpg'), recursive=True))
    records = []
    for full in files:
        rel = os.path.relpath(full, ROOT).replace('\\', '/')
        w = by_path.get(rel)
        if not w:
            continue
        pixel_sha, (width, height) = pixel_hash(full)
        title = w['title']
        title_en = w['titleEn']
        payload = canon_payload(title, title_en, width, height, pixel_sha)
        sig = rsa_sign(payload)
        embed(full, w, sig, pixel_sha, payload)
        records.append({
            'file': rel, 'title': title, 'titleEn': title_en,
            'author': AUTHOR, 'algorithm': 'RSA-SHA256',
            'pixelSha256': pixel_sha, 'signature': sig,
            'payload': payload, 'signedAt': SIGNED_AT,
            'publicKey': 'assets/wallpapers/public.pem',
            'license': 'assets/wallpapers/LICENSE.md',
        })
        print('signed', rel)

    out = {
        'algorithm': 'RSA-SHA256', 'author': AUTHOR,
        'signedAt': SIGNED_AT,
        'publicKey': 'assets/wallpapers/public.pem',
        'license': 'assets/wallpapers/LICENSE.md',
        'note': 'signature covers canonical attributes + SHA-256 of decoded RGB pixel data',
        'files': records,
    }
    with open(SIG_MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('signed total:', len(records))


if __name__ == '__main__':
    main()
