/**
 * 站点说明视图：站点说明 / Cookie 详细说明 / 隐私政策
 * 纯色仪表盘，无渐变；从「关于」与页脚进入。
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader, breadcrumb } from '../ui/components.js';
import { openCookieSettings } from '../ui/cookie-consent.js';

const L = (zh, en) => (lang() === 'en' ? en : zh);

export function renderSiteInfo() {
  const site = store.site || {};
  const email = site.email || 'chzurelab@outlook.com';
  const year = new Date().getFullYear();

  const quickLinks = [
    { icon: 'user', label: t('nav.about'), href: 'about.html' },
    { icon: 'archive', label: t('nav.archive'), href: 'archive.html' },
    { icon: 'grid', label: t('nav.categories'), href: 'categories.html' },
    { icon: 'tag', label: t('nav.tags'), href: 'tags.html' },
    { icon: 'pen', label: t('nav.guestbook'), href: 'guestbook.html' },
    { icon: 'link', label: t('nav.links'), href: 'links.html' },
    { icon: 'bookmark', label: t('nav.bookmarks'), href: 'bookmarks.html' },
    { icon: 'file-text', label: 'LICENSE', href: 'LICENSE' }
  ].map((n) => `
    <a class="dash-nav-link" href="${n.href}">${icon(n.icon, 16)}<span>${escapeHtml(n.label)}</span></a>`).join('');

  setMain(`
    ${breadcrumb([
      { label: t('label.home'), href: 'index.html' },
      { label: t('nav.about'), href: 'about.html' },
      { label: L('站点说明', 'Site Info') }
    ])}
    ${pageHeader(L('站点说明', 'Site Info'), L('关于本站、Cookie 与隐私政策', 'About this site, cookies and privacy policy'), 'info')}

    <div class="dash-page">
      <!-- 站点简介 -->
      <section class="dash-card glass-surface dash-card-wide">
        <h3 class="dash-card-title">${icon('info', 17)}${L('站点说明', 'About This Site')}</h3>
        <div class="dash-prose">
          <p>${L(
            `${escapeHtml(site.name || 'Kzureblog')} 是 Kzure 的个人技术博客，以纯静态方式构建，无服务端、无账号体系、无第三方统计脚本。内容涵盖电气控制、低压电器、前端开发与独立建站的学习笔记，以及个人创作的壁纸作品。`,
            `${escapeHtml(site.name || 'Kzureblog')} is Kzure's personal tech blog, built as a pure static site with no backend, no accounts and no third-party analytics. It covers electrical control, low-voltage apparatus, frontend development, indie web building, and original wallpapers.`
          )}</p>
          <p>${L(
            '文章数据存于 JSON 与 Markdown，图片与壁纸随站点静态托管。壁纸底图为 Kzure 手绘、AI 辅助上色，并附有数字签名，遵循独立的非商业个人使用协议；站点源代码遵循 MIT 协议。',
            'Posts are stored in JSON and Markdown; images and wallpapers are statically hosted. Wallpapers are hand-drawn by Kzure and AI-colored, carry digital signatures, and follow a separate non-commercial personal-use license; site source code is under the MIT License.'
          )}</p>
          <h4>${L('联系方式', 'Contact')}</h4>
          <p>${L('如有疑问、建议或版权相关事宜，请通过邮件联系：', 'For questions, suggestions or copyright matters, please email: ')}<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
        </div>
      </section>

      <!-- Cookie 详细说明 -->
      <section class="dash-card glass-surface dash-card-wide" id="cookie">
        <h3 class="dash-card-title">${icon('palette', 17)}${t('cookie.title')} <small class="dash-card-more"><button type="button" class="dash-inline-btn" id="siteinfo-cookie-settings">${t('cookie.settings')} →</button></small></h3>
        <div class="dash-prose">
          <p>${t('cookie.desc')}</p>
          <h4>${L('使用类别与存储明细', 'Categories & Storage Details')}</h4>
          <div class="dash-kv-grid">
            <div class="dash-kv"><span>${t('cookie.necessary')}</span><strong>kz-theme</strong></div>
            <div class="dash-kv"><span>${t('cookie.necessary')}</span><strong>kz-lang</strong></div>
            <div class="dash-kv"><span>${t('cookie.prefs')}</span><strong>kz-dock-state</strong></div>
            <div class="dash-kv"><span>${t('cookie.prefs')}</span><strong>kzureblog-dock</strong></div>
            <div class="dash-kv"><span>${t('cookie.storage')}</span><strong>kz-guestbook</strong></div>
            <div class="dash-kv"><span>${t('cookie.storage')}</span><strong>kz-annotate</strong></div>
          </div>
          <ul>
            <li><strong>${t('cookie.necessary')}</strong>：${t('cookie.necessaryDesc')} ${L('对应 Cookie kz-theme、kz-lang 及 WhaleislandUI 的 fansui-theme，用于记住主题与语言。', 'Uses cookies kz-theme, kz-lang and WhaleislandUI fansui-theme to remember theme and language.')}</li>
            <li><strong>${t('cookie.prefs')}</strong>：${t('cookie.prefsDesc')} ${L('任务栏位置、批注栏状态保存在 localStorage。', 'Dock position and annotation bar state are saved in localStorage.')}</li>
            <li><strong>${t('cookie.storage')}</strong>：${t('cookie.storageDesc')} ${L('留言与批注仅存于你本机浏览器，不会上传服务器。', 'Messages and annotations stay in your own browser and are never uploaded.')}</li>
          </ul>
          <h4>${L('第三方 Cookie', 'Third-party Cookies')}</h4>
          <p>${L(
            '本站不设置第三方 Cookie，不使用 Google Analytics 等追踪服务。代码依赖的 WhaleislandUI 资源已本地化托管在 assets/vendor/，不会向外部 CDN 发送你的浏览信息。',
            'This site sets no third-party cookies and uses no tracking services such as Google Analytics. The WhaleislandUI dependency is vendored locally under assets/vendor/, so no browsing data is sent to external CDNs.'
          )}</p>
          <h4>${L('如何管理', 'How to Manage')}</h4>
          <p>${L(
            '你可以随时点击上方「Cookie 设置」调整允许范围，或通过浏览器设置清除本站 Cookie 与本地存储。仅选择「必要」时，站点仍可正常阅读。',
            'You can adjust allowed categories at any time via "Cookie settings" above, or clear this site\'s cookies and local storage in your browser. Choosing "Only necessary" still keeps the site fully readable.'
          )}</p>
        </div>
      </section>

      <!-- 隐私政策 -->
      <section class="dash-card glass-surface dash-card-wide" id="privacy">
        <h3 class="dash-card-title">${icon('book', 17)}${L('隐私政策', 'Privacy Policy')}</h3>
        <div class="dash-prose">
          <p>${L(`生效日期：2026 年 12 月 · 适用范围：${escapeHtml(site.name || 'Kzureblog')} 全部页面`, `Effective: December 2026 · Applies to all pages of ${escapeHtml(site.name || 'Kzureblog')}`)}</p>
          <h4>1. ${L('数据收集', 'Data Collection')}</h4>
          <p>${L(
            '本站为纯静态站点，不设服务器、不收集姓名、手机号、IP 地址等个人身份信息，不要求注册登录。你在留言板与批注中输入的内容仅保存在你自己浏览器的本地存储中，可随时清除，站长无法读取。',
            'This is a static site with no backend. It does not collect personal identifiers such as names, phone numbers or IP addresses, and requires no registration. Anything you type in the guestbook or annotations is stored only in your own browser and can be cleared at any time; the owner cannot read it.'
          )}</p>
          <h4>2. ${L('本地存储与 Cookie', 'Local Storage & Cookies')}</h4>
          <p>${L(
            '仅使用上表列出的必要键保存主题、语言与界面偏好，详见「Cookie 与本地存储」。不含广告、追踪或跨站标识。',
            'Only the necessary keys listed above are used to save theme, language and interface preferences; see "Cookies & Local Storage". No advertising, tracking or cross-site identifiers are used.'
          )}</p>
          <h4>3. ${L('外部链接', 'External Links')}</h4>
          <p>${L(
            '友情链接与网站收藏中的外部站点由各自运营者提供隐私政策。点击外链前会有确认提示，离开本站即不受本政策约束。',
            'External sites listed under Links and Bookmarks have their own privacy policies. A confirmation prompt appears before leaving; once you leave this site, this policy no longer applies.'
          )}</p>
          <h4>4. ${L('版权与图片使用', 'Copyright & Image Use')}</h4>
          <p>${L(
            '站点文字与源代码分别遵循对应协议；壁纸图片（含手绘底图）禁止商业用途，仅限个人非商用使用，详见 <a href="assets/wallpapers/LICENSE.md" target="_blank" rel="noopener noreferrer">壁纸图片开源协议</a>。每张图片均含作者与数字签名信息。',
            'Text and source code follow their respective licenses; wallpaper images (including the hand-drawn base) are for non-commercial personal use only, see the <a href="assets/wallpapers/LICENSE.md" target="_blank" rel="noopener noreferrer">Wallpaper Image License</a>. Every image carries author and digital-signature metadata.'
          )}</p>
          <h4>5. ${L('政策更新与联系', 'Updates & Contact')}</h4>
          <p>${L(
            `本政策可能随站点调整而更新，更新后会在此页公布。如有疑问请联系 <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>。`,
            `This policy may be updated as the site evolves and changes will be posted here. For questions, contact <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>.`
          )}</p>
        </div>
      </section>

      <!-- 快捷入口 -->
      <section class="dash-card glass-surface">
        <h3 class="dash-card-title">${icon('link', 17)}${L('相关页面', 'Related Pages')}</h3>
        <div class="dash-nav-grid">${quickLinks}</div>
        <p class="dash-contact-desc" style="margin:16px 0 0">© ${year} Kzure Lab · ${L('沉淀自己，换位思考', escapeHtml(pick(site, 'footerNote', 'footerNoteEn') || 'Reflect on yourself'))}</p>
      </section>
    </div>
  `);

  const btn = document.getElementById('siteinfo-cookie-settings');
  if (btn) btn.addEventListener('click', openCookieSettings);
}
