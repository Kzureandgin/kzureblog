/**
 * 外链跳转确认页：5 秒倒计时后跳转外部网站，期间可取消或立即访问。
 * 所有站外链接由 app.js 全局拦截后进入此页，避免误点直接离开本站。
 */

import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';
import { t } from '../core/i18n.js';
import { store } from '../core/store.js';
import { setMain } from '../ui/layout.js';

const WAIT_SECONDS = 5;
let countdownTimer = null;

/** 校验并规范化外部链接，只放行 http(s) */
function safeExternalUrl(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch (_) {
    return null;
  }
}

/** 显示域名，去掉 www. 前缀 */
function displayHost(url) {
  return String(url.hostname || '').replace(/^www\./, '');
}

/** 在友链/收藏数据中按 URL 找到目标网站的 favicon */
function findSiteIcon(target) {
  const origin = new URL(target).origin.replace(/^https?:\/\//, '').replace(/^www\./, '');
  const lists = [...(store.links?.links || []), ...(store.bookmarks?.bookmarks || [])];
  const match = lists.find((item) => {
    const itemHost = String(item.url || '').replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    return itemHost === origin && item.favicon;
  });
  return match?.favicon || `${new URL(target).origin}/favicon.ico`;
}

function showInvalid() {
  setMain(`
    <section class="redirect-page">
      <div class="redirect-card">
        <div class="redirect-mark">${icon('info', 30)}</div>
        <p class="redirect-kicker">${t('redirect.kicker')}</p>
        <h1 class="redirect-title">${t('redirect.invalid')}</h1>
        <p class="redirect-desc">${t('redirect.invalidDesc')}</p>
        <div class="redirect-actions">
          <a class="btn btn-primary" href="index.html">${icon('arrow-left', 16)}${t('action.backHome')}</a>
        </div>
      </div>
    </section>`);
}

export function renderRedirect() {
  // 语言切换等场景会重复进入本视图，先清掉上一次的倒计时
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }

  const params = new URLSearchParams(location.search.replace(/^\?/, ''));
  const target = safeExternalUrl(params.get('url') || '');
  const from = params.get('from') || 'index.html';

  if (!target) {
    showInvalid();
    return;
  }

  const backRoute = from.startsWith('#/') ? from.slice(1).replace(/^\//, '').replace(/^([^/]+)$/, '$1.html') : from;
  const parsed = new URL(target);
  const host = displayHost(parsed);
  const siteIcon = findSiteIcon(target);
  let remaining = WAIT_SECONDS;

  setMain(`
    <section class="redirect-page">
      <div class="redirect-card">
        <div class="redirect-mark"><img src="${escapeHtml(siteIcon)}" alt="" onerror="this.style.display='none'"></div>
        <p class="redirect-kicker">${t('redirect.kicker')}</p>
        <h1 class="redirect-title">${t('redirect.title')}</h1>
        <p class="redirect-desc">${t('redirect.desc')}</p>

        <div class="redirect-target">
          <span class="redirect-target-label">${t('redirect.target')}</span>
          <strong class="redirect-target-host">${escapeHtml(host)}</strong>
          <span class="redirect-target-url" title="${escapeHtml(target)}">${escapeHtml(target)}</span>
        </div>

        <div class="redirect-progress" aria-hidden="true">
          <span class="redirect-progress-bar" id="redirect-progress-bar" style="width:100%"></span>
        </div>
        <p class="redirect-countdown" id="redirect-countdown">${t('redirect.countdown', { n: remaining })}</p>

        <div class="redirect-actions">
          <a class="btn btn-primary" href="${escapeHtml(target)}" data-no-confirm>
            ${icon('external', 16)}${t('redirect.goNow')}
          </a>
          <button type="button" class="btn btn-ghost" id="redirect-cancel">
            ${icon('arrow-left', 16)}${t('redirect.cancel')}
          </button>
        </div>
      </div>
    </section>`);

  const countdownEl = document.getElementById('redirect-countdown');
  const barEl = document.getElementById('redirect-progress-bar');

  countdownTimer = setInterval(() => {
    // 用户已离开确认页（如浏览器后退）时停止计时
    if (!location.pathname.endsWith('go.html')) {
      clearInterval(countdownTimer);
      countdownTimer = null;
      return;
    }
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(countdownTimer);
      countdownTimer = null;
      window.location.href = target;
      return;
    }
    countdownEl.textContent = t('redirect.countdown', { n: remaining });
    barEl.style.width = `${(remaining / WAIT_SECONDS) * 100}%`;
  }, 1000);

  document.getElementById('redirect-cancel').addEventListener('click', () => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    location.href = backRoute || 'index.html';
  });
}
