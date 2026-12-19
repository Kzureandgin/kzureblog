#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成全站文章 SVG 封面（统一模板，纯本地，无外部依赖）。"""

import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'covers')
os.makedirs(OUT, exist_ok=True)

COVERS = {
    'class1-1': ('Apparatus Classification', 'Low & High Voltage Guide', '#c2410c', 'circuit'),
    'class1-2': ('Circuit Breaker', 'Structure & Selection', '#c2410c', 'circuit'),
    'class1-3': ('Circuit Basics', 'Current, Voltage & Components', '#c2410c', 'circuit'),
    'class1-4': ('Series & Parallel', 'Resistors & Simplification', '#c2410c', 'circuit'),
    'class1-5': ('Circuit Analysis', 'Thevenin & Superposition', '#c2410c', 'circuit'),
    'class1-6': ('Fuses', 'Structure & Protection', '#c2410c', 'circuit'),
    'class2-1': ('Semiconductors', 'Diodes & Rectifiers', '#2563eb', 'chip'),
    'class2-2': ('Electronics Formulas', 'Quick Reference', '#2563eb', 'chip'),
    'class2-3': ('Conduction & Cutoff', 'Transistor Switching', '#2563eb', 'chip'),
    'class1-7': ('AC Contactor', 'Structure & Working Principle', '#c2410c', 'circuit'),
    'harry-potter-preview': ('Harry Potter Trailer', 'The World Returns', '#059669', 'pen'),
    'hello-kz': ('Hello, Kzure Lab', 'A Static Blog Is Born', '#059669', 'pen'),
}

ICONS = {
    'circuit': '<circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="6"/><path d="M40 100h120M100 40v120" stroke="currentColor" stroke-width="6"/>',
    'chip': '<rect x="30" y="30" width="140" height="140" rx="12" fill="none" stroke="currentColor" stroke-width="6"/><path d="M70 10v20M130 10v20M70 170v20M130 170v20M10 70h20M10 130h20M170 70h20M170 130h20" stroke="currentColor" stroke-width="6"/>',
    'pen': '<path d="M60 160l20-60 70-70 30 30-70 70z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 160l30-10" stroke="currentColor" stroke-width="6"/>',
}

TEMPLATE = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg-{pid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#faf9f6"/>
      <stop offset="1" stop-color="#f3ead6"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg-{pid})"/>
  <rect x="24" y="24" width="1152" height="582" rx="12" fill="none" stroke="{color}" stroke-opacity="0.18" stroke-width="2"/>
  <g transform="translate(900, 80)" opacity="0.12" fill="{color}">{icon}</g>
  <rect x="80" y="150" width="8" height="100" rx="4" fill="{color}"/>
  <text x="110" y="210" font-family="Arial, sans-serif" font-size="54" font-weight="700" fill="#24231f">{title}</text>
  <text x="110" y="270" font-family="Arial, sans-serif" font-size="28" fill="#5c5950">{subtitle}</text>
  <rect x="80" y="540" width="52" height="52" rx="12" fill="{color}"/>
  <text x="106" y="574" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#ffffff" text-anchor="middle">KZ</text>
  <text x="148" y="574" font-family="Arial, sans-serif" font-size="20" fill="#918d80">Kzure Lab · Electrical &amp; Electronics</text>
</svg>
'''

for pid, (title, subtitle, color, icon) in COVERS.items():
    svg = TEMPLATE.format(pid=pid, title=title, subtitle=subtitle, color=color, icon=ICONS[icon])
    path = os.path.join(OUT, pid + '.svg')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(svg)
    print('created', pid + '.svg', len(svg), 'chars')
