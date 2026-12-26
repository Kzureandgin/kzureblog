/**
 * 壁纸画廊交互
 * - 方向 / 色调组合筛选
 * - 点击预览打开灯箱，支持左右切换、Esc 关闭与轻量高清下载
 * - 灯箱挂载到 body，避免祖先 transform 影响 position: fixed 及层级低于全站玻璃控件
 * - 用 Web Crypto (RSASSA-PKCS1-v1_5 / SHA-256) 依据公钥与签名清单实时校验图片数字签名
 */

let activeLightbox = null;
let activeShowAt = null;

import { lang } from '../core/i18n.js';

let sigManifestPromise = null;
let publicKeyPromise = null;
const sigCache = new Map();

function loadSigManifest() {
  if (!sigManifestPromise) {
    sigManifestPromise = fetch('assets/wallpapers/signatures.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  }
  return sigManifestPromise;
}

function loadPublicKey() {
  if (!publicKeyPromise) {
    publicKeyPromise = fetch('assets/wallpapers/public.pem')
      .then((r) => (r.ok ? r.text() : ''))
      .then(async (pem) => {
        if (!pem || !crypto?.subtle) return null;
        const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
        const der = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        return crypto.subtle.importKey(
          'spki', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']
        );
      })
      .catch(() => null);
  }
  return publicKeyPromise;
}

function b64ToBytes(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/** 返回 'ok' | 'fail' | 'unavailable' */
async function verifySignature(file, statusEl, labels) {
  if (!statusEl) return;
  const cacheKey = file + '|' + labels.ok;
  if (sigCache.has(cacheKey)) {
    const cached = sigCache.get(cacheKey);
    statusEl.textContent = cached.text;
    statusEl.dataset.state = cached.state;
    return;
  }
  const [manifest, key] = await Promise.all([loadSigManifest(), loadPublicKey()]);
  const rec = manifest?.files?.find((x) => x.file === file);
  if (!key || !rec) {
    statusEl.textContent = labels.unavailable;
    statusEl.dataset.state = 'none';
    return;
  }
  let ok = false;
  try {
    ok = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5', key, b64ToBytes(rec.signature),
      new TextEncoder().encode(rec.payload)
    );
  } catch (_) { ok = false; }
  const text = ok
    ? `${labels.ok} · ${labels.author}: ${rec.author} · RSA-SHA256 · SHA-256 ${rec.pixelSha256.slice(0, 12)}…`
    : labels.fail;
  statusEl.textContent = text;
  statusEl.dataset.state = ok ? 'ok' : 'fail';
  sigCache.set(cacheKey, { text, state: statusEl.dataset.state });
}

document.addEventListener('keydown', (event) => {
  if (!activeLightbox || activeLightbox.hidden || !activeShowAt) return;
  if (event.key === 'Escape') {
    activeLightbox.hidden = true;
    document.body.style.overflow = '';
    activeLightbox = null;
    activeShowAt = null;
  } else if (event.key === 'ArrowLeft') {
    activeShowAt(-1);
  } else if (event.key === 'ArrowRight') {
    activeShowAt(1);
  }
});

export function bindWallpaperGallery() {
  // 语言切换会重渲染文章，先清理上一次移到 body 的灯箱
  document.querySelectorAll('body > .wp-lightbox[data-wp-detached]').forEach((el) => el.remove());

  const gallery = document.querySelector('[data-wp-gallery]');
  if (!gallery) return;

  const cards = Array.from(gallery.querySelectorAll('.wp-card'));
  const filters = { orientation: 'all', tone: 'all' };
  const countEl = gallery.querySelector('[data-wp-count]');
  const countFmt = gallery.dataset.countFmt || '共 {n} 张';
  const lightbox = document.querySelector('[data-wp-lightbox]');
  if (!lightbox) return;

  // 关键修复：把灯箱移出带 transform 的画廊容器，挂到 body 顶层
  if (lightbox.parentElement !== document.body) {
    lightbox.dataset.wpDetached = '1';
    document.body.appendChild(lightbox);
  }

  const labels = lang() === 'en'
    ? { ok: 'Signature verified', fail: 'Signature verification FAILED', unavailable: 'Signature info unavailable', author: 'Author' }
    : { ok: '数字签名校验通过', fail: '数字签名校验失败：图片可能已被篡改', unavailable: '签名信息不可用', author: '作者' };

  const lbImg = lightbox.querySelector('[data-wp-lightbox-img]');
  const lbTitle = lightbox.querySelector('[data-wp-lightbox-title]');
  const lbInfo = lightbox.querySelector('[data-wp-lightbox-info]');
  const lbSig = lightbox.querySelector('[data-wp-sig-status]');
  const lbDownload = lightbox.querySelector('[data-wp-lightbox-download]');
  let currentList = [];
  let currentIndex = -1;

  function applyFilters() {
    const visible = [];
    cards.forEach((card) => {
      const show =
        (filters.orientation === 'all' || card.dataset.orientation === filters.orientation) &&
        (filters.tone === 'all' || card.dataset.tone === filters.tone);
      card.classList.toggle('is-hidden', !show);
      if (show) visible.push(card);
    });
    if (countEl) countEl.textContent = countFmt.replace('{n}', String(visible.length));
    return visible;
  }

  gallery.querySelectorAll('.wp-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.filterKind;
      if (!kind) return;
      filters[kind] = btn.dataset.filterValue || 'all';
      gallery.querySelectorAll(`.wp-filter[data-filter-kind="${kind}"]`)
        .forEach((item) => item.classList.toggle('is-active', item === btn));
      applyFilters();
    });
  });

  // 可预览元素：画廊卡片 + 手绘底图原稿
  const previews = Array.from(document.querySelectorAll('[data-wp-preview]'));
  previews.forEach((preview) => {
    preview.addEventListener('contextmenu', (event) => event.preventDefault());
  });

  function showPreview(preview, list, index) {
    if (!lbImg || !preview) return;
    lbImg.src = preview.dataset.wpPreview || '';
    lbImg.alt = preview.dataset.wpTitle || '';
    if (lbTitle) lbTitle.textContent = preview.dataset.wpTitle || '';
    if (lbInfo) lbInfo.textContent = preview.dataset.wpMeta || '';
    if (lbDownload) {
      const dl = preview.dataset.wpDownload;
      lbDownload.hidden = !dl;
      lbDownload.href = dl || '#';
      lbDownload.setAttribute('download', preview.dataset.wpDownloadName || '');
    }
    if (lbSig) {
      lbSig.textContent = '';
      lbSig.dataset.state = 'pending';
      verifySignature(preview.dataset.wpFile || preview.dataset.wpPreview, lbSig, labels);
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    activeLightbox = lightbox;
    activeShowAt = (step) => {
      const next = (index + step + list.length) % list.length;
      const el = list[next].querySelector?.('.wp-preview') || list[next];
      showPreview(el, list, next);
    };
  }

  cards.forEach((card, idx) => {
    const preview = card.querySelector('.wp-preview');
    preview?.addEventListener('click', () => {
      currentList = applyFilters();
      const pos = currentList.indexOf(card);
      showPreview(preview, currentList, pos < 0 ? idx : pos);
    });
  });
  // 手绘底图等非卡片预览
  previews.filter((p) => !p.closest('.wp-card')).forEach((preview) => {
    preview.addEventListener('click', () => showPreview(preview, [preview], 0));
  });

  lightbox.querySelectorAll('[data-wp-close]').forEach((el) => el.addEventListener('click', () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    activeLightbox = null;
    activeShowAt = null;
  }));
  lightbox.querySelector('[data-wp-prev]')?.addEventListener('click', () => activeShowAt?.(-1));
  lightbox.querySelector('[data-wp-next]')?.addEventListener('click', () => activeShowAt?.(1));
  applyFilters();
}
