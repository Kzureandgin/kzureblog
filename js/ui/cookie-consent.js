/**
 * Cookie 与本地存储同意管理
 * - 首次访问弹出液态玻璃同意弹窗
 * - 接受全部 / 仅必要 / 自定义
 * - 偏好可随时从「关于」页的设置模态框修改
 */

import { t } from '../core/i18n.js';
import { icon } from '../core/icons.js';

const KEY = 'kz-cookie-consent';
const MAX_AGE = 60 * 60 * 24 * 365;

const DEFAULT = { necessary: true, prefs: false, storage: false };

let bannerEl = null;
let modalEl = null;

/** 读取当前同意状态 */
export function getConsent() {
  let raw = null;
  try {
    const part = document.cookie.split('; ').find((c) => c.startsWith(`${KEY}=`));
    raw = part ? decodeURIComponent(part.slice(KEY.length + 1)) : null;
  } catch (_) { /* ignore */ }
  if (raw === 'all') return { necessary: true, prefs: true, storage: true };
  if (raw === 'necessary') return { ...DEFAULT };
  try {
    const data = JSON.parse(raw);
    return {
      necessary: true,
      prefs: Boolean(data.prefs),
      storage: Boolean(data.storage)
    };
  } catch (_) {
    return null; // 未做选择
  }
}

function writeConsent(consent) {
  const value = consent.prefs && consent.storage
    ? 'all'
    : !consent.prefs && !consent.storage
      ? 'necessary'
      : JSON.stringify({ prefs: consent.prefs, storage: consent.storage });
  try {
    document.cookie = `${KEY}=${encodeURIComponent(value)}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax`;
  } catch (_) { /* ignore */ }
}

/** 是否允许使用某类存储 */
export function canUse(category) {
  const c = getConsent();
  if (!c) return category === 'necessary';
  return Boolean(c[category]);
}

function ensureBanner() {
  if (bannerEl) return bannerEl;
  bannerEl = document.createElement('div');
  bannerEl.className = 'cookie-banner glass-surface';
  bannerEl.setAttribute('role', 'dialog');
  bannerEl.setAttribute('aria-label', t('cookie.title'));
  bannerEl.innerHTML = `
    <div class="cookie-banner-icon">${icon('info', 22)}</div>
    <div class="cookie-banner-body">
      <strong class="cookie-banner-title">${t('cookie.title')}</strong>
      <p class="cookie-banner-desc">${t('cookie.desc')}</p>
    </div>
    <div class="cookie-banner-actions">
      <button type="button" class="cookie-btn" data-act="necessary">${t('cookie.onlyNecessary')}</button>
      <button type="button" class="cookie-btn" data-act="customize">${t('cookie.customize')}</button>
      <button type="button" class="cookie-btn cookie-btn-primary" data-act="all">${t('cookie.acceptAll')}</button>
    </div>`;
  bannerEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'all') choose({ necessary: true, prefs: true, storage: true });
    else if (act === 'necessary') choose({ necessary: true, prefs: false, storage: false });
    else if (act === 'customize') openCookieSettings();
  });
  document.body.appendChild(bannerEl);
  return bannerEl;
}

function choose(consent) {
  writeConsent(consent);
  bannerEl?.remove();
  bannerEl = null;
  modalEl?.remove();
  modalEl = null;
}

/** 首次访问显示同意弹窗 */
export function initCookieConsent() {
  if (getConsent()) return;
  ensureBanner().classList.add('is-open');
}

function toggleRow(consent, category, checked) {
  const next = { ...consent, [category]: checked };
  writeConsent(next);
}

function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.className = 'cookie-modal';
  modalEl.hidden = true;
  modalEl.innerHTML = `
    <div class="cookie-modal-box glass-surface" role="dialog" aria-modal="true" aria-labelledby="cookie-modal-title">
      <header class="cookie-modal-head">
        <strong id="cookie-modal-title">${t('cookie.settings')}</strong>
        <button type="button" class="cookie-modal-close" data-act="close" aria-label="Close">${icon('close', 18)}</button>
      </header>
      <p class="cookie-modal-desc">${t('cookie.desc')}</p>
      <div class="cookie-modal-rows">
        <label class="cookie-row">
          <span class="cookie-row-main">
            <strong>${t('cookie.necessary')}</strong>
            <small>${t('cookie.necessaryDesc')}</small>
          </span>
          <input type="checkbox" data-cat="necessary" checked disabled>
        </label>
        <label class="cookie-row">
          <span class="cookie-row-main">
            <strong>${t('cookie.prefs')}</strong>
            <small>${t('cookie.prefsDesc')}</small>
          </span>
          <input type="checkbox" data-cat="prefs">
        </label>
        <label class="cookie-row">
          <span class="cookie-row-main">
            <strong>${t('cookie.storage')}</strong>
            <small>${t('cookie.storageDesc')}</small>
          </span>
          <input type="checkbox" data-cat="storage">
        </label>
      </div>
      <div class="cookie-modal-actions">
        <button type="button" class="cookie-btn" data-act="necessary">${t('cookie.onlyNecessary')}</button>
        <button type="button" class="cookie-btn cookie-btn-primary" data-act="save">${t('cookie.save')}</button>
      </div>
    </div>`;
  document.body.appendChild(modalEl);

  modalEl.addEventListener('click', (event) => {
    if (event.target === modalEl) { closeModal(); return; }
    const btn = event.target.closest('[data-act]');
    if (!btn) return;
    if (btn.dataset.act === 'close') closeModal();
    else if (btn.dataset.act === 'necessary') {
      choose({ necessary: true, prefs: false, storage: false });
    } else if (btn.dataset.act === 'save') {
      const consent = {
        necessary: true,
        prefs: modalEl.querySelector('[data-cat="prefs"]').checked,
        storage: modalEl.querySelector('[data-cat="storage"]').checked
      };
      choose(consent);
    }
  });
  return modalEl;
}

function closeModal() {
  if (modalEl) modalEl.hidden = true;
}

/** 打开 Cookie 设置模态框（关于页按钮调用） */
export function openCookieSettings() {
  const modal = ensureModal();
  const consent = getConsent() || DEFAULT;
  modal.querySelector('[data-cat="prefs"]').checked = consent.prefs;
  modal.querySelector('[data-cat="storage"]').checked = consent.storage;
  modal.hidden = false;
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modalEl && !modalEl.hidden) closeModal();
});
