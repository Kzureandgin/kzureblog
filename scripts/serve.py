#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""启动 Kzureblog 本地静态服务（支持中文路径与壁纸资源）。

用法：
    python scripts/serve.py                      # 默认 http://127.0.0.1:8765/
    python scripts/serve.py -p 8080              # 指定端口
    python scripts/serve.py -p 8080 --host 0.0.0.0  # 允许局域网访问

按 Ctrl+C 停止。
"""

import argparse
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        sys.stderr.write('[%s] %s\n' % (self.log_date_time_string(), fmt % args))


def main():
    parser = argparse.ArgumentParser(description='Kzureblog 本地静态服务')
    parser.add_argument('-p', '--port', type=int, default=8765, help='端口（默认 8765）')
    parser.add_argument('--host', default='127.0.0.1', help='绑定地址（默认 127.0.0.1）')
    args = parser.parse_args()

    handler = functools.partial(QuietHandler, directory=ROOT)
    server = http.server.ThreadingHTTPServer((args.host, args.port), handler)
    print(f'Kzureblog 服务已启动：http://{args.host}:{args.port}/')
    print('按 Ctrl+C 停止')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
