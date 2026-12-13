/**
 * 文章批注工具
 * - 仅在文章页存在，离开文章页自动销毁
 * - 工具：钢笔 / 橡皮 / 荧光笔 / 直线 / 虚线 / 下拉白板 / 导出 PDF / 清空
 * - 批注栏默认靠左，可拖动；拖到任务栏附近时合并进任务栏
 * - 批注按文章 id 存入 localStorage，刷新后恢复
 */

import { icon } from '../core/icons.js';
import { t } from '../core/i18n.js';

const STORAGE_PREFIX = 'kz-annotate-';
const MERGE_KEY = 'kz-annotate-merged';
const POS_KEY = 'kz-annotate-pos'; // 四边吸附位置 { edge, offset }
const MERGE_DISTANCE = 90;
const EDGES = ['top', 'right', 'bottom', 'left'];

let active = null; // 当前批注实例
let merged = false; // 是否与任务栏合并

try {
  merged = localStorage.getItem(MERGE_KEY) === '1';
} catch (_) { /* ignore */ }

function setMerged(value) {
  merged = value;
  try { localStorage.setItem(MERGE_KEY, value ? '1' : '0'); } catch (_) { /* ignore */ }
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function isVertical(edge) {
  return edge === 'left' || edge === 'right';
}

/** 读取/保存批注栏的吸附位置，默认左侧居中 */
function savedPos() {
  try {
    const data = JSON.parse(localStorage.getItem(POS_KEY) || '{}');
    return {
      edge: EDGES.includes(data.edge) ? data.edge : 'left',
      offset: clamp(Number(data.offset) || 0, 0.08, 0.92)
    };
  } catch (_) {
    return { edge: 'left', offset: 0.5 };
  }
}

function persistPos(pos) {
  try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (_) { /* ignore */ }
}

/** 竖排时把 offset 映射为完整可见的顶部像素 */
function offsetToTop(height, offset) {
  const min = 12;
  const max = Math.max(min, window.innerHeight - height - 12);
  return min + clamp(offset, 0, 1) * (max - min);
}

/** 顶部像素反算 offset */
function topToOffset(height, top) {
  const min = 12;
  const max = Math.max(min, window.innerHeight - height - 12);
  if (max <= min) return 0.5;
  return clamp((top - min) / (max - min), 0, 1);
}

/** 创建一块按设备像素比缩放的画布，并把坐标换算回 CSS 像素 */
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return ctx;
}

/** 把一批笔画重绘到画布上 */
function redraw(ctx, strokes, width, height) {
  ctx.clearRect(0, 0, width, height);
  strokes.forEach((stroke) => {
    ctx.save();
    const color = stroke.tool === 'highlighter' ? stroke.color : stroke.color;
    ctx.strokeStyle = color;
    ctx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    if (stroke.tool === 'dashed') ctx.setLineDash([12, 9]);
    ctx.beginPath();
    const pts = stroke.points;
    if (!pts.length) { ctx.restore(); return; }
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (stroke.tool === 'line' || stroke.tool === 'dashed') {
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    } else {
      pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1]));
      if (pts.length === 1) ctx.lineTo(pts[0][0], pts[0][1]);
    }
    ctx.stroke();
    ctx.restore();
  });
}

class Annotator {
  constructor(postId) {
    this.postId = postId;
    this.tool = 'select';
    this.color = '#1a1a1a';
    this.size = 3;
    this.strokes = [];
    this.boardStrokes = [];
    this.drawing = false;
    this.current = null;
    this.boardOpen = false;
    this.pos = savedPos();
    this.load();
    this.build();
    this.bind();
  }

  load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_PREFIX + this.postId) || '{}');
      this.strokes = Array.isArray(data.strokes) ? data.strokes : [];
      this.boardStrokes = Array.isArray(data.board) ? data.board : [];
    } catch (_) { /* ignore */ }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_PREFIX + this.postId, JSON.stringify({
        strokes: this.strokes,
        board: this.boardStrokes
      }));
    } catch (_) { /* ignore */ }
  }

  build() {
    const content = document.querySelector('.post-content');
    if (!content) throw new Error('no post content');
    // 画布覆盖整篇文章（标题、封面、正文），让页面顶部也能批注
    const article = document.querySelector('.post-detail') || content;
    this.content = content;
    this.article = article;
    const prevPos = getComputedStyle(article).position;
    article.dataset.annotatePrevPos = prevPos;
    if (prevPos === 'static') article.style.position = 'relative';

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'annotate-canvas';
    this.canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;touch-action:none;z-index:5;';
    article.appendChild(this.canvas);

    // 下拉白板（放在正文内，居中显示）
    this.board = document.createElement('div');
    this.board.className = 'annotate-board';
    this.board.innerHTML = `
      <div class="annotate-board-head">
        <strong>${t('annotate.board')}</strong>
        <button type="button" class="annotate-board-close" data-act="close-board">${icon('chevron-down', 16)}${t('annotate.closeBoard')}</button>
      </div>
      <canvas class="annotate-board-canvas"></canvas>`;
    content.insertBefore(this.board, content.firstChild);
    this.boardCanvas = this.board.querySelector('canvas');

    // 批注工具栏
    this.bar = document.createElement('div');
    this.bar.id = 'annotate-bar';
    this.bar.className = 'annotate-bar';
    this.bar.innerHTML = this.toolbarHtml();
    document.body.appendChild(this.bar);
    // 手表/极窄屏默认折叠批注栏，点击钢笔图标展开，避免遮挡正文
    this.collapsed = window.innerWidth <= 240;
    this.bar.classList.toggle('collapsed', this.collapsed);
    this.applyBarPosition();

    this.resize();
    this.paint();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(article);

    // 窗口变化后按吸附边重新收敛，避免越界
    this._onWinResize = () => {
      if (this.bar.style.display === 'none') return; // 合并态由任务栏管理
      this.applyBarPosition();
    };
    window.addEventListener('resize', this._onWinResize);
  }

  toolbarHtml() {
    const btn = (tool, label, ico) => `
      <button type="button" class="annotate-btn${this.tool === tool ? ' active' : ''}" data-tool="${tool}" title="${label}" aria-label="${label}">${icon(ico, 18)}</button>`;
    return `
      <button type="button" class="annotate-toggle" data-act="toggle" aria-label="${t('annotate.title')}" title="${t('annotate.title')}">${icon('pen', 18)}</button>
      <span class="annotate-grip" title="${t('annotate.drag')}">⋮⋮</span>
      <span class="annotate-colors">
        ${['#1a1a1a', '#e03131', '#1971c2', '#2f9e44', '#f59f00'].map((c) =>
          `<button type="button" class="annotate-color${this.color === c ? ' active' : ''}" data-color="${c}" style="--swatch:${c}" aria-label="color"></button>`).join('')}
      </span>
      <span class="annotate-sep"></span>
      ${btn('select', t('action.view'), 'eye')}
      ${btn('pen', t('annotate.pen'), 'pen')}
      ${btn('highlighter', t('annotate.highlighter'), 'highlighter')}
      ${btn('eraser', t('annotate.eraser'), 'eraser')}
      ${btn('line', t('annotate.line'), 'line')}
      ${btn('dashed', t('annotate.dashed'), 'dashed')}
      <span class="annotate-sep"></span>
      <button type="button" class="annotate-btn${this.boardOpen ? ' active' : ''}" data-act="board" title="${t('annotate.board')}" aria-label="${t('annotate.board')}">${icon('layers', 18)}</button>
      <button type="button" class="annotate-btn" data-act="pdf" title="${t('annotate.pdf')}" aria-label="${t('annotate.pdf')}">${icon('file-text', 18)}</button>
      <button type="button" class="annotate-btn" data-act="clear" title="${t('annotate.clear')}" aria-label="${t('annotate.clear')}">${icon('close', 18)}</button>`;
  }

  bind() {
    this.onClick = (e) => {
      const toolBtn = e.target.closest('.annotate-btn[data-tool]');
      if (toolBtn) { this.setTool(toolBtn.dataset.tool); return; }
      const colorBtn = e.target.closest('.annotate-color');
      if (colorBtn) {
        this.color = colorBtn.dataset.color;
        this.bar.querySelectorAll('.annotate-color').forEach((b) => b.classList.toggle('active', b === colorBtn));
        return;
      }
      const actBtn = e.target.closest('[data-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.act;
      if (act === 'toggle') {
        this.collapsed = !this.collapsed;
        this.bar.classList.toggle('collapsed', this.collapsed);
        actBtn.classList.toggle('active', !this.collapsed);
        return;
      }
      if (act === 'board') this.toggleBoard();
      else if (act === 'close-board') this.toggleBoard(false);
      else if (act === 'clear') this.clear();
      else if (act === 'pdf') this.exportPdf();
      else if (act === 'detach') this.detach();
    };
    document.addEventListener('click', this.onClick, true);

    this.bindDraw(this.canvas, () => this.strokes);
    this.bindDraw(this.boardCanvas, () => this.boardStrokes, true);
    this.bindDrag();
  }

  setTool(tool) {
    this.tool = tool;
    this.bar.querySelectorAll('.annotate-btn[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    const drawing = tool !== 'select';
    this.canvas.classList.toggle('annotate-active', drawing);
    this.boardCanvas.classList.toggle('annotate-active', drawing);
    this.canvas.classList.toggle('eraser-cursor', tool === 'eraser');
    this.boardCanvas.classList.toggle('eraser-cursor', tool === 'eraser');
  }

  bindDraw(canvas, getList, allowSelect = false) {
    const point = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || (this.tool === 'select' && !allowSelect)) return;
      const tool = this.tool === 'select' ? 'pen' : this.tool;
      this.drawing = true;
      this.current = {
        tool,
        color: this.color,
        size: tool === 'highlighter' ? 18 : tool === 'eraser' ? 24 : tool === 'dashed' || tool === 'line' ? 3 : this.size,
        points: [point(e)]
      };
      getList().push(this.current);
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      const p = point(e);
      if (this.current.tool === 'line' || this.current.tool === 'dashed') {
        this.current.points = [this.current.points[0], p];
      } else {
        this.current.points.push(p);
      }
      if (canvas === this.boardCanvas) {
        const rect = canvas.getBoundingClientRect();
        redraw(this.boardCtx, this.boardStrokes, rect.width, rect.height);
      } else {
        this.paint();
      }
    });
    const stop = () => {
      if (!this.drawing) return;
      this.drawing = false;
      this.current = null;
      this.save();
    };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
  }

  resize() {
    const rect = this.article.getBoundingClientRect();
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
    this.ctx = setupCanvas(this.canvas);
    this.paint();
    if (this.boardOpen) this.resizeBoard();
  }

  resizeBoard() {
    const rect = this.boardCanvas.getBoundingClientRect();
    this.boardCtx = setupCanvas(this.boardCanvas);
    redraw(this.boardCtx, this.boardStrokes, rect.width, rect.height);
  }

  paint() {
    if (!this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    redraw(this.ctx, this.strokes, rect.width, rect.height);
  }

  toggleBoard(force) {
    this.boardOpen = force === undefined ? !this.boardOpen : force;
    this.board.classList.toggle('open', this.boardOpen);
    const btn = this.bar.querySelector('[data-act="board"]');
    if (btn) btn.classList.toggle('active', this.boardOpen);
    if (this.boardOpen) requestAnimationFrame(() => this.resizeBoard());
  }

  clear() {
    if (!window.confirm(t('annotate.confirmClear'))) return;
    this.strokes = [];
    this.boardStrokes = [];
    this.save();
    this.paint();
    if (this.boardOpen) this.resizeBoard();
  }

  async exportPdf() {
    const btn = this.bar.querySelector('[data-act="pdf"]');
    const original = btn?.innerHTML;
    if (btn) btn.innerHTML = icon('spinner', 18);
    this.closeBoardBeforePrint = this.boardOpen;
    document.body.classList.add('annotate-print');
    await new Promise((r) => setTimeout(r, 120));
    window.print();
    setTimeout(() => {
      document.body.classList.remove('annotate-print');
      if (btn) btn.innerHTML = original;
    }, 400);
  }

  /** 按保存的 edge/offset 定位批注栏，并切换横/竖布局 */
  applyBarPosition() {
    const bar = this.bar;
    let { edge, offset } = this.pos;
    // 手表/极窄屏强制贴底横排：竖排长条会遮挡本就有限的阅读空间
    if (window.innerWidth <= 240) {
      edge = 'bottom';
      offset = 0.5;
    }
    const vertical = isVertical(edge);
    bar.dataset.edge = edge;
    bar.classList.toggle('is-vertical', vertical);
    bar.classList.toggle('is-horizontal', !vertical);
    bar.style.left = '';
    bar.style.top = '';
    bar.style.right = '';
    bar.style.bottom = '';
    bar.style.transform = '';
    if (vertical) {
      bar.style[edge] = '12px';
      bar.style.top = `${offsetToTop(bar.offsetHeight, offset)}px`;
    } else {
      bar.style[edge] = '12px';
      bar.style.left = '50%';
    }
  }

  /** 四边吸附：根据元素落点找最近边，竖排再算 offset */
  snapToEdge() {
    const rect = this.bar.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const distances = {
      top: y,
      bottom: window.innerHeight - y,
      left: x,
      right: window.innerWidth - x
    };
    const edge = EDGES.reduce((a, b) => distances[a] < distances[b] ? a : b);
    const offset = isVertical(edge) ? topToOffset(rect.height, rect.top) : 0.5;
    this.pos = { edge, offset };
    persistPos(this.pos);
    this.applyBarPosition();
  }

  bindDrag() {
    const bar = this.bar;
    let dragging = false;
    let offX = 0;
    let offY = 0;
    const grip = bar.querySelector('.annotate-grip');
    if (!grip) return;

    grip.addEventListener('pointerdown', (e) => {
      const rect = bar.getBoundingClientRect();
      offX = e.clientX - rect.left;
      offY = e.clientY - rect.top;
      dragging = true;
      bar.classList.add('dragging');
      bar.style.left = `${rect.left}px`;
      bar.style.top = `${rect.top}px`;
      bar.style.right = 'auto';
      bar.style.transform = 'none';
      try { grip.setPointerCapture(e.pointerId); } catch (_) { /* 合成事件无活动指针时忽略 */ }
      e.preventDefault();
    });
    grip.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      bar.style.left = `${clamp(e.clientX - offX, 0, window.innerWidth - bar.offsetWidth)}px`;
      bar.style.top = `${clamp(e.clientY - offY, 0, window.innerHeight - bar.offsetHeight)}px`;
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      bar.classList.remove('dragging');
      const rect = bar.getBoundingClientRect();
      // 用指针释放位置判断与任务栏的距离（竖排长条的中心点不适合做判断）
      const px = e?.clientX ?? (rect.left + rect.width / 2);
      const py = e?.clientY ?? (rect.top + rect.height / 2);
      const docks = [...document.querySelectorAll('.kz-dock')];
      const near = docks.some((dock) => {
        const r = dock.getBoundingClientRect();
        const dx = Math.max(r.left - px, 0, px - r.right);
        const dy = Math.max(r.top - py, 0, py - r.bottom);
        return Math.hypot(dx, dy) < MERGE_DISTANCE;
      });
      if (near) this.merge(px, py);
      else this.snapToEdge();
    };
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
    // 兜底：pointer capture 在部分场景（如合成事件）下不派发到 grip
    this._dragEnd = end;
    this._onDocUp = (e) => { if (dragging) end(e); };
    document.addEventListener('pointerup', this._onDocUp);
    document.addEventListener('pointercancel', this._onDocUp);
  }

  merge(px, py) {
    const docks = [...document.querySelectorAll('.kz-dock')];
    if (!docks.length) return;
    // 选距离最近的任务栏
    if (px === undefined) {
      const rect = this.bar.getBoundingClientRect();
      px = rect.left + rect.width / 2;
      py = rect.top + rect.height / 2;
    }
    const target = docks.sort((a, b) => {
      const ra = a.getBoundingClientRect(); const rb = b.getBoundingClientRect();
      const da = Math.hypot(Math.max(ra.left - px, 0, px - ra.right), Math.max(ra.top - py, 0, py - ra.bottom));
      const db = Math.hypot(Math.max(rb.left - px, 0, px - rb.right), Math.max(rb.top - py, 0, py - rb.bottom));
      return da - db;
    })[0];
    this.bar.style.display = 'none';
    const group = document.createElement('div');
    group.className = 'dock-annotate-group';
    group.innerHTML = `<span class="dock-sep"></span>${this.toolbarHtml()}<button type="button" class="annotate-btn" data-act="detach" title="${t('annotate.drag')}">${icon('external', 16)}</button>`;
    target.appendChild(group);
    // 隐藏合并组里的 grip（任务栏自带把手）
    const g = group.querySelector('.annotate-grip');
    if (g) g.style.display = 'none';
    setMerged(true);
  }

  detach() {
    document.querySelectorAll('.dock-annotate-group').forEach((g) => g.remove());
    this.bar.style.display = '';
    this.applyBarPosition();
    setMerged(false);
  }

  /** 任务栏重建后若处于合并态，重新合并 */
  resyncMerge() {
    if (!merged) return;
    if (this.bar.style.display === 'none' && document.querySelector('.dock-annotate-group')) return;
    document.querySelectorAll('.dock-annotate-group').forEach((g) => g.remove());
    this.merge();
  }

  destroy() {
    try { this.ro?.disconnect(); } catch (_) { /* ignore */ }
    if (this._onWinResize) window.removeEventListener('resize', this._onWinResize);
    document.removeEventListener('click', this.onClick, true);
    if (this._onDocUp) {
      document.removeEventListener('pointerup', this._onDocUp);
      document.removeEventListener('pointercancel', this._onDocUp);
    }
    document.querySelectorAll('.dock-annotate-group').forEach((g) => g.remove());
    this.canvas?.remove();
    this.board?.remove();
    this.bar?.remove();
    if (this.article) {
      this.article.style.position = this.article.dataset.annotatePrevPos || '';
      delete this.article.dataset.annotatePrevPos;
    }
    document.body.classList.remove('annotate-print');
  }
}

/** 路由层调用：文章页挂载，离开文章页销毁 */
export function syncAnnotator(path) {
  const match = /^\/post\/([^/]+)$/.exec(path || '');
  if (!match) {
    if (active) { active.destroy(); active = null; }
    return;
  }
  const id = decodeURIComponent(match[1]);
  if (active && active.postId === id) {
    active.resyncMerge();
    return;
  }
  if (active) { active.destroy(); active = null; }
  const content = document.querySelector('.post-content');
  if (!content) return;
  try {
    active = new Annotator(id);
    if (merged) active.merge();
  } catch (err) {
    console.warn('批注初始化失败：', err);
  }
}

/** 任务栏重建后通知批注栏重新合并 */
export function notifyDockRebuilt() {
  active?.resyncMerge();
}
