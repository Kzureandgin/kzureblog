#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验 assets/wallpapers/ 下全部图片的 RSA-SHA256 数字签名与像素完整性。

用法：python scripts/verify-wallpapers.py
"""

import base64
import hashlib
import json
import os
import subprocess
import tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIG_MANIFEST = os.path.join(ROOT, 'assets', 'wallpapers', 'signatures.json')
PUBLIC_KEY = os.path.join(ROOT, 'assets', 'wallpapers', 'public.pem')


def verify_sig(payload: str, sig_b64: str) -> bool:
    with tempfile.NamedTemporaryFile(delete=False) as sf:
        sf.write(base64.b64decode(sig_b64))
        sig_path = sf.name
    try:
        proc = subprocess.run(
            ['openssl', 'dgst', '-sha256', '-verify', PUBLIC_KEY, '-signature', sig_path],
            input=payload.encode('utf-8'), capture_output=True
        )
        return proc.returncode == 0 and b'Verified OK' in proc.stdout
    finally:
        os.remove(sig_path)


def main():
    data = json.load(open(SIG_MANIFEST, encoding='utf-8'))
    ok = 0
    fail = []
    for rec in data['files']:
        path = os.path.join(ROOT, rec['file'])
        im = Image.open(path).convert('RGB')
        pixel_sha = hashlib.sha256(im.tobytes()).hexdigest()
        w, h = im.size
        payload = rec['payload']
        # 校验 payload 尾部的分辨率与像素哈希与当前文件一致
        parts = payload.split('|')
        info_ok = (parts[-2] == f'{w}x{h}' and parts[-1] == pixel_sha == rec['pixelSha256'])
        sig_ok = verify_sig(payload, rec['signature'])
        if info_ok and sig_ok:
            ok += 1
        else:
            fail.append((rec['file'], {'info': info_ok, 'sig': sig_ok}))
    print(f'verified {ok}/{len(data["files"])}')
    for f, detail in fail:
        print('FAIL', f, detail)
    if fail:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
