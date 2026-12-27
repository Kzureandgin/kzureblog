/**
 * 主题管理：白色 / 黑色 / 彩色 / 蓝色
 * 偏好写入 Cookie（localStorage 作为隐私模式兜底）。
 */

const COOKIE_KEY = 'kz-theme';
const STORAGE_KEY = 'kz-theme';
const MAX_AGE = 60 * 60 * 24 * 365;

export const THEME_OPTIONS = [
  { value: 'white', label: '白色', icon: 'sun', hint: '明亮清爽', en: 'White' },
  { value: 'black', label: '黑色', icon: 'moon', hint: '纯黑沉浸', en: 'Black' },
  { value: 'color', label: '彩色', icon: 'palette', hint: '多彩渐变', en: 'Color' },
  { value: 'blue', label: '蓝色', icon: 'droplet', hint: '静谧蓝调', en: 'Blue' }
];

function readCookie() {
  try {
    const part = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE_KEY}=`));
    return part ? decodeURIComponent(part.slice(COOKIE_KEY.length + 1)) : null;
  } catch (_) {
    return null;
  }
}

function writeCookie(value) {
  try {
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(value)}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax`;
  } catch (_) {
    /* ignore */
  }
}

function readStorage() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (_) {
    return null;
  }
}

function writeStorage(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch (_) {
    /* ignore */
  }
}

/** 当前偏好（white / black / color / blue） */
export function currentPref() {
  const attr = document.documentElement.getAttribute('data-theme-pref');
  if (attr) return attr;
  const saved = readCookie() || readStorage();
  const normalized = LEGACY_THEME[saved] || saved;
  return THEME_OPTIONS.some((t) => t.value === normalized) ? normalized : 'white';
}

/** 当前实际生效的主题 */
export function current() {
  return document.documentElement.getAttribute('data-theme') || 'white';
}

/** 把偏好解析为实际主题（四套主题均直接生效） */
export function resolvePref(pref) {
  return LEGACY_THEME[pref] || (THEME_OPTIONS.some((t) => t.value === pref) ? pref : 'white');
}

// 兼容旧主题值
const LEGACY_THEME = {
  auto: 'white',
  light: 'white',
  dark: 'black',
  sepia: 'color'
};

const META_COLOR = {
  white: '#ffffff',
  black: '#000000',
  color: '#fbf9ff',
  blue: '#f2f7ff'
};

function apply(pref) {
  const resolved = resolvePref(pref);
  const root = document.documentElement;
  root.setAttribute('data-theme-pref', resolved);
  root.setAttribute('data-theme', resolved);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', META_COLOR[resolved] || '#ffffff');
  writeCookie(resolved);
  writeStorage(resolved);
  // 同步 WhaleislandUI 的内置主题记录，避免其默认 theme.set() 覆盖四套主题
  try { localStorage.setItem('fansui-theme', resolved); } catch (_) { /* ignore */ }
  refreshThemeMenu();
}

/** 初始化主题 */
export function initTheme() {
  apply(currentPref());
}

/** 设置主题偏好 */
export function setTheme(pref) {
  if (!THEME_OPTIONS.some((t) => t.value === pref)) return currentPref();
  apply(pref);
  return pref;
}

/** 按顺序循环切换 */
export function cycleTheme() {
  const idx = THEME_OPTIONS.findIndex((t) => t.value === currentPref());
  const next = THEME_OPTIONS[(idx + 1) % THEME_OPTIONS.length].value;
  apply(next);
  return next;
}

/** 当前主题对应的图标名 */
export function themeIcon() {
  const pref = currentPref();
  return (THEME_OPTIONS.find((t) => t.value === pref) || THEME_OPTIONS[0]).icon;
}

/** 当前主题的名称 */
export function themeLabel() {
  const pref = currentPref();
  return (THEME_OPTIONS.find((t) => t.value === pref) || THEME_OPTIONS[0]).label;
}

/** 同步主题菜单的选中态 */
export function refreshThemeMenu() {
  const menu = document.getElementById('theme-menu');
  if (!menu) return;
  const pref = currentPref();
  menu.querySelectorAll('[data-theme-option]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeOption === pref);
    btn.setAttribute('aria-checked', String(btn.dataset.themeOption === pref));
  });
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = `${themeIconMarkup()}<span class="theme-current">${themeLabel()}</span>`;
    btn.setAttribute('title', `主题：${themeLabel()}（点击切换）`);
  }
  const dockBtn = document.getElementById('dock-theme');
  if (dockBtn) {
    const svg = themeIconMarkup();
    dockBtn.innerHTML = svg;
    dockBtn.setAttribute('data-tip', `主题：${themeLabel()}`);
    dockBtn.setAttribute('aria-label', `主题：${themeLabel()}`);
  }
}

function themeIconMarkup() {
  // 延迟引入图标，避免循环依赖
  return `<svg class="icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[themeIcon()] || ICONS.clock}</svg>`;
}

const ICONS = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.6-3.2 2 2 0 0 1 1.6-3.2H20a2 2 0 0 0 2-2A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  droplet: '<path d="M12 2.5S6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5Z"/>'
};
