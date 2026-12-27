/**
 * Whaleisland 播放器（UI 开发先导）
 * ------------------------------------------------------------
 * 设计：
 * - 官方网易云外链播放器 iframe 隐藏于 #wl-player-host，仅负责音频与数据；
 * - 界面完全由本模块 + css/whaleisland-player.css 自绘（玻璃态）；
 * - 点击播放/切歌时，读取 assets/player/playlist.json（源自外链歌单数据），
 *   并通过「模拟点击」外链播放器（改写 iframe src 的 auto / id / type 参数，
 *   等价于点击外链内部的播放/切歌控件）驱动真实音频。
 *
 * 由于外链 iframe 跨域，无法直接调用其 DOM 事件；本模块采用外链官方支持的
 * URL 参数协议模拟点击：type=0 歌单 / type=2 单曲、id、auto=1 播放、auto=0 停止。
 * 每次用户手势触发 src 变更，浏览器允许有声播放（allow="autoplay"）。
 */

import { icon } from '../core/icons.js';
import { escapeHtml } from '../core/utils.js';

const OUTCHAIN = 'https://music.163.com/outchain/player';
const DATA_URL = 'assets/player/playlist.json';

let data = null;
let host = null;
let frame = null;
let root = null;
let listEl = null;
let index = 0;
let playing = false;
let ready = false;
let progressTimer = null;
let elapsed = 0;

const L = (zh, en) => (document.documentElement.lang === 'en' ? en : zh);

function currentSong() {
  return data?.songs?.[index] || null;
}

/** 读取外链歌单数据（随站点静态托管，源自外链歌单页解析） */
async function loadData() {
  if (data) return data;
  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (res.ok) data = await res.json();
  } catch (_) { /* ignore */ }
  return data;
}

function ensureHost() {
  if (host) return host;
  host = document.createElement('div');
  host.id = 'wl-player-host';
  host.innerHTML = `<iframe id="wl-netease-frame" frameborder="0" allow="autoplay" referrerpolicy="no-referrer"></iframe>`;
  document.body.appendChild(host);
  frame = host.querySelector('#wl-netease-frame');
  return host;
}

/** 模拟点击外链播放器：通过官方 URL 参数驱动播放/切歌 */
function simulateExternalClick(action = 'play') {
  ensureHost();
  const song = currentSong();
  const params = new URLSearchParams();
  if (action === 'play' && song) {
    // 单曲模式：指定曲目 + 自动播放（等价于点击外链该曲播放）
    params.set('type', '2');
    params.set('id', song.id);
    params.set('auto', '1');
  } else if (action === 'playlist') {
    // 歌单模式：从头播放
    params.set('type', '0');
    params.set('id', data.playlistId);
    params.set('auto', '1');
  } else {
    // 停止：auto=0 保持外链加载但不发声
    params.set('type', song ? '2' : '0');
    params.set('id', song ? song.id : (data?.playlistId || '17983025042'));
    params.set('auto', '0');
  }
  params.set('height', '32');
  const nextSrc = `${OUTCHAIN}?${params.toString()}&_=${Date.now()}`;
  frame.src = nextSrc;
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function renderUI() {
  if (root) return;
  root = document.createElement('div');
  root.className = 'wl-player';
  root.id = 'wl-player';
  root.hidden = true;
  root.dataset.playing = 'false';
  document.body.appendChild(root);
  render();
}

function render() {
  const song = currentSong();
  const name = data?.name || L('喜欢的音乐', 'Liked Music');
  const title = song ? song.name : name;
  const sub = song
    ? `${name} · ${index + 1}/${data.songs.length}`
    : `${data?.songs?.length || 0} ${L('首曲目', 'tracks')}`;
  root.innerHTML = `
    <div class="wl-player-progress"><span style="width:0%"></span></div>
    <div class="wl-player-cover">
      ${data?.cover ? `<img src="${escapeHtml(data.cover)}" alt="">` : ''}
      <div class="wl-player-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="wl-player-meta">
      <span class="wl-player-title">${escapeHtml(title)}</span>
      <span class="wl-player-sub">${escapeHtml(sub)}</span>
    </div>
    <div class="wl-player-ctrl">
      <button type="button" class="wl-player-btn" data-act="prev" title="${L('上一首', 'Previous')}" aria-label="${L('上一首', 'Previous')}">${icon('skipBack', 16)}</button>
      <button type="button" class="wl-player-btn is-primary" data-act="toggle" title="${L('播放 / 暂停', 'Play / Pause')}" aria-label="${L('播放 / 暂停', 'Play / Pause')}">${icon(playing ? 'pause' : 'play', 16)}</button>
      <button type="button" class="wl-player-btn" data-act="next" title="${L('下一首', 'Next')}" aria-label="${L('下一首', 'Next')}">${icon('skipForward', 16)}</button>
      <button type="button" class="wl-player-btn" data-act="list" title="${L('播放列表', 'Playlist')}" aria-label="${L('播放列表', 'Playlist')}">${icon('layers', 16)}</button>
      <button type="button" class="wl-player-btn" data-act="hide" title="${L('收起', 'Hide')}" aria-label="${L('收起', 'Hide')}">${icon('close', 16)}</button>
    </div>
  `;
  root.querySelectorAll('[data-act]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handle(btn.dataset.act);
    });
  });
  renderList();
  syncDock();
}

function renderList() {
  if (!listEl) {
    listEl = document.createElement('div');
    listEl.className = 'wl-player-list';
    listEl.hidden = true;
    document.body.appendChild(listEl);
  }
  const items = (data?.songs || []).map((s, i) => `
    <button type="button" class="wl-player-item${i === index ? ' active' : ''}" data-idx="${i}">
      <i>${String(i + 1).padStart(2, '0')}</i><span>${escapeHtml(s.name)}</span>
    </button>`).join('');
  listEl.innerHTML = `
    <div class="wl-player-list-head">
      <span>${escapeHtml(data?.name || L('播放列表', 'Playlist'))}</span>
      <a href="${escapeHtml(data?.source || 'https://music.163.com/#/playlist?id=17983025042')}" target="_blank" rel="noopener noreferrer">${L('在网易云打开', 'Open in NetEase')} →</a>
    </div>
    ${items}`;
  listEl.querySelectorAll('[data-idx]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      index = Number(btn.dataset.idx);
      play();
      render();
    });
  });
}

function syncDock() {
  const btn = document.getElementById('dock-music');
  if (btn) btn.dataset.playing = String(playing);
  if (root) root.dataset.playing = String(playing);
}

function startProgress() {
  clearInterval(progressTimer);
  elapsed = 0;
  progressTimer = setInterval(() => {
    elapsed += 1;
    const bar = root?.querySelector('.wl-player-progress span');
    if (bar) bar.style.width = `${Math.min(100, (elapsed / 240) * 100)}%`;
  }, 1000);
}
function stopProgress() {
  clearInterval(progressTimer);
}

function play() {
  playing = true;
  simulateExternalClick('play');
  startProgress();
  syncDock();
}
function pause() {
  playing = false;
  simulateExternalClick('pause');
  stopProgress();
  syncDock();
}
function toggle() { playing ? pause() : play(); }
function step(delta) {
  const n = data?.songs?.length || 0;
  if (!n) return;
  index = (index + delta + n) % n;
  play();
  render();
}

function handle(act) {
  switch (act) {
    case 'toggle': toggle(); render(); break;
    case 'play': play(); render(); break;
    case 'pause': pause(); render(); break;
    case 'prev': step(-1); break;
    case 'next': step(1); break;
    case 'list':
      listEl.hidden = !listEl.hidden;
      break;
    case 'hide':
      root.hidden = true;
      if (listEl) listEl.hidden = true;
      const btn = document.getElementById('dock-music');
      if (btn) btn.dataset.playing = String(playing);
      break;
  }
}

export function openPlayer() {
  if (ready) {
    root.hidden = false;
    render();
    return;
  }
  renderUI();
  ready = true;
  root.hidden = false;
  render();
}

export function togglePlayer() {
  if (!ready) { openPlayer(); return; }
  if (root.hidden) openPlayer();
  else handle('hide');
}

export function initPlayer() {
  loadData().then(() => {
    ensureHost();
    simulateExternalClick('pause'); // 预加载外链，auto=0 不发声
    renderUI();
  });
  document.addEventListener('fans:music', (event) => {
    const detail = event.detail || {};
    openPlayer();
    if (detail.action === 'play' && !playing) handle('toggle');
  });
}

export { toggle as togglePlayback, play, pause };
