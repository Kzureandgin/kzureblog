/**
 * 关于视图：单栏灰阶个人档案，含简介、技能、时间线、信息与联系
 */

import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t, pick, lang } from '../core/i18n.js';
import { setMain } from '../ui/layout.js';
import { pageHeader } from '../ui/components.js';
import { openCookieSettings } from '../ui/cookie-consent.js';

export function renderAbout() {
  const data = store.about || {};
  const intro = data.intro || {};
  const site = store.site || {};
  const paraKey = lang() === 'en' ? 'paragraphsEn' : 'paragraphs';
  const paragraphs = (intro[paraKey] || intro.paragraphs || [])
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');

  const facts = (data.facts || []).map((fact) => `
    <div class="about-fact">
      <span>${escapeHtml(pick(fact, 'label', 'labelEn'))}</span>
      <strong>${escapeHtml(pick(fact, 'value', 'valueEn'))}</strong>
    </div>`).join('');

  const skills = (data.skills || []).map((skill) => `
    <div class="about-skill">
      <div class="about-skill-head">
        <span>${escapeHtml(pick(skill, 'name', 'nameEn'))}</span>
        <span>${Number(skill.level) || 0}%</span>
      </div>
      <div class="about-skill-bar"><span style="width:${Number(skill.level) || 0}%"></span></div>
    </div>`).join('');

  const timeline = (data.timeline || []).map((item) => `
    <div class="about-timeline-item">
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
    <div class="about-page">
      <section class="about-panel about-profile">
        <div class="about-avatar">KZ</div>
        <h2>${escapeHtml(pick(intro, 'title', 'titleEn') || t('about.title'))}</h2>
        <p>${escapeHtml(pick(site, 'subtitle', 'subtitleEn'))}</p>
        ${email ? `<a class="about-profile-link" href="mailto:${escapeHtml(email)}">${icon('mail', 16)}${escapeHtml(email)}</a>` : ''}
      </section>

      <section class="about-panel">
        <h2 class="about-section-title">${icon('file-text', 18)}${t('about.title')}</h2>
        <div class="about-intro">${paragraphs}</div>
      </section>

      <section class="about-panel">
        <h2 class="about-section-title">${icon('target', 18)}${t('about.skills')}</h2>
        <div class="about-skills">${skills}</div>
      </section>

      <section class="about-panel">
        <h2 class="about-section-title">${icon('clock', 18)}${t('about.timeline')}</h2>
        <div class="about-timeline">${timeline}</div>
      </section>

      <section class="about-panel">
        <h2 class="about-section-title">${icon('info', 18)}${t('about.facts')}</h2>
        <div class="about-facts">${facts}</div>
      </section>

      <section class="about-panel about-contact">
        <h2 class="about-section-title">${icon('mail', 18)}${t('about.contact')}</h2>
        <p>${t('about.contactDesc')}</p>
        ${email ? `<a class="btn btn-ghost" href="mailto:${escapeHtml(email)}">${icon('mail', 16)}${t('about.send')}</a>` : ''}
      </section>

      <section class="about-panel about-settings">
        <h2 class="about-section-title">${icon('info', 18)}${t('cookie.settings')}</h2>
        <p>${t('cookie.desc')}</p>
        <button type="button" class="btn btn-ghost" id="about-cookie-settings">${icon('palette', 16)}${t('cookie.settings')}</button>
      </section>
    </div>
  `);

  const settingsBtn = document.getElementById('about-cookie-settings');
  if (settingsBtn) settingsBtn.addEventListener('click', openCookieSettings);
}
