/**
 * 星三角降压启动互动教学（type=html 文章专用）
 * 包含 6 个互动模块：接线切换、启动流程控制台、六端子接线练习、
 * 参数估算器、上电自检清单、随堂自测。
 * 所有状态限定在文章 DOM 内，语言切换重渲染后可重复绑定。
 */

const boundRoots = new WeakSet();

const WIRING_MODES = {
  star: {
    v: '220 V', vNote: '线电压的 1/√3',
    i: '1 / 3', iNote: '电网输入大幅减小',
    t: '1 / 3', tNote: 'T ∝ U²，启动无力',
    p: '1 / 3', pNote: '仅用于启动阶段',
    barI: 33, barT: 33,
    explain: '<strong>星形启动：</strong>U2、V2、W2 短接成星点，每相绕组只分到 220 V。线电流与转矩都只有三角形全压启动的 1/3，适合风机、水泵、空载机床等轻载启动。'
  },
  delta: {
    v: '380 V', vNote: '线电压全额加在每相绕组',
    i: '1（额定）', iNote: '全压运行电流',
    t: '1（全压启动转矩）', tNote: '可带额定负载',
    p: '1（满功率）', pNote: '长期运行接法',
    barI: 100, barT: 100,
    explain: '<strong>三角运行：</strong>三相绕组首尾相连，每相承受 380 V 线电压，输出额定功率与转矩。KM3 吸合后须长期保持，直到按下停止按钮。'
  }
};

const QUIZ = [
  {
    q: '380 V 电网下，星形启动时每相绕组承受的电压是多少？',
    options: ['220 V', '380 V', '190 V', '110 V'],
    answer: 0,
    explain: '星形接法把三相绕组的尾端短接，每相绕组接在相线与星点之间，承受相电压 380/√3 ≈ 220 V。'
  },
  {
    q: '星形启动的线电流约为三角形全压启动线电流的：',
    options: ['1/2', '1/√3', '1/3', '2/3'],
    answer: 2,
    explain: '电压降为 1/√3 使相电流降为 1/√3，同时星形线电流等于相电流、三角形线电流为 √3 倍相电流，合起来线电流为 1/3。'
  },
  {
    q: '星形启动转矩约为三角形全压启动转矩的：',
    options: ['1/3', '1/√3', '1/2', '1/9'],
    answer: 0,
    explain: '异步电机转矩与定子电压平方成正比 T ∝ U²，(1/√3)² = 1/3，所以起动转矩降为 1/3，这也是星三角不能带重载启动的原因。'
  },
  {
    q: '实施星三角降压启动的电机，铭牌与出线应满足：',
    options: ['380 V 星形运行、3 根出线', '380 V 三角形运行、6 根出线', '220 V 三角形运行、6 根出线', '任意三相电机均可'],
    answer: 1,
    explain: '运行时要接成三角形并承受 380 V，且必须把三相绕组的六个端头全部引出，才能由 KM2/KM3 切换接法。'
  },
  {
    q: 'KM2（星形）与 KM3（三角）之间必须设置：',
    options: ['只需自锁', '电气互锁与机械互锁', '无需任何互锁', '并联熔断器'],
    answer: 1,
    explain: '两者同时吸合会把三相电源经接触器短接造成相间短路，因此必须在对方线圈回路串入常闭辅助触点（电气互锁），并配合机械联锁。'
  },
  {
    q: '切换时让 KM2 先释放、短暂断电后再吸合 KM3，主要目的是：',
    options: ['让电机冷却', '节省电能', '避免 KM2/KM3 重叠造成相间短路', '降低运行噪声'],
    answer: 2,
    explain: '接触器释放与灭弧需要时间，留出断电间隙可确保 KM2 主触点完全断开后再合 KM3，杜绝切换瞬间的相间短路。'
  }
];

const PT = {
  U1: [90, 92], V1: [310, 92], W1: [530, 92],
  U2: [90, 226], V2: [310, 226], W2: [530, 226]
};

const DELTA_LINKS = [['U2', 'V1'], ['V2', 'W1'], ['W2', 'U1']];
const DELTA_PAIRS = DELTA_LINKS.map(([a, b]) => pairKey(a, b));
const deltaLabel = (key) => {
  const pair = DELTA_LINKS.find(([a, b]) => pairKey(a, b) === key);
  return pair ? pair.join('–') : key;
};

function pairKey(a, b) { return [a, b].sort().join('-'); }

function linkPath(a, b) {
  const [x1, y1] = PT[a], [x2, y2] = PT[b];
  const key = pairKey(a, b);
  if (y1 === y2) {
    const bow = key === 'U2-W2' ? 68 : 44;
    return `M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + bow} ${x2} ${y2}`;
  }
  const paths = {
    'U2-V1': `M${x1} ${y1} C150 288 250 188 ${x2} ${y2}`,
    'V2-W1': `M${x1} ${y1} C370 288 470 188 ${x2} ${y2}`,
    'U1-W2': `M${x2} ${y2} C540 312 34 312 ${x1} ${y1}`,
    'U1-V2': `M${x1} ${y1} C34 312 370 288 ${x2} ${y2}`,
    'V1-W2': `M${x2} ${y2} C470 288 586 312 ${x1} ${y1}`
  };
  return paths[key] || `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2} ${x2} ${y2}`;
}

function setText(el, text) { if (el) el.textContent = text; }

export function bindStarDelta() {
  const root = document.querySelector('[data-sd-wiring]');
  if (!root || boundRoots.has(root)) return;
  boundRoots.add(root);

  bindWiring(root);
  bindSimulator(root.closest('.post-content') || document);
  bindPractice(root.closest('.post-content') || document);
  bindCalc(root.closest('.post-content') || document);
  bindChecklist(root.closest('.post-content') || document);
  bindQuiz(root.closest('.post-content') || document);
}

/* ---------- 互动 1：星 / 三角接线切换 ---------- */
function bindWiring(root) {
  const buttons = root.querySelectorAll('[data-sd-mode]');
  const set = (mode) => {
    const cfg = WIRING_MODES[mode] || WIRING_MODES.star;
    root.dataset.sdMode = mode;
    buttons.forEach((b) => {
      const active = b.dataset.sdMode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    setText(root.querySelector('[data-sd-v]'), cfg.v);
    setText(root.querySelector('[data-sd-v-note]'), cfg.vNote);
    setText(root.querySelector('[data-sd-i]'), cfg.i);
    setText(root.querySelector('[data-sd-i-note]'), cfg.iNote);
    setText(root.querySelector('[data-sd-t]'), cfg.t);
    setText(root.querySelector('[data-sd-t-note]'), cfg.tNote);
    setText(root.querySelector('[data-sd-p]'), cfg.p);
    setText(root.querySelector('[data-sd-p-note]'), cfg.pNote);
    const barI = root.querySelector('[data-sd-bar-i]');
    const barT = root.querySelector('[data-sd-bar-t]');
    if (barI) barI.style.width = cfg.barI + '%';
    if (barT) barT.style.width = cfg.barT + '%';
    setText(root.querySelector('[data-sd-bar-i-txt]'), cfg.barI + '%');
    setText(root.querySelector('[data-sd-bar-t-txt]'), cfg.barT + '%');
    const explain = root.querySelector('[data-sd-explain]');
    if (explain) explain.innerHTML = cfg.explain;
  };
  buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.sdMode)));
  set('star');
}

/* ---------- 互动 2：启动流程控制台 ---------- */
function bindSimulator(scope) {
  const sim = scope.querySelector('[data-sd-sim]');
  if (!sim || sim.dataset.sdBound) return;
  sim.dataset.sdBound = '1';

  const leds = {};
  sim.querySelectorAll('[data-sd-led]').forEach((el) => { leds[el.dataset.sdLed] = el; });
  const contacts = Array.from(sim.querySelectorAll('[data-dev]'));
  const rungs = {};
  sim.querySelectorAll('[data-rung]').forEach((el) => { (rungs[el.dataset.rung] ||= []).push(el); });
  const phases = {};
  sim.querySelectorAll('[data-sd-phase]').forEach((el) => { phases[el.dataset.sdPhase] = el; });
  const rotor = sim.querySelector('[data-sd-rotor]');
  const blades = sim.querySelector('[data-sd-blades]');
  const motorTag = sim.querySelector('[data-sd-conn]');
  const speedBar = sim.querySelector('[data-sd-speed]');
  const curBar = sim.querySelector('[data-sd-cur]');
  const torqueBar = sim.querySelector('[data-sd-torque]');
  const speedTxt = sim.querySelector('[data-sd-speed-txt]');
  const curTxt = sim.querySelector('[data-sd-cur-txt]');
  const torqueTxt = sim.querySelector('[data-sd-torque-txt]');
  const progress = sim.querySelector('[data-sd-progress]');
  const note = sim.querySelector('[data-sd-note]');
  const ktSlider = sim.querySelector('[data-sd-kt]');
  const ktVal = sim.querySelector('[data-sd-kt-val]');
  const fastCheck = sim.querySelector('[data-sd-fast]');

  const state = {
    phase: 'idle', elapsed: 0, angle: 0, speed: 0, current: 0, torque: 0,
    kt: Number(ktSlider?.value) || 6, sb1Pulse: 0, sb2Pulse: 0, raf: 0, last: 0
  };

  function devices() {
    const on = state.phase !== 'idle' && state.phase !== 'stopped';
    const km1 = on;
    const kt = km1;
    const star = on && state.phase === 'star';
    const delta = on && state.phase === 'delta';
    return {
      FR: false,
      SB1: state.sb1Pulse > 0,
      SB2: state.sb2Pulse > 0,
      KM1: km1,
      KT: kt,
      'KT-NC': kt && state.phase !== 'star',
      'KT-NO': kt && (state.phase === 'change' || delta),
      KM2: star,
      KM3: delta
    };
  }

  function render() {
    const dev = devices();
    contacts.forEach((el) => el.setAttribute('data-on', dev[el.dataset.dev] ? '1' : '0'));
    Object.keys(rungs).forEach((k) => {
      rungs[k].forEach((el) => el.classList.toggle('is-live', !!dev[k.toUpperCase()]));
    });

    const labels = {
      KM1: dev.KM1 ? '吸合' : '断开',
      KM2: dev.KM2 ? '吸合' : '断开',
      KM3: dev.KM3 ? '吸合' : '断开',
      KT: !dev.KT ? '未计时' : (state.phase === 'star' ? '计时中' : '已到时')
    };
    Object.keys(leds).forEach((k) => {
      const el = leds[k];
      const b = el.querySelector('b');
      if (b) b.textContent = labels[k] || '断开';
      el.classList.toggle('is-on', !!dev[k]);
      el.classList.toggle('is-warn', state.phase === 'change' && (k === 'KM2' || k === 'KM3'));
    });

    Object.keys(phases).forEach((k) => phases[k].classList.toggle('is-active', k === state.phase));

    const pct = (v) => Math.max(0, Math.min(100, v));
    if (speedBar) speedBar.style.width = pct(state.speed) + '%';
    if (curBar) curBar.style.width = pct(state.current / 6) + '%';
    if (torqueBar) torqueBar.style.width = pct(state.torque / 1.8 * 100) + '%';
    setText(speedTxt, Math.round(state.speed) + '%');
    setText(curTxt, state.current.toFixed(1) + '% Iₑ');
    setText(torqueTxt, Math.round(state.torque / 1.8 * 100) + '%');

    if (rotor) rotor.classList.toggle('is-running', state.speed > 3);
    if (blades) blades.setAttribute('transform', `rotate(${state.angle.toFixed(1)} 60 60)`);
    if (motorTag) {
      motorTag.className = 'sd-motor-tag' + (state.phase === 'star' ? ' is-star' : state.phase === 'delta' ? ' is-delta' : '');
      motorTag.textContent = state.phase === 'star' ? '星形 220 V' : state.phase === 'delta' ? '三角 380 V' : state.phase === 'change' ? '切换间隙' : state.phase === 'stopped' ? '已停止' : '未通电';
    }
    if (progress) {
      progress.style.width = (state.phase === 'star' ? Math.min(100, state.elapsed / state.kt * 100) : (state.phase === 'idle' || state.phase === 'stopped' ? 0 : 100)) + '%';
    }
    if (note) {
      const left = Math.max(0, state.kt - state.elapsed).toFixed(1);
      if (state.phase === 'star') {
        note.innerHTML = `<strong>① 星形启动：</strong>KM1、KM2 吸合，绕组承受 220 V；KT 计时中，还剩 <strong>${left} s</strong> 切换到三角形。`;
      } else if (state.phase === 'change') {
        note.innerHTML = '<strong>② 断电换向：</strong>KM2 已先释放，留出灭弧间隙；此时 KM2、KM3 均断开，严防相间短路。';
      } else if (state.phase === 'delta') {
        note.innerHTML = '<strong>③ 三角运行：</strong>KM3 吸合、KM2 被互锁锁定，绕组全压 380 V；切换瞬间电流与转矩跃升，随后随转速回升而回落。';
      } else if (state.phase === 'stopped') {
        note.innerHTML = '<strong>④ 已停止：</strong>SB1 切断 KM1 自锁，KT 复位、KM3 释放，电机自由停车。可再次按「启动 SB2」。';
      } else {
        note.innerHTML = `按下「启动 SB2」开始一次完整的星三角启动演示。当前 KT 延时 <strong>${state.kt} s</strong>，可拖动下方滑块调整。`;
      }
    }
  }

  function tick(ts) {
    if (!state.last) state.last = ts;
    const realDt = Math.min(0.06, (ts - state.last) / 1000);
    state.last = ts;
    const simDt = realDt * (fastCheck?.checked ? 4 : 1);
    if (state.sb1Pulse > 0) state.sb1Pulse = Math.max(0, state.sb1Pulse - realDt);
    if (state.sb2Pulse > 0) state.sb2Pulse = Math.max(0, state.sb2Pulse - realDt);

    if (state.phase === 'star') {
      state.elapsed += simDt;
      const p = Math.min(1, state.elapsed / state.kt);
      state.speed = 86 * (1 - Math.exp(-3.2 * p));
      state.current = 2.0 - 0.9 * p;
      state.torque = 0.6 * (1 - 0.55 * p);
      if (state.elapsed >= state.kt) {
        state.phase = 'change';
        state.elapsed = 0;
      }
    } else if (state.phase === 'change') {
      state.elapsed += realDt;
      state.speed = Math.min(92, state.speed + 12 * realDt);
      state.current = 0.1;
      state.torque = 0.05;
      if (state.elapsed >= (fastCheck?.checked ? 0.28 : 0.6)) {
        state.phase = 'delta';
        state.elapsed = 0;
      }
    } else if (state.phase === 'delta') {
      state.elapsed += simDt;
      const p = Math.min(1, state.elapsed / 2.4);
      state.speed = 92 + 8 * (1 - Math.exp(-2.6 * p));
      state.current = 6.0 * Math.exp(-2.6 * p) + 1.0;
      state.torque = 1.8 * Math.exp(-2.6 * p) + 0.45;
    } else {
      state.speed = Math.max(0, state.speed - 45 * realDt);
      state.current = 0;
      state.torque = 0;
    }

    state.angle = (state.angle + state.speed * 0.75 * realDt) % 360;
    render();
    state.raf = requestAnimationFrame(tick);
  }

  sim.querySelector('[data-sd-action="start"]')?.addEventListener('click', () => {
    state.phase = 'star';
    state.elapsed = 0;
    state.sb2Pulse = 0.25;
    state.kt = Number(ktSlider?.value) || 6;
    if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
  });
  sim.querySelector('[data-sd-action="stop"]')?.addEventListener('click', () => {
    state.phase = 'stopped';
    state.elapsed = 0;
    state.sb1Pulse = 0.25;
    state.current = 0;
    state.torque = 0;
  });
  sim.querySelector('[data-sd-action="reset"]')?.addEventListener('click', () => {
    state.phase = 'idle';
    state.elapsed = 0;
    state.speed = 0;
    state.current = 0;
    state.torque = 0;
  });
  ktSlider?.addEventListener('input', () => {
    state.kt = Number(ktSlider.value) || 6;
    setText(ktVal, state.kt + ' s');
  });
  render();
}

/* ---------- 互动 3：六端子接线练习 ---------- */
function bindPractice(scope) {
  const box = scope.querySelector('[data-sd-practice]');
  if (!box || box.dataset.sdBound) return;
  box.dataset.sdBound = '1';

  const svg = box.querySelector('[data-sd-links]');
  const pts = Array.from(box.querySelectorAll('[data-sd-pt]'));
  const targets = box.querySelectorAll('[data-sd-target]');
  const taskText = box.querySelector('[data-sd-task-text]');
  const linkList = box.querySelector('[data-sd-link-list]');
  const feedback = box.querySelector('[data-sd-feedback]');

  const state = { target: 'star', links: [], selected: null, hints: 0 };

  function render() {
    svg.innerHTML = state.links.map((pair) => {
      const [a, b] = pair.split('|');
      return `<path class="sd-link" data-sd-link="${pair}" d="${linkPath(a, b)}" data-a="${a}" data-b="${b}"/>`;
    }).join('');
    const used = new Set(state.links.flatMap((s) => s.split('|')));
    pts.forEach((p) => {
      p.classList.toggle('is-selected', p.dataset.sdPt === state.selected);
      p.classList.toggle('is-done', used.has(p.dataset.sdPt) && state.links.length >= (state.target === 'star' ? 2 : 3));
    });
    svg.querySelectorAll('.sd-link').forEach((path) => {
      path.addEventListener('click', () => {
        state.links = state.links.filter((x) => x !== path.dataset.sdLink);
        setFeedback('已拆除一根连线，请继续。', '');
        render();
      });
    });
    setText(linkList, '已连：' + (state.links.length ? state.links.map((x) => x.replace('|', '—')).join('，') : '暂无'));
    if (taskText) {
      taskText.innerHTML = state.target === 'star'
        ? '<strong>任务 A · 星形接法</strong><p>把 U2、V2、W2 三个尾端短接在一起（提示：需要 2 根短接线即可把三个端子连通）。</p>'
        : '<strong>任务 B · 三角形接法</strong><p>依次把 U2 接 V1、V2 接 W1、W2 接 U1，共 3 根跨接线，构成首尾相连的闭环。</p>';
    }
  }

  function setFeedback(msg, kind) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className = 'sd-practice-feedback' + (kind ? ' is-' + kind : '');
  }

  function check() {
    const links = state.links.map((s) => s.split('|').sort().join('-'));
    if (!links.length) { setFeedback('还没有连线，先点击两个端子试试。', 'bad'); return false; }
    if (state.target === 'star') {
      const badTop = links.filter((k) => /[UVW]1/.test(k));
      if (badTop.length) { setFeedback('U1/V1/W1 已接三相电源，星形接法只需把 U2、V2、W2 三个尾端短接，不要动首端。', 'bad'); return false; }
      const g = { U2: new Set(), V2: new Set(), W2: new Set() };
      links.forEach((k) => {
        const [a, b] = k.split('-');
        g[a].add(b); g[b].add(a);
      });
      const seen = new Set(), stack = ['U2'];
      while (stack.length) {
        const n = stack.pop();
        if (seen.has(n)) continue;
        seen.add(n);
        g[n].forEach((m) => stack.push(m));
      }
      if (seen.size === 3) {
        setFeedback('✔ 正确！U2、V2、W2 短接成星点，三相绕组承受 220 V，这就是 KM2 吸合时的接法。' + (links.length > 2 ? '（多连了一根，电气上等效，实际只需 2 根）' : ''), 'ok');
        return true;
      }
      setFeedback('还没把三个尾端全部连通：请再用短接线把剩下的尾端并到星点上。', 'bad');
      return false;
    }
    const missing = DELTA_PAIRS.filter((k) => !links.includes(k));
    const extra = links.filter((k) => !DELTA_PAIRS.includes(k));
    if (extra.length) {
      const isY = extra.some((k) => /^U2-(V2|W2)$|^V2-W2$/.test(k));
      setFeedback(isY
        ? '这条是星形的「尾端互连」，三角形要把每相尾端接到下一相首端：U2–V1、V2–W1、W2–U1。'
        : '有接错的跨接线，请点它删除后按 U2–V1、V2–W1、W2–U1 重新连接。', 'bad');
      return false;
    }
    if (missing.length) {
      setFeedback('还差 ' + missing.length + ' 根：' + missing.map(deltaLabel).join('、') + '。继续点选对应端子。', 'bad');
      return false;
    }
    setFeedback('✔ 正确！U2–V1、V2–W1、W2–U1 首尾相连成三角形，每相绕组承受 380 V，这就是 KM3 吸合时的接法。', 'ok');
    return true;
  }

  pts.forEach((p) => {
    p.addEventListener('click', () => {
      const id = p.dataset.sdPt;
      if (!state.selected) {
        state.selected = id;
        setFeedback(id + ' 已选中，再点另一个端子完成连线。', '');
      } else if (state.selected === id) {
        state.selected = null;
        setFeedback('已取消选中。', '');
      } else {
        const key = [state.selected, id].sort().join('|');
        if (state.links.includes(key)) {
          state.links = state.links.filter((x) => x !== key);
          setFeedback('已拆除 ' + key.replace('|', '—') + '。', '');
        } else {
          state.links.push(key);
          setFeedback('已连接 ' + key.replace('|', '—') + '，可点连线撤销或点「检查接线」。', '');
        }
        state.selected = null;
      }
      render();
    });
  });

  targets.forEach((btn) => btn.addEventListener('click', () => {
    state.target = btn.dataset.sdTarget;
    state.links = [];
    state.selected = null;
    state.hints = 0;
    targets.forEach((b) => b.classList.toggle('is-active', b === btn));
    setFeedback(state.target === 'star' ? '任务 A：把 U2、V2、W2 三个尾端短接。' : '任务 B：连成 U2–V1、V2–W1、W2–U1。', '');
    render();
  }));

  box.querySelector('[data-sd-check]')?.addEventListener('click', check);
  box.querySelector('[data-sd-clear]')?.addEventListener('click', () => {
    state.links = [];
    state.selected = null;
    setFeedback('连线已清空，重新开始。', '');
    render();
  });
  box.querySelector('[data-sd-hint]')?.addEventListener('click', () => {
    state.hints += 1;
    if (state.target === 'star') {
      setFeedback('提示：星形只需要 2 根线，先连 U2—V2，再连 V2—W2（或 U2—W2）。', '');
    } else {
      const ans = DELTA_LINKS[Math.min(state.hints - 1, 2)];
      setFeedback('提示：先连 ' + ans.join('—') + '，再完成另外两根跨接线。', '');
    }
  });
  render();
}

/* ---------- 互动 4：参数估算器 ---------- */
function bindCalc(scope) {
  const box = scope.querySelector('[data-sd-calc]');
  if (!box || box.dataset.sdBound) return;
  box.dataset.sdBound = '1';

  const inputs = {};
  box.querySelectorAll('[data-sd-in]').forEach((el) => { inputs[el.dataset.sdIn] = el; });
  const outs = {};
  box.querySelectorAll('[data-sd-out]').forEach((el) => { outs[el.dataset.sdOut] = el; });
  const noteEl = box.querySelector('[data-sd-calc-note]');

  function calc() {
    const p = Math.max(0.1, Number(inputs.p.value) || 0.1);
    const u = Math.max(100, Number(inputs.u.value) || 380);
    const eta = Math.min(99, Math.max(50, Number(inputs.eta.value) || 90)) / 100;
    const pf = Math.min(0.99, Math.max(0.5, Number(inputs.pf.value) || 0.85));
    const ki = Math.max(2, Number(inputs.ki.value) || 6);
    const kt = Math.max(1, Number(inputs.kt.value) || 6);
    const ie = p * 1000 / (Math.sqrt(3) * u * eta * pf);
    const dol = ki * ie;
    const star = dol / 3;
    const frLo = ie * 0.95, frHi = ie * 1.05;
    let ktRange = '12～20 s';
    if (p <= 7.5) ktRange = '3～5 s';
    else if (p <= 22) ktRange = '5～8 s';
    else if (p <= 45) ktRange = '8～12 s';

    setText(outs.ie, ie.toFixed(1) + ' A');
    setText(outs.dol, dol.toFixed(0) + ' A');
    setText(outs.star, star.toFixed(0) + ' A');
    setText(outs.torque, '0.6 × Tₑ');
    setText(outs.fr, frLo.toFixed(1) + '～' + frHi.toFixed(1) + ' A');
    setText(outs.kt, ktRange);
    if (noteEl) {
      noteEl.innerHTML = `以 <strong>${p} kW / ${u} V</strong> 为例：全压启动冲击约 <strong>${dol.toFixed(0)} A</strong>，星形启动降到约 <strong>${star.toFixed(0)} A</strong>，切换回三角形瞬间电流会再次跃升。请确认负载启动转矩不超过 <strong>0.6 Tₑ</strong>（约额定转矩 60%），并把 FR 整定在 <strong>${ie.toFixed(1)} A</strong> 附近；当前 KT 设为 ${kt} s，${kt < 3 || kt > 20 ? '建议按上表经验值复核。' : '处于常见经验范围内。'}`;
    }
  }
  Object.values(inputs).forEach((el) => el?.addEventListener('input', calc));
  calc();
}

/* ---------- 互动 5：安全自检清单 ---------- */
function bindChecklist(scope) {
  const box = scope.querySelector('[data-sd-checklist]');
  if (!box || box.dataset.sdBound) return;
  box.dataset.sdBound = '1';
  const checks = Array.from(box.querySelectorAll('input[type="checkbox"]'));
  const countEl = box.querySelector('[data-sd-count]');
  const update = () => {
    const n = checks.filter((c) => c.checked).length;
    setText(countEl, `${n} / ${checks.length} 已确认` + (n === checks.length ? ' · 可以合闸试车' : ''));
  };
  checks.forEach((c) => c.addEventListener('change', update));
  update();
}

/* ---------- 互动 6：随堂自测 ---------- */
function bindQuiz(scope) {
  const box = scope.querySelector('[data-sd-quiz]');
  if (!box || box.dataset.sdBound) return;
  box.dataset.sdBound = '1';
  const list = box.querySelector('[data-sd-quiz-list]');
  const scoreEl = box.querySelector('[data-sd-score]');
  const summaryEl = box.querySelector('[data-sd-quiz-summary]');
  const answers = new Array(QUIZ.length).fill(null);

  function render() {
    list.innerHTML = QUIZ.map((item, qi) => `
      <div class="sd-q">
        <div class="sd-q-title"><em>${qi + 1}.</em>${item.q}</div>
        <div class="sd-q-options">
          ${item.options.map((opt, oi) => `<button type="button" class="sd-q-opt" data-qi="${qi}" data-oi="${oi}">${String.fromCharCode(65 + oi)}. ${opt}</button>`).join('')}
        </div>
        ${answers[qi] !== null ? `<div class="sd-q-explain">${answers[qi] === item.answer ? '✔ 回答正确。' : '✘ 回答有误。正确答案：' + String.fromCharCode(65 + item.answer) + '。'}${item.explain}</div>` : ''}
      </div>`).join('');
    list.querySelectorAll('.sd-q-opt').forEach((btn) => btn.addEventListener('click', () => {
      const qi = Number(btn.dataset.qi), oi = Number(btn.dataset.oi);
      if (answers[qi] !== null) return;
      answers[qi] = oi;
      render();
    }));
    list.querySelectorAll('.sd-q').forEach((qEl, qi) => {
      if (answers[qi] === null) return;
      qEl.querySelectorAll('.sd-q-opt').forEach((btn, oi) => {
        btn.disabled = true;
        if (oi === QUIZ[qi].answer) btn.classList.add('is-right');
        else if (oi === answers[qi]) btn.classList.add('is-wrong');
      });
    });
    const score = answers.reduce((acc, a, i) => acc + (a === QUIZ[i].answer ? 1 : 0), 0);
    setText(scoreEl, `得分 ${score} / ${QUIZ.length}`);
    if (answers.every((a) => a !== null)) {
      setText(summaryEl, score === QUIZ.length ? '全对！星三角启动已经掌握了。' : score >= 4 ? '不错，再回看错题解析巩固一下。' : '建议重读第二、三节后再来一次。');
    } else {
      setText(summaryEl, '');
    }
  }
  box.querySelector('[data-sd-quiz-reset]')?.addEventListener('click', () => {
    answers.fill(null);
    render();
  });
  render();
}
