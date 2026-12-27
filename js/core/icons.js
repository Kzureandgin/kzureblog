/**
 * 矢量图标库
 * 全站图标均为内联 SVG，无字体图标、无表情符号。
 * 颜色统一继承 currentColor，主题切换时自动适配。
 */

const paths = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6.5h5V21"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8"/><path d="M10 12h4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  tag: '<path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.6A5.2 5.2 0 0 0 18.9 4 4.8 4.8 0 0 0 18.8.5S17.7.1 15 2a13 13 0 0 0-7 0C5.3.1 4.2.5 4.2.5A4.8 4.8 0 0 0 4.1 4a5.2 5.2 0 0 0-1.4 3.6c0 5 3 6.3 6.1 6.6A3.4 3.4 0 0 0 7.9 17v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  rss: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1.4" fill="currentColor" stroke="none"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  'arrow-up': '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18h1.2a2 2 0 0 0 1.6-3.2 2 2 0 0 1 1.6-3.2H20a2 2 0 0 0 2-2A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  pen: '<path d="m15 5 4 4L8 20H4v-4L15 5Z"/><path d="m13 7 4 4"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',
  bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  music: '<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
  video: '<rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-6 6-2-2-5 5"/>',
  droplet: '<path d="M12 2.5S6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5Z"/>',
  play: '<path d="M8 5.2v13.6a1 1 0 0 0 1.52.85l10.8-6.8a1 1 0 0 0 0-1.7L9.52 4.35A1 1 0 0 0 8 5.2Z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
  skipBack: '<path d="M6 5v14" stroke-width="2"/><path d="M18.5 5.6v12.8a1 1 0 0 1-1.54.84L8.2 12.84a1 1 0 0 1 0-1.68l8.76-6.4a1 1 0 0 1 1.54.84Z" fill="currentColor" stroke="none"/>',
  skipForward: '<path d="M18 5v14" stroke-width="2"/><path d="M5.5 5.6v12.8a1 1 0 0 0 1.54.84l8.76-6.4a1 1 0 0 0 0-1.68l-8.76-6.4a1 1 0 0 0-1.54.84Z" fill="currentColor" stroke="none"/>',
  'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  hash: '<path d="M5 9h14M4 15h14M11 3 7 21M18 3l-4 18"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  quote: '<path d="M7 17H4a2 2 0 0 1-2-2v-3a5 5 0 0 1 5-5M18 17h-3a2 2 0 0 1-2-2v-3a5 5 0 0 1 5-5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5M3 17l9 5 9-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  spinner: '<path d="M12 3a9 9 0 1 0 9 9"/>',
  eraser: '<path d="m7 21-4-4a2 2 0 0 1 0-2.8L14 3.2a2 2 0 0 1 2.8 0l4 4a2 2 0 0 1 0 2.8L11 21H7Z"/><path d="M22 21H9"/><path d="m7 7 8 8"/>',
  highlighter: '<path d="m4 20 5-1L20 8a2 2 0 0 0-3-3L6 16l-2 4Z"/><path d="M14 6l4 4"/><path d="M3 22h18"/>',
  line: '<path d="M4 20 20 4"/><circle cx="4" cy="20" r="1.2"/><circle cx="20" cy="4" r="1.2"/>',
  dashed: '<path d="M3 20 7 16M10 13l4-4M17 6l3-3"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 13.5 6.6 4M15.3 6.5l-6.6 4"/>',
  weibo: '<path d="M10.5 19c-4.1 0-7.5-2.3-7.5-5.2S6.4 8.6 10.5 8.6c1 0 1.9.2 2.7.5"/><path d="M18.7 8.4c.8.6 1.3 1.4 1.3 2.3 0 1.9-2.2 3.4-4.9 3.4s-4.9-1.5-4.9-3.4 2.2-3.4 4.9-3.4c.6 0 1.1.1 1.6.3"/><circle cx="15.1" cy="10.7" r=".9" fill="currentColor" stroke="none"/><path d="M16.5 4.2a5 5 0 0 1 4 4M15.6 6a2.8 2.8 0 0 1 2.2 2.2"/>',
  wechat: '<path d="M9 4C5.1 4 2 6.6 2 9.8c0 1.7.9 3.2 2.4 4.3L4 17l2.9-1.4c.7.2 1.4.3 2.1.3.3 0 .6 0 .9-.1"/><path d="M22 14.2c0-2.9-2.8-5.2-6.2-5.2S9.6 11.3 9.6 14.2s2.8 5.2 6.2 5.2c.7 0 1.4-.1 2-.3l2.6 1.3-.6-2.1c1.4-.9 2.2-2.4 2.2-3.9Z"/><circle cx="7" cy="9" r=".7" fill="currentColor" stroke="none"/><circle cx="10.5" cy="9" r=".7" fill="currentColor" stroke="none"/><circle cx="13.5" cy="14" r=".7" fill="currentColor" stroke="none"/><circle cx="17" cy="14" r=".7" fill="currentColor" stroke="none"/>',
  qq: '<path d="M12 3c-3.3 0-6 2.5-6 5.6 0 1.4.5 2.7 1.4 3.7-.4 1.2-1.4 2.4-1.4 3.6 0 2.4 2.7 4.1 6 4.1s6-1.7 6-4.1c0-1.2-1-2.4-1.4-3.6.9-1 1.4-2.3 1.4-3.7C18 5.5 15.3 3 12 3Z"/><path d="M9.5 8.5h.01M14.5 8.5h.01M10.5 11.5c.4.4 2.6.4 3 0"/>',
  x: '<path d="M4 4l6.5 8.4L4.3 20h2.2l5-5.8L15.6 20H20l-6.8-8.8L19.3 4h-2.2l-4.6 5.3L8.4 4H4Z"/>'
};

/**
 * 返回一个内联 SVG 图标字符串
 * @param {string} name 图标名
 * @param {number} size 尺寸（px）
 * @param {string} className 附加类名
 */
export function icon(name, size = 20, className = '') {
  const inner = paths[name] || paths.info;
  return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
}

export const iconNames = Object.keys(paths);
