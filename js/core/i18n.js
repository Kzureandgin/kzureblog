/**
 * 国际化（i18n）：中文 / 英文
 * 偏好写入 Cookie（localStorage 兜底），提供 t() 取界面文案、pick() 取数据双语字段。
 */

const COOKIE_KEY = 'kz-lang';
const STORAGE_KEY = 'kz-lang';
const MAX_AGE = 60 * 60 * 24 * 365;

const DICT = {
  zh: {
    'nav.posts': '文章',
    'nav.archive': '归档',
    'nav.tags': '标签',
    'nav.categories': '分类',
    'nav.about': '关于',
    'nav.links': '友情链接',
    'nav.guestbook': '留言板',
    'nav.bookmarks': '网站收藏',
    'nav.search': '搜索',
    'action.search': '搜索',
    'action.theme': '选择主题',
    'action.copy': '复制',
    'action.copied': '已复制',
    'action.readMore': '阅读全文',
    'action.backHome': '返回首页',
    'action.backCategories': '返回分类',
    'action.viewGroup': '查看组合',
    'action.visitNow': '立即跳转',
    'action.view': '查看',
    'action.exit': '返回',
    'ctx.back': '后退',
    'ctx.forward': '前进',
    'ctx.reload': '刷新页面',
    'ctx.copy': '复制选中文字',
    'ctx.copyLink': '复制链接地址',
    'ctx.openLink': '在新标签页打开',
    'ctx.search': '搜索选中文字',
    'ctx.theme': '切换主题',
    'ctx.lang': '切换语言',
    'ctx.top': '返回顶部',
    'ctx.print': '打印页面',
    'ctx.copyImage': '复制图片地址',
    'ctx.openImage': '在新标签页打开图片',
    'ctx.cut': '剪切',
    'ctx.selectAll': '全选',
    'ctx.snapTop': '吸附到顶部',
    'ctx.snapRight': '吸附到右侧',
    'ctx.snapBottom': '吸附到底部',
    'ctx.snapLeft': '吸附到左侧',
    'ctx.combine': '合并任务栏',
    'ctx.split': '拆分任务栏',
    'ctx.merge': '合并到任务栏',
    'ctx.detach': '从任务栏分离',
    'ctx.annotate': '开启/关闭批注',
    'ctx.clearAnnotate': '清空本页批注',
    'ctx.exportPdf': '导出批注 PDF',
    'ctx.selection': '选中文字',
    'ctx.link': '链接',
    'ctx.image': '图片',
    'ctx.input': '输入框',
    'ctx.dock': '任务栏',
    'ctx.annotateBar': '批注栏',
    'ctx.article': '文章',
    'ctx.page': '页面',
    'cookie.title': 'Cookie 与本地存储',
    'cookie.desc': '本站使用 Cookie 与浏览器本地存储来保存主题、语言、批注和留言等偏好。你可以选择允许的范围。',
    'cookie.necessary': '必要',
    'cookie.necessaryDesc': '保存主题、语言等基础偏好，保证网站正常工作。',
    'cookie.prefs': '偏好',
    'cookie.prefsDesc': '保存批注栏位置、显示状态等界面偏好。',
    'cookie.storage': '存储',
    'cookie.storageDesc': '在浏览器中保存留言与批注内容。',
    'cookie.acceptAll': '接受全部',
    'cookie.onlyNecessary': '仅必要',
    'cookie.customize': '自定义',
    'cookie.save': '保存设置',
    'cookie.settings': 'Cookie 设置',
    'confirm.title': '请确认',
    'confirm.ok': '确定',
    'confirm.cancel': '取消',
    'redirect.kicker': '外部链接',
    'redirect.title': '即将离开本站',
    'redirect.desc': '你正在访问外部网站，请确认这是你想去的地方。',
    'redirect.target': '目标网站',
    'redirect.countdown': '{n} 秒后自动跳转',
    'redirect.goNow': '立即访问',
    'redirect.cancel': '取消返回',
    'redirect.invalid': '链接无效',
    'redirect.invalidDesc': '这个外部链接无法识别，请返回后重试。',
    'action.submit': '提交',
    'action.clear': '清空',
    'action.export': '导出',
    'action.import': '导入',
    'label.home': '首页',
    'label.featured': '精选文章',
    'label.related': '相关文章',
    'label.prev': '上一篇',
    'label.next': '下一篇',
    'label.articles': '篇文章',
    'label.minRead': '分钟',
    'label.allArticles': '全部文章',
    'label.selfTest': '自测题',
    'label.answer': '答案',
    'label.categories': '分类',
    'label.tags': '标签',
    'label.date': '日期',
    'label.title': '标题',
    'label.description': '描述',
    'label.name': '名称',
    'label.message': '留言',
    'label.optional': '选填',
    'label.required': '必填',
    'label.empty': '这里还没有内容',
    'label.noResult': '没有找到相关内容',
    'label.loading': '加载中…',
    'label.searching': '搜索中…',
    'label.pagination': '分页',
    'label.drag': '拖动',
    'label.learnMore': '了解更多',
    'label.categoriesWidget': '分类',
    'label.tagsWidget': '标签',
    'label.recentWidget': '最近更新',
    'label.noPosts': '这里还没有文章',
    'label.noContent': '暂无内容',
    'label.videoUnsupported': '您的浏览器不支持视频播放。',
    'label.audioUnsupported': '您的浏览器不支持音频播放。',
    'type.md': '文章',
    'type.html': 'HTML',
    'type.video': '视频',
    'type.music': '音乐',
    'about.title': '关于我',
    'about.skills': '技能栈',
    'about.timeline': '时间线',
    'about.facts': '一些信息',
    'about.contact': '联系我',
    'about.contactDesc': '有想法、建议或只是想打个招呼，欢迎来信。',
    'about.send': '发送邮件',
    'notfound.desc': '你访问的页面不存在，或者已经被移动了。',
    'hero.stat.posts': '篇文章',
    'hero.stat.categories': '个分类',
    'hero.stat.days': '天更新',
    'hero.latest': '最新文章',
    'hero.latestLabel': '最新',
    'page.archive.title': '归档',
    'page.archive.sub': '按时间与月份整理的全部文章',
    'page.categories.title': '分类',
    'page.categories.sub': '共 {n} 个分类，按组合归类浏览',
    'page.tags.title': '标签',
    'page.tags.sub': '通过标签快速找到相关文章',
    'page.search.title': '搜索',
    'page.search.sub': '在全部文章中搜索关键词',
    'page.search.placeholder': '输入关键词，如：断路器、低压、Markdown',
    'page.search.hint': '输入关键词开始搜索',
    'page.search.hintSub': '支持标题、摘要、标签与正文内容',
    'page.search.result': '找到 {n} 篇相关文章',
    'page.search.noResult': '没有找到与「{q}」相关的文章',
    'page.search.tryAnother': '换个关键词试试',
    'search.advanced': '高级搜索',
    'search.category': '分类',
    'search.tag': '标签',
    'search.from': '起始日期',
    'search.to': '结束日期',
    'search.apply': '应用筛选',
    'search.all': '全部',
    'page.links.title': '友情链接',
    'page.links.sub': '一些值得常去的站点',
    'page.links.note': '想交换友链？发邮件到 {email}，附上站点名称、地址与一句话简介即可。',
    'page.guestbook.title': '留言板',
    'page.guestbook.sub': '留下你的想法，一起交流',
    'page.guestbook.hint': '留言仅保存在你的浏览器中，刷新不会丢失，清除浏览器数据后会消失。',
    'page.guestbook.namePlaceholder': '你的名字',
    'page.guestbook.messagePlaceholder': '写下你的留言…',
    'page.guestbook.success': '留言已提交',
    'page.guestbook.emptyName': '请先填写名字',
    'page.guestbook.emptyMessage': '请填写留言内容',
    'page.guestbook.confirmClear': '确定清空所有留言吗？',
    'page.guestbook.importSuccess': '已导入 {n} 条留言',
    'page.guestbook.importFail': '导入失败，请检查文件格式',
    'page.bookmarks.title': '网站收藏',
    'page.bookmarks.sub': '日常喜欢用的网站与工具',
    'page.bookmarks.note': '点击卡片即可在新标签页打开网站。',
    'page.about.title': '关于',
    'page.404.title': '页面走丢了',
    'page.404.sub': '访问的页面不存在',
    'group.other': '其他',
    'group.otherSub': '暂未归入任何组合的分类',
    'group.empty': '这个组合下还没有文章',
    'group.count': '收录 {n} 篇文章',
    'category.count': '共 {n} 篇文章',
    'notFound.post': '文章不存在',
    'notFound.postSub': '没有找到 id 为 {id} 的文章。',
    'notFound.group': '组合不存在',
    'notFound.groupSub': '没有找到「{name}」组合。',
    'footer.note': '用原生 HTML / CSS / JS 构建 · 无服务端 · 内容存于 JSON 与 Markdown',
    'footer.rights': '保留所有权利',
    'translate.title': '翻译此页',
    'translate.toEn': 'View in English',
    'translate.toZh': '查看中文',
    'translate.note': '正文内容为原文，标题与摘要已切换语言。',
    'annotate.title': '文章批注',
    'annotate.pen': '钢笔',
    'annotate.eraser': '橡皮',
    'annotate.highlighter': '荧光笔',
    'annotate.line': '直线',
    'annotate.dashed': '虚线',
    'annotate.board': '下拉白板',
    'annotate.pdf': '导出 PDF',
    'annotate.clear': '清空批注',
    'annotate.closeBoard': '收起白板',
    'annotate.confirmClear': '确定清空本文的全部批注吗？',
    'annotate.cleared': '批注已清空',
    'annotate.exporting': '正在准备 PDF…',
    'annotate.drag': '拖动批注栏；靠近任务栏可自动合并',
    'annotate.merged': '批注已合并到任务栏'
  },
  en: {
    'nav.posts': 'Posts',
    'nav.archive': 'Archive',
    'nav.tags': 'Tags',
    'nav.categories': 'Categories',
    'nav.about': 'About',
    'nav.links': 'Links',
    'nav.guestbook': 'Guestbook',
    'nav.bookmarks': 'Bookmarks',
    'nav.search': 'Search',
    'action.search': 'Search',
    'action.theme': 'Choose theme',
    'action.copy': 'Copy',
    'action.copied': 'Copied',
    'action.readMore': 'Read more',
    'action.backHome': 'Back to home',
    'action.backCategories': 'Back to categories',
    'action.viewGroup': 'View group',
    'action.visitNow': 'Visit Now',
    'action.view': 'View',
    'action.exit': 'Back',
    'ctx.back': 'Back',
    'ctx.forward': 'Forward',
    'ctx.reload': 'Reload page',
    'ctx.copy': 'Copy selection',
    'ctx.copyLink': 'Copy link address',
    'ctx.openLink': 'Open in new tab',
    'ctx.search': 'Search selection',
    'ctx.theme': 'Switch theme',
    'ctx.lang': 'Switch language',
    'ctx.top': 'Back to top',
    'ctx.print': 'Print page',
    'ctx.copyImage': 'Copy image address',
    'ctx.openImage': 'Open image in new tab',
    'ctx.cut': 'Cut',
    'ctx.selectAll': 'Select all',
    'ctx.snapTop': 'Snap to top',
    'ctx.snapRight': 'Snap to right',
    'ctx.snapBottom': 'Snap to bottom',
    'ctx.snapLeft': 'Snap to left',
    'ctx.combine': 'Combine docks',
    'ctx.split': 'Split docks',
    'ctx.merge': 'Merge into dock',
    'ctx.detach': 'Detach from dock',
    'ctx.annotate': 'Toggle annotations',
    'ctx.clearAnnotate': 'Clear annotations',
    'ctx.exportPdf': 'Export annotations PDF',
    'ctx.selection': 'Selection',
    'ctx.link': 'Link',
    'ctx.image': 'Image',
    'ctx.input': 'Input',
    'ctx.dock': 'Taskbar',
    'ctx.annotateBar': 'Annotation bar',
    'ctx.article': 'Article',
    'ctx.page': 'Page',
    'cookie.title': 'Cookies & Local Storage',
    'cookie.desc': 'This site uses cookies and local storage to save preferences such as theme, language, annotations and guestbook entries. You can choose what to allow.',
    'cookie.necessary': 'Necessary',
    'cookie.necessaryDesc': 'Stores basic preferences like theme and language for the site to work.',
    'cookie.prefs': 'Preferences',
    'cookie.prefsDesc': 'Stores interface preferences like annotation bar position and visibility.',
    'cookie.storage': 'Storage',
    'cookie.storageDesc': 'Saves guestbook messages and annotations in your browser.',
    'cookie.acceptAll': 'Accept all',
    'cookie.onlyNecessary': 'Only necessary',
    'cookie.customize': 'Customize',
    'cookie.save': 'Save settings',
    'cookie.settings': 'Cookie settings',
    'confirm.title': 'Please confirm',
    'confirm.ok': 'OK',
    'confirm.cancel': 'Cancel',
    'redirect.kicker': 'External Link',
    'redirect.title': 'Leaving this site',
    'redirect.desc': 'You are about to visit an external website. Please confirm this is where you want to go.',
    'redirect.target': 'Destination',
    'redirect.countdown': 'Redirecting in {n} seconds',
    'redirect.goNow': 'Visit now',
    'redirect.cancel': 'Cancel and go back',
    'redirect.invalid': 'Invalid link',
    'redirect.invalidDesc': 'This external link cannot be recognized. Please go back and try again.',
    'action.submit': 'Submit',
    'action.clear': 'Clear',
    'action.export': 'Export',
    'action.import': 'Import',
    'label.home': 'Home',
    'label.featured': 'Featured Posts',
    'label.related': 'Related Posts',
    'label.prev': 'Previous',
    'label.next': 'Next',
    'label.articles': 'posts',
    'label.minRead': 'min read',
    'label.allArticles': 'All Posts',
    'label.selfTest': 'Self-test',
    'label.answer': 'Answer',
    'label.categories': 'Categories',
    'label.tags': 'Tags',
    'label.date': 'Date',
    'label.title': 'Title',
    'label.description': 'Description',
    'label.name': 'Name',
    'label.message': 'Message',
    'label.optional': 'Optional',
    'label.required': 'Required',
    'label.empty': 'Nothing here yet',
    'label.noResult': 'No results found',
    'label.loading': 'Loading…',
    'label.searching': 'Searching…',
    'label.pagination': 'Pagination',
    'label.drag': 'Drag to move',
    'label.learnMore': 'Learn more',
    'label.categoriesWidget': 'Categories',
    'label.tagsWidget': 'Tags',
    'label.recentWidget': 'Recently Updated',
    'label.noPosts': 'No posts here yet',
    'label.noContent': 'Nothing here',
    'label.videoUnsupported': 'Your browser does not support video playback.',
    'label.audioUnsupported': 'Your browser does not support audio playback.',
    'type.md': 'Post',
    'type.html': 'HTML',
    'type.video': 'Video',
    'type.music': 'Music',
    'about.title': 'About Me',
    'about.skills': 'Skills',
    'about.timeline': 'Timeline',
    'about.facts': 'Some facts',
    'about.contact': 'Contact',
    'about.contactDesc': 'Have ideas, suggestions or just want to say hi? Drop me a line.',
    'about.send': 'Send email',
    'notfound.desc': 'The page you visited does not exist or has been moved.',
    'hero.stat.posts': 'posts',
    'hero.stat.categories': 'categories',
    'hero.stat.days': 'days of updates',
    'hero.latest': 'Latest Post',
    'hero.latestLabel': 'LATEST',
    'page.archive.title': 'Archive',
    'page.archive.sub': 'All posts organized by year and month',
    'page.categories.title': 'Categories',
    'page.categories.sub': '{n} categories, browsed by group',
    'page.tags.title': 'Tags',
    'page.tags.sub': 'Find related posts quickly by tag',
    'page.search.title': 'Search',
    'page.search.sub': 'Search keywords across all posts',
    'page.search.placeholder': 'Enter keywords, e.g. fuse, circuit, Markdown',
    'page.search.hint': 'Enter keywords to start searching',
    'page.search.hintSub': 'Search titles, summaries, tags and content',
    'page.search.result': 'Found {n} related posts',
    'page.search.noResult': 'No posts found for "{q}"',
    'page.search.tryAnother': 'Try another keyword',
    'search.advanced': 'Advanced search',
    'search.category': 'Category',
    'search.tag': 'Tag',
    'search.from': 'From',
    'search.to': 'To',
    'search.apply': 'Apply filters',
    'search.all': 'All',
    'page.links.title': 'Links',
    'page.links.sub': 'Sites worth visiting regularly',
    'page.links.note': 'Want to exchange links? Email {email} with your site name, URL and a one-line intro.',
    'page.guestbook.title': 'Guestbook',
    'page.guestbook.sub': 'Leave your thoughts and let\'s talk',
    'page.guestbook.hint': 'Messages are saved only in your browser. They persist on refresh but disappear if you clear browser data.',
    'page.guestbook.namePlaceholder': 'Your name',
    'page.guestbook.messagePlaceholder': 'Write your message…',
    'page.guestbook.success': 'Message submitted',
    'page.guestbook.emptyName': 'Please enter your name',
    'page.guestbook.emptyMessage': 'Please write a message',
    'page.guestbook.confirmClear': 'Clear all messages?',
    'page.guestbook.importSuccess': 'Imported {n} messages',
    'page.guestbook.importFail': 'Import failed, please check the file format',
    'page.bookmarks.title': 'Bookmarks',
    'page.bookmarks.sub': 'Sites and tools I use every day',
    'page.bookmarks.note': 'Click a card to open the site in a new tab.',
    'page.about.title': 'About',
    'page.404.title': 'Page not found',
    'page.404.sub': 'The page you requested does not exist',
    'group.other': 'Others',
    'group.otherSub': 'Categories not in any group',
    'group.empty': 'No posts in this group yet',
    'group.count': '{n} posts in this group',
    'category.count': '{n} posts',
    'notFound.post': 'Post not found',
    'notFound.postSub': 'No post found with id {id}.',
    'notFound.group': 'Group not found',
    'notFound.groupSub': 'Group "{name}" not found.',
    'footer.note': 'Built with vanilla HTML / CSS / JS · No backend · Content in JSON and Markdown',
    'footer.rights': 'All rights reserved',
    'translate.title': 'Translate this page',
    'translate.toEn': 'View in English',
    'translate.toZh': '查看中文',
    'translate.note': 'Article body is original; titles and summaries follow the selected language.',
    'annotate.title': 'Annotations',
    'annotate.pen': 'Pen',
    'annotate.eraser': 'Eraser',
    'annotate.highlighter': 'Highlighter',
    'annotate.line': 'Line',
    'annotate.dashed': 'Dashed line',
    'annotate.board': 'Drop-down whiteboard',
    'annotate.pdf': 'Export PDF',
    'annotate.clear': 'Clear annotations',
    'annotate.closeBoard': 'Close whiteboard',
    'annotate.confirmClear': 'Clear all annotations on this post?',
    'annotate.cleared': 'Annotations cleared',
    'annotate.exporting': 'Preparing PDF…',
    'annotate.drag': 'Drag the toolbar; drop near the dock to merge',
    'annotate.merged': 'Annotations merged into the dock'
  }
};

let currentLang = 'zh';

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

/** 初始化语言 */
export function initI18n() {
  const saved = readCookie() || readStorage();
  currentLang = saved === 'en' ? 'en' : 'zh';
  applyLang();
}

/** 当前语言 */
export function lang() {
  return currentLang;
}

/** 设置语言 */
export function setLang(next) {
  currentLang = next === 'en' ? 'en' : 'zh';
  writeCookie(currentLang);
  writeStorage(currentLang);
  applyLang();
  return currentLang;
}

/** 切换语言 */
export function toggleLang() {
  return setLang(currentLang === 'zh' ? 'en' : 'zh');
}

function applyLang() {
  const root = document.documentElement;
  root.setAttribute('lang', currentLang === 'zh' ? 'zh-CN' : 'en');
  root.setAttribute('data-lang', currentLang);
}

/** 取界面文案，支持 {key} 占位符替换 */
export function t(key, vars = {}) {
  const dict = DICT[currentLang] || DICT.zh;
  let text = dict[key] ?? DICT.zh[key] ?? key;
  Object.entries(vars).forEach(([k, v]) => {
    text = String(text).replaceAll(`{${k}}`, String(v));
  });
  return text;
}

/** 取数据双语字段：对象有 {titleEn, title} 这类字段时按语言选取 */
export function pick(obj, zhKey = 'name', enKey = null) {
  if (!obj || typeof obj !== 'object') return '';
  const eKey = enKey || `${zhKey}En`;
  const value = currentLang === 'en' ? (obj[eKey] ?? obj[zhKey]) : obj[zhKey];
  return value ?? '';
}
