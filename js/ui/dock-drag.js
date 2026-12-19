/**
 * 悬浮坞通用拖拽 / 吸附 / 组合引擎
 * 任务栏与批注栏共用同一套四边吸附、边缘偏移、靠近组合、松开落点逻辑。
 */

export const EDGES = ['top', 'right', 'bottom', 'left'];
export const EDGE_MARGIN = 12;
export const MERGE_DISTANCE = 96;

export function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function isVertical(edge) {
  return edge === 'left' || edge === 'right';
}

/** 沿边可移动的像素范围：元素完整留在视口内 */
export function axisRange(edge, size) {
  const min = EDGE_MARGIN;
  const viewport = isVertical(edge) ? window.innerHeight : window.innerWidth;
  const max = Math.max(min, viewport - size - EDGE_MARGIN);
  return { min, max };
}

/** offset(0~1) -> 边缘方向上的像素 */
export function offsetToPx(edge, size, offset) {
  const { min, max } = axisRange(edge, size);
  return min + clamp(offset) * (max - min);
}

/** 边缘方向上的像素 -> offset(0~1) */
export function pxToOffset(edge, size, px) {
  const { min, max } = axisRange(edge, size);
  if (max <= min) return 0.5;
  return clamp((px - min) / (max - min));
}

/** 读取 { edge, offset } 位置，带校验 */
export function readPos(key, fallback = { edge: 'top', offset: 0.5 }) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    return {
      edge: EDGES.includes(data.edge) ? data.edge : fallback.edge,
      offset: clamp(Number(data.offset ?? fallback.offset) || 0)
    };
  } catch (_) {
    return { ...fallback };
  }
}

export function writePos(key, pos) {
  try { localStorage.setItem(key, JSON.stringify(pos)); } catch (_) { /* ignore */ }
}

/** 根据元素中心点计算最近的吸附边 */
export function nearestEdge(el) {
  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const distances = {
    top: y,
    bottom: window.innerHeight - y,
    left: x,
    right: window.innerWidth - x
  };
  return EDGES.reduce((a, b) => distances[a] <= distances[b] ? a : b);
}

/** 根据元素当前落点计算 { edge, offset }（不写 DOM） */
export function posOf(el) {
  const rect = el.getBoundingClientRect();
  const edge = nearestEdge(el);
  const offset = isVertical(edge)
    ? pxToOffset(edge, rect.height, rect.top)
    : pxToOffset(edge, rect.width, rect.left);
  return { edge, offset };
}

/** 把元素吸附到指定边并完整可见 */
export function applyEdge(el, edge, offset) {
  el.dataset.edge = edge;
  el.style.left = '';
  el.style.top = '';
  el.style.right = '';
  el.style.bottom = '';
  el.style.transform = '';
  const cross = isVertical(edge) ? el.offsetHeight : el.offsetWidth;
  el.style[edge] = `${EDGE_MARGIN}px`;
  const along = offsetToPx(edge, cross, offset);
  if (isVertical(edge)) el.style.top = `${along}px`;
  else el.style.left = `${along}px`;
}

/** 点到元素矩形的最短距离（在矩形内为 0） */
export function distanceTo(el, x, y) {
  const r = el.getBoundingClientRect();
  const dx = Math.max(r.left - x, 0, x - r.right);
  const dy = Math.max(r.top - y, 0, y - r.bottom);
  return Math.hypot(dx, dy);
}

/** 在候选元素集合中找离点最近的一个 */
export function nearestOf(els, x, y, maxDistance = Infinity) {
  let best = null;
  let bestDist = Infinity;
  els.forEach((el) => {
    const d = distanceTo(el, x, y);
    if (d < bestDist) { best = el; bestDist = d; }
  });
  return bestDist <= maxDistance ? { el: best, distance: bestDist } : null;
}

/**
 * 绑定悬浮元素拖拽。
 * opts:
 *   getGrip(el)        返回可拖拽手柄，默认元素本身
 *   onMove(x, y)       拖动中回调（用于吸附预览）
 *   onEnd(x, y)        松开回调，返回 true 表示已自行处理（如组合）
 *   onSnap(pos)        未组合时落点吸附回调
 */
export function bindDrag(el, opts = {}) {
  const grip = opts.getGrip?.(el) || el;
  let dragging = false;
  let offX = 0;
  let offY = 0;

  const start = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('button, a, input, select, textarea')) return;
    const rect = el.getBoundingClientRect();
    offX = e.clientX - rect.left;
    offY = e.clientY - rect.top;
    dragging = true;
    el.classList.add('dragging');
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.right = '';
    el.style.bottom = '';
    el.style.transform = 'none';
    try { grip.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    e.preventDefault();
  };

  const move = (e) => {
    if (!dragging) return;
    el.style.left = `${clamp(e.clientX - offX, 0, window.innerWidth - el.offsetWidth)}px`;
    el.style.top = `${clamp(e.clientY - offY, 0, window.innerHeight - el.offsetHeight)}px`;
    opts.onMove?.(e.clientX, e.clientY);
  };

  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('dragging');
    const x = e?.clientX ?? (el.getBoundingClientRect().left + el.offsetWidth / 2);
    const y = e?.clientY ?? (el.getBoundingClientRect().top + el.offsetHeight / 2);
    const handled = opts.onEnd?.(x, y) === true;
    if (!handled) opts.onSnap?.(posOf(el));
  };

  grip.addEventListener('pointerdown', start);
  grip.addEventListener('pointermove', move);
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
  // 兜底：pointer capture 在合成事件下可能不派发到手柄
  const docEnd = (e) => { if (dragging) end(e); };
  document.addEventListener('pointerup', docEnd);
  document.addEventListener('pointercancel', docEnd);

  return {
    destroy() {
      grip.removeEventListener('pointerdown', start);
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', end);
      grip.removeEventListener('pointercancel', end);
      document.removeEventListener('pointerup', docEnd);
      document.removeEventListener('pointercancel', docEnd);
    }
  };
}
