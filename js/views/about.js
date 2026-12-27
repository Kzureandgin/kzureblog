/**
 * 关于视图：WhaleislandUI 数据仪表盘（纯色、无渐变）
 * 站点概览 / 文章分析 / 分类与标签分布 / 最近文章 / 快捷入口 / 个人档案
 * 尽可能为每一项加上超链接，直达对应页面。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';
import { openCookieSettings } from '../ui/cookie-consent.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);
const iso = (d) => String(d || '').split('-').map((x) => x.padStart(2, '0')).join('-');

export function renderAbout() {
  const data = store.about || {};
  const intro = data.intro || {};
  const site = store.site || {};
  const posts = store.posts || [];
  const paraKey = lang() === 'en' ? 'paragraphsEn' : 'paragraphs';
  const paragraphs = (intro[paraKey] || intro.paragraphs || [])
    .map((p) => `<p>${escapeHtml(p)}</p>`).join('');

  // ---- 数据分析 ----
  const total = posts.length;
  const catStats = store.categoryStats().filter((c) => c.count > 0);
  const tagStats = store.tagStats();
  const typeCount = {};
  posts.forEach((p) => { typeCount[p.type || 'md'] = (typeCount[p.type || 'md'] || 0) + 1; });
  const dateSorted = [...posts].sort((a, b) => iso(b.date).localeCompare(iso(a.date)));
  const firstDate = dateSorted[dateSorted.length - 1]?.date || '';
  const lastDate = dateSorted[0]?.date || '';
  const days = firstDate && lastDate
    ? Math.max(1, Math.round((Date.parse(iso(lastDate)) - Date.parse(iso(firstDate))) / 86400000) + 1)
    : 1;
  const maxCat = Math.max(1, ...catStats.map((c) => c.count));
  const maxTag = Math.max(1, ...tagStats.slice(0, 12).map((t) => t.count));
  const totalTags = tagStats.reduce((s, t) => s + t.count, 0);

  // 分类分布（带占比条，链接到分类页）
  const catRows = catStats.map((c) => {
    const pct = Math.round((c.count / total) * 100);
    const bar = Math.round((c.count / maxCat) * 100);
    return `
      <a class="dash-bar-row" href="category.html?name=${encodeURIComponent(c.name)}">
        <span class="dash-bar-label">${escapeHtml(pick(c, 'name', 'nameEn'))}</span>
        <span class="dash-bar-track"><span class="dash-bar-fill" style="width:${bar}%"></span></span>
        <span class="dash-bar-num">${c.count} <small>${pct}%</small></span>
      </a>`;
  }).join('');

  // 标签分布（链接到标签页）
  const tagRows = tagStats.slice(0, 12).map((tg) => {
    const bar = Math.round((tg.count / maxTag) * 100);
    return `
      <a class="dash-bar-row" href="tag.html?name=${encodeURIComponent(tg.name)}">
        <span class="dash-bar-label">${escapeHtml(pick(tg, 'name', 'nameEn'))}</span>
        <span class="dash-bar-track"><span class="dash-bar-fill dash-bar-fill-alt" style="width:${bar}%"></span></span>
        <span class="dash-bar-num">${tg.count}</span>
      </a>`;
  }).join('');

  // 文章类型分布
  const typeName = { md: L('文章', 'Posts'), html: 'HTML', video: L('视频', 'Video'), music: L('音乐', 'Music') };
  const typeRows = Object.entries(typeCount).map(([k, v]) => `
    <div class="dash-kv">
      <span>${escapeHtml(typeName[k] || k)}</span>
      <strong>${v} <small>${Math.round((v / total) * 100)}%</small></strong>
    </div>`).join('');

  // 最近文章（链接到文章页）
  const recentRows = dateSorted.slice(0, 8).map((p) => `
    <a class="dash-post-row" href="post.html?id=${encodeURIComponent(p.id)}">
      <span class="dash-post-title">${escapeHtml(pick(p, 'title', 'titleEn'))}</span>
      <span class="dash-post-meta">${escapeHtml((p.categories || [])[0] || '')} · ${escapeHtml(p.date)}</span>
    </a>`).join('');

  // 关键指标（全部可点击）
  const stats = [
    { icon: 'file-text', value: total, label: L('篇文章', 'Posts'), href: 'archive.html' },
    { icon: 'grid', value: catStats.length, label: L('个分类', 'Categories'), href: 'categories.html' },
    { icon: 'tag', value: tagStats.length, label: L('个标签', 'Tags'), href: 'tags.html' },
    { icon: 'layers', value: totalTags, label: L('次标签引用', 'Tag uses'), href: 'tags.html' },
    { icon: 'calendar', value: days, label: L('天写作跨度', 'Days span'), href: 'archive.html' },
    { icon: 'bookmark', value: site.since || 2021, label: L('年建站', 'Since'), href: 'index.html' }
  ].map((s) => `
    <a class="dash-stat glass-surface" href="${s.href}">
      <span class="dash-stat-icon">${icon(s.icon, 18)}</span>
      <strong class="dash-stat-value">${escapeHtml(String(s.value))}</strong>
      <span class="dash-stat-label">${escapeHtml(s.label)}</span>
    </a>`).join('');

  // 快捷入口（直达全站各处）
  const navLinks = [
    { icon: 'file-text', label: t('nav.posts'), href: 'index.html' },
    { icon: 'archive', label: t('nav.archive'), href: 'archive.html' },
    { icon: 'grid', label: t('nav.categories'), href: 'categories.html' },
    { icon: 'tag', label: t('nav.tags'), href: 'tags.html' },
    { icon: 'search', label: t('nav.search'), modal: 'search' },
    { icon: 'link', label: t('nav.links'), href: 'links.html' },
    { icon: 'bookmark', label: t('nav.bookmarks'), href: 'bookmarks.html' },
    { icon: 'pen', label: t('nav.guestbook'), href: 'guestbook.html' },
    { icon: 'image', label: L('壁纸', 'Wallpapers'), href: 'post.html?id=wallpapers' },
    { icon: 'info', label: L('站点说明', 'Site Info'), href: 'site-info.html' }
  ].map((n) => `
    <a class="dash-nav-link" ${n.modal ? 'data-open-search' : 'href="' + n.href + '"'}>
      ${icon(n.icon, 16)}<span>${escapeHtml(n.label)}</span>
    </a>`).join('');

  const facts = (data.facts || []).map((fact) => {
    const val = pick(fact, 'value', 'valueEn');
    const isMail = String(fact.label).includes('邮箱') || String(val).includes('@');
    return `
      <div class="dash-fact">
        <span class="dash-fact-label">${escapeHtml(pick(fact, 'label', 'labelEn'))}</span>
        ${isMail
          ? `<a class="dash-fact-value" href="mailto:${escapeHtml(val)}">${escapeHtml(val)}</a>`
          : `<strong class="dash-fact-value">${escapeHtml(val)}</strong>`}
      </div>`;
  }).join('');

  const skills = (data.skills || []).map((skill) => `
    <div class="dash-skill">
      <div class="dash-skill-head">
        <span>${escapeHtml(pick(skill, 'name', 'nameEn'))}</span>
        <span class="dash-skill-pct">${Number(skill.level) || 0}%</span>
      </div>
      <div class="dash-skill-bar"><span style="width:${Number(skill.level) || 0}%"></span></div>
    </div>`).join('');

  const timeline = (data.timeline || []).map((item) => `
    <div class="dash-timeline-item">
      <time>${escapeHtml(item.date)}</time>
      <div>
        <h3>${escapeHtml(pick(item, 'title', 'titleEn'))}</h3>
        <p>${escapeHtml(pick(item, 'desc', 'descEn'))}</p>
      </div>
    </div>`).join('');

  const emailFact = (data.facts || []).find((fact) => String(fact.label).includes('邮箱'));
  const email = site.email || emailFact?.value || '';

  setMain(`
    ${pageHeader(t('page.about.title'), `${t('about.title')} — ${site.name || ''}`, 'user')}
    <div class="dash-page">
      <!-- 身份横幅（纯色，无渐变） -->
      <section class="dash-hero glass-surface">
        <div class="dash-avatar">KZ</div>
        <div class="dash-hero-main">
          <div class="dash-hero-head">
            <h2>${escapeHtml(pick(intro, 'title', 'titleEn') || t('about.title'))}</h2>
            <span class="dash-status"><i class="status-dot"></i>${escapeHtml(L('在线', 'Available'))}</span>
          </div>
          <p class="dash-hero-sub">${escapeHtml(pick(site, 'subtitle', 'subtitleEn'))}</p>
          ${email ? `<a class="dash-hero-mail" href="mailto:${escapeHtml(email)}">${icon('mail', 15)}${escapeHtml(email)}</a>` : ''}
        </div>
      </section>

      <!-- 关键指标：全部可点击跳转 -->
      <section class="dash-stats" aria-label="${escapeHtml(L('站点概览', 'Overview'))}">
        ${stats}
      </section>

      <div class="dash-grid">
        <section class="dash-card glass-surface dash-card-wide">
          <h3 class="dash-card-title">${icon('file-text', 17)}${L('文章分析', 'Article Analytics')}</h3>
          <div class="dash-kv-grid">
            <div class="dash-kv"><span>${L('首篇文章', 'First post')}</span><strong>${escapeHtml(firstDate || '-')}</strong></div>
            <div class="dash-kv"><span>${L('最近更新', 'Last update')}</span><strong>${escapeHtml(lastDate || '-')}</strong></div>
            <div class="dash-kv"><span>${L('日均产出', 'Posts / active day')}</span><strong>${(total / days).toFixed(2)}</strong></div>
            <div class="dash-kv"><span>${L('分类覆盖', 'Categories used')}</span><strong>${catStats.length} / ${store.categories.length}</strong></div>
          </div>
          <div class="dash-subhead">${L('内容类型', 'Content types')}</div>
          <div class="dash-kv-grid">${typeRows}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('grid', 17)}${t('page.categories.title')}</h3>
          <div class="dash-bars">${catRows}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('tag', 17)}${t('page.tags.title')} <small class="dash-card-more"><a href="tags.html">${L('查看全部', 'View all')} →</a></small></h3>
          <div class="dash-bars">${tagRows}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('clock', 17)}${L('最近文章', 'Recent Posts')} <small class="dash-card-more"><a href="archive.html">${L('归档', 'Archive')} →</a></small></h3>
          <div class="dash-posts">${recentRows}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('link', 17)}${L('快捷入口', 'Quick Links')}</h3>
          <div class="dash-nav-grid">${navLinks}</div>
        </section>

        <section class="dash-card glass-surface dash-card-wide">
          <h3 class="dash-card-title">${icon('file-text', 17)}${t('about.title')}</h3>
          <div class="dash-intro">${paragraphs}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('target', 17)}${t('about.skills')}</h3>
          <div class="dash-skills">${skills}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('clock', 17)}${t('about.timeline')}</h3>
          <div class="dash-timeline">${timeline}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('info', 17)}${t('about.facts')}</h3>
          <div class="dash-facts">${facts}</div>
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('mail', 17)}${t('about.contact')}</h3>
          <p class="dash-contact-desc">${t('about.contactDesc')}</p>
          ${email ? `<a class="btn btn-primary btn-sm" href="mailto:${escapeHtml(email)}">${icon('mail', 15)}${t('about.send')}</a>` : ''}
        </section>

        <section class="dash-card glass-surface">
          <h3 class="dash-card-title">${icon('info', 17)}${L('站点说明与隐私', 'Site Info & Privacy')}</h3>
          <p class="dash-contact-desc">${L('查看站点说明、Cookie 详细说明与隐私政策。', 'Read the site info, detailed cookie policy and privacy policy.')}</p>
          <div class="dash-nav-grid">
            <a class="dash-nav-link" href="site-info.html">${icon('info', 16)}<span>${L('站点说明', 'Site Info')}</span></a>
            <a class="dash-nav-link" href="site-info.html#cookie">${icon('palette', 16)}<span>${L('Cookie 详细', 'Cookie Details')}</span></a>
            <a class="dash-nav-link" href="site-info.html#privacy">${icon('book', 16)}<span>${L('隐私政策', 'Privacy Policy')}</span></a>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="about-cookie-settings" style="margin-top:14px">${icon('palette', 15)}${t('cookie.settings')}</button>
        </section>
      </div>
    </div>
  `);

  const settingsBtn = document.getElementById('about-cookie-settings');
  if (settingsBtn) settingsBtn.addEventListener('click', openCookieSettings);
}
