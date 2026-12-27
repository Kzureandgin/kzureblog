#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
搜索引擎主动推流（IndexNow / Bing / Yandex / Seznam / Naver / DuckDuckGo）

原理：
- IndexNow 是一次提交、多引擎同步的开放协议，被 Bing、Yandex、Seznam、
  Naver、DuckDuckGo 等采用，无需注册账号，只需在站点根目录放置一个
  <key>.txt 密钥文件，并向 https://api.indexnow.org/indexnow 提交 URL 列表。
- 先解析 sitemap.xml 中的 <loc>，分批（每批 ≤ 10000 条）提交；
- 可选 --baidu-token 通过百度普通收录 API 推送（需先在百度资源平台验证站点并拿到 token）。
  注意：若 CDN 的 robots.txt 封禁 Baiduspider，百度推送不会生效，请先放行。

用法：
    python scripts/push-search-engines.py                  # 用站点默认 key 提交全站 URL
    python scripts/push-search-engines.py --dry-run        # 仅预览将提交的 URL，不发送
    python scripts/push-search-engines.py --only-new       # 只提交最近 7 天 lastmod 的 URL
    python scripts/push-search-engines.py --baidu-token XXX # 同时推送百度普通收录
"""

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITEMAP = os.path.join(ROOT, 'sitemap.xml')
SITE = json.load(open(os.path.join(ROOT, 'data', 'site.json'), encoding='utf-8'))
BASE = SITE.get('url', 'https://cat.codegin.top/').rstrip('/')
HOST = urllib.parse.urlparse(BASE).netloc

SM_NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'


def find_key():
    """在站点根目录查找 <32位十六进制>.txt 形式的 IndexNow 密钥文件"""
    for name in os.listdir(ROOT):
        if re.fullmatch(r'[0-9a-f]{32}\.txt', name):
            return name[:-4], os.path.join(ROOT, name)
    return None, None


def read_sitemap():
    root = ET.parse(SITEMAP).getroot()
    items = []
    for url in root.findall(SM_NS + 'url'):
        loc = url.findtext(SM_NS + 'loc')
        lastmod = url.findtext(SM_NS + 'lastmod') or ''
        if loc:
            items.append((loc.strip(), lastmod.strip()))
    return items


def post_json(url, payload):
    data = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, resp.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode('utf-8', 'replace')
    except Exception as exc:  # network error
        return 0, str(exc)


def push_indexnow(key, urls):
    key_location = f'{BASE}/{key}.txt'
    total_ok = 0
    for i in range(0, len(urls), 10000):
        batch = urls[i:i + 10000]
        status, body = post_json('https://api.indexnow.org/indexnow', {
            'host': HOST,
            'key': key,
            'keyLocation': key_location,
            'urlList': batch
        })
        ok = status in (200, 202)
        total_ok += len(batch) if ok else 0
        print(f'[IndexNow] {len(batch)} 条 -> HTTP {status} '
              f'({"已接收" if ok else "失败"}) {body[:120]}')
    return total_ok


def push_baidu(token, urls):
    api = 'https://ziyuan.baidu.com/linksubmit/url'
    ok = 0
    for u in urls:
        # 百度普通收录使用表单编码
        data = urllib.parse.urlencode({'url': u}).encode('utf-8')
        req = urllib.request.Request(f'{api}?site={urllib.parse.quote(BASE)}', data=data,
                                     headers={
                                         'Content-Type': 'application/x-www-form-urlencoded',
                                         'User-Agent': 'curl/8.0'
                                     }, method='POST')
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                st, body = resp.status, resp.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as exc:
            st, body = exc.code, exc.read().decode('utf-8', 'replace')
        except Exception as exc:
            st, body = 0, str(exc)
        success = st == 200 and ('success' in body or '"is_notified"' in body)
        ok += 1 if success else 0
        print(f'[Baidu] {u} -> HTTP {st} {body[:120]}')
    return ok


def main():
    ap = argparse.ArgumentParser(description='向搜索引擎主动推送 sitemap 中的 URL')
    ap.add_argument('--dry-run', action='store_true', help='仅预览，不实际提交')
    ap.add_argument('--only-new', action='store_true', help='仅提交最近 7 天更新过的 URL')
    ap.add_argument('--baidu-token', default='', help='百度普通收录 token（可选）')
    args = ap.parse_args()

    items = read_sitemap()
    if args.only_new:
        cutoff = (date.today() - timedelta(days=7)).isoformat()
        items = [(u, m) for u, m in items if m >= cutoff]
    urls = [u for u, _ in items]

    key, key_path = find_key()
    print(f'站点：{BASE}  |  IndexNow key：{key or "未找到"}  |  待提交 URL：{len(urls)} 条')
    if args.dry_run:
        for u in urls:
            print('  ', u)
        return

    if not key:
        print('错误：站点根目录缺少 <32位hex>.txt 密钥文件，无法使用 IndexNow。', file=sys.stderr)
        sys.exit(1)

    ok = push_indexnow(key, urls)
    print(f'IndexNow 完成：{ok}/{len(urls)} 条被接收')
    print('说明：IndexNow 会校验 https://' + HOST + f'/{key}.txt 是否可访问，'
          '需确保该密钥文件已部署到线上站点。')

    if args.baidu_token:
        bok = push_baidu(args.baidu_token, urls)
        print(f'百度普通收录完成：{bok}/{len(urls)} 条成功')


if __name__ == '__main__':
    main()
