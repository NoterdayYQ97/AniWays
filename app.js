/*!
 * AniWays — 用剪辑软件的方式做演示文稿
 * Copyright 2026 NoterdayYQ97
 * Licensed under the GNU Affero General Public License, Version 3.0 (see LICENSE and NOTICE).
 */
'use strict';
(function(){
  /* ============ 0. tiny helpers ============ */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, d = 2) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
  const clone = o => JSON.parse(JSON.stringify(o));
  const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad2 = n => String(n).padStart(2, '0');
  const fmtTime = t => { t = Math.max(0, t); const m = Math.floor(t / 60); const s = t - m * 60; return pad2(m) + ':' + s.toFixed(2).padStart(5, '0'); };
  const fmtDur = t => (Math.round(t * 10) / 10).toFixed(1) + 's';

  const STORE_KEY = 'aniways.v0.01.project';
  const FPS = 60;
  const EASE = {
    linear: t => t,
    easeIn: t => t * t,
    easeOut: t => 1 - Math.pow(1 - t, 2),
    easeInOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    easeOutBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };
  const EASE_LABELS = { linear: '线性', easeIn: '缓入', easeOut: '缓出', easeInOut: '缓入缓出', easeOutBack: '回弹' };
  const KPROPS = {
    x:        { label: 'X 位置',   unit: 'px',  color: '#23F5BF' },
    y:        { label: 'Y 位置',   unit: 'px',  color: '#b8b8b8' },
    scale:    { label: '缩放',     unit: '×',   color: '#b8b8b8' },
    rotation: { label: '旋转',     unit: '°',   color: '#fb923c' },
    opacity:  { label: '不透明度', unit: '%',   color: '#c0c0c0' }
  };

  /* ============ 1. default demo project ============ */
  function kf(t, v, e) { return e ? { t: t, v: v, e: e } : { t: t, v: v }; }
  function tr(...arr) { return arr.map(x => Array.isArray(x) ? kf(x[0], x[1], x[2]) : x); }
  function tx(o) {
    return Object.assign({ type: 'text', rotation: 0, scale: 1, opacity: 1, blur: 0,
      fontWeight: 500, lineHeight: 1.25, letterSpacing: 0, align: 'left', valign: 'top' }, o);
  }
  function sh(o) {
    return Object.assign({ type: 'shape', shape: 'rect', rotation: 0, scale: 1, opacity: 1, blur: 0, radius: 0 }, o);
  }

  function buildDefaultProject() {
    const s1 = {
      id: 's1', name: '开场', duration: 5,
      bg: 'radial-gradient(1250px 820px at 86% -12%, #393939 0%, #1e1e1e 46%, #0f0f0f 100%)',
      elements: [
        sh({ id: 's1-halo', name: '暖光', shape: 'ellipse', x: 1250, y: 170, w: 610, h: 610, fill: '#ff8a1f', opacity: .13, blur: 70 }),
        tx({ id: 's1-index', name: '页号 01', x: 1570, y: 640, w: 270, h: 260, text: '01', fontSize: 190, fontWeight: 800, color: '#2d2d2d', lineHeight: 1, align: 'right' }),
        sh({ id: 's1-orb', name: '橙色星球', shape: 'ellipse', x: 1320, y: 270, w: 400, h: 400,
          fill: 'radial-gradient(circle at 32% 28%, #ffd7a5 0%, #ffa04d 30%, #ff7a18 68%, #c6490a 100%)',
          tracks: { y: tr([0, 270, 'easeInOut'], [2.5, 240, 'easeInOut'], [5, 270]) } }),
        tx({ id: 's1-kicker', name: 'Kicker', x: 120, y: 112, w: 1100, h: 34, text: 'ANIWAYS  ·  V0.01  ·  KEYFRAME DECK', fontSize: 22, fontWeight: 700, color: '#23F5BF', letterSpacing: 3.5, lineHeight: 1.2 }),
        tx({ id: 's1-title', name: '标题', x: 106, y: 212, w: 1200, h: 385, text: '让每一页\n都动起来', fontSize: 140, fontWeight: 800, color: '#fafafa', lineHeight: 1.08, letterSpacing: -4,
          tracks: { opacity: tr([0, 0, 'easeOut'], [.55, 1]), y: tr([0, 262, 'easeOut'], [.55, 212]) } }),
        tx({ id: 's1-sub', name: '副标题', x: 120, y: 640, w: 1000, h: 56, text: '用剪辑的方式，做一场演示。', fontSize: 38, fontWeight: 500, color: '#b3b3b3' }),
        sh({ id: 's1-rule', name: '橙线', shape: 'rect', x: 120, y: 730, w: 86, h: 6, fill: '#FF8A1F' }),
        tx({ id: 's1-hint', name: '提示', x: 120, y: 760, w: 1000, h: 36, text: '打关键帧  ·  拖时间轴  ·  按 F5 演示', fontSize: 22, color: '#929292' }),
        sh({ id: 's1-dot', name: '青色圆点', shape: 'ellipse', x: 1666, y: 800, w: 90, h: 90, fill: '#23F5BF', opacity: .92,
          tracks: { opacity: tr([1.0, 0, 'easeOut'], [1.45, .92]) } })
      ]
    };
    const s2 = {
      id: 's2', name: '时间轴', duration: 5,
      bg: 'linear-gradient(135deg, #121212 0%, #181818 58%, #1e1e1e 100%)',
      elements: [
        tx({ id: 's2-kicker', name: 'Kicker', x: 120, y: 92, w: 800, h: 30, text: '01  /  THE TIMELINE', fontSize: 22, fontWeight: 700, color: '#23F5BF', letterSpacing: 3.5 }),
        tx({ id: 's2-title', name: '标题', x: 112, y: 136, w: 1300, h: 215, text: '把时间轴，\n当成你的分镜表。', fontSize: 76, fontWeight: 800, color: '#fafafa', lineHeight: 1.15, letterSpacing: -1,
          tracks: { opacity: tr([0, 0, 'easeOut'], [.5, 1]), y: tr([0, 186, 'easeOut'], [.5, 136]) } }),
        tx({ id: 's2-sub', name: '副标题', x: 120, y: 370, w: 1200, h: 40, text: '页是片段，元素是图层，关键帧是剪辑点。', fontSize: 27, color: '#b3b3b3' })
      ]
    };
    const cards = [
      ['01', '拖播放头', '选到想改的那一秒。\n画面会跟着时间变。'],
      ['02', '打关键帧', '点 ◆ 记下这一秒的值。\n下一次改值，就自动多一帧。'],
      ['03', '套一个动效', '左侧「动效」点一下。\n不写代码也能开场。'],
      ['04', '按 F5 演示', '离开编辑器。\n看它真的动起来。']
    ];
    cards.forEach(function(c, i) {
      const x = 120 + i * 407;
      s2.elements.push(sh({ id: 's2-card' + i, name: '卡片 ' + (i + 1), shape: 'round', x: x, y: 484, w: 381, h: 248, radius: 24, fill: '#1a1a1a' }));
      s2.elements.push(tx({ id: 's2-num' + i, name: '编号 ' + c[0], x: x + 24, y: 500, w: 120, h: 52, text: c[0], fontSize: 42, fontWeight: 800, color: '#FF9A45', lineHeight: 1.1 }));
      s2.elements.push(tx({ id: 's2-h' + i, name: '小标题 ' + c[1], x: x + 24, y: 556, w: 330, h: 40, text: c[1], fontSize: 30, fontWeight: 700, color: '#f7f7f7' }));
      s2.elements.push(tx({ id: 's2-d' + i, name: '说明 ' + c[1], x: x + 24, y: 606, w: 336, h: 86, text: c[2], fontSize: 19, color: '#a3a3a3', lineHeight: 1.5 }));
      s2.elements.push(tx({ id: 's2-dia' + i, name: '菱形标记', x: x + 24, y: 698, w: 200, h: 22, text: '◆  关键帧', fontSize: 16, fontWeight: 600, color: '#23F5BF', letterSpacing: 1 }));
    });

    const s3 = {
      id: 's3', name: '轮到你了', duration: 5,
      bg: 'radial-gradient(900px 640px at 14% 108%, #2f2f2f 0%, #121212 62%)',
      elements: [
        tx({ id: 's3-kicker', name: 'Kicker', x: 120, y: 92, w: 800, h: 30, text: '02  /  YOUR TURN', fontSize: 22, fontWeight: 700, color: '#23F5BF', letterSpacing: 3.5 }),
        tx({ id: 's3-title', name: '标题', x: 114, y: 136, w: 1200, h: 118, text: '现在，轮到你了。', fontSize: 92, fontWeight: 800, color: '#fafafa', lineHeight: 1.15, letterSpacing: -2,
          tracks: { opacity: tr([0, 0, 'easeOut'], [.5, 1]), y: tr([0, 180, 'easeOut'], [.5, 136]) } }),
        sh({ id: 's3-card', name: 'v0.01 卡片', shape: 'round', x: 1260, y: 258, w: 540, h: 380, radius: 30, fill: '#1a1a1a' }),
        tx({ id: 's3-card-k', name: '卡片 kicker', x: 1300, y: 292, w: 420, h: 26, text: 'ANIWAYS', fontSize: 20, fontWeight: 700, color: '#23F5BF', letterSpacing: 4 }),
        tx({ id: 's3-card-v', name: '版本号', x: 1290, y: 326, w: 470, h: 92, text: 'v0.01', fontSize: 74, fontWeight: 800, color: '#FF9A45', lineHeight: 1.05 }),
        tx({ id: 's3-card-h', name: '卡片标题', x: 1300, y: 438, w: 440, h: 44, text: '先试试，再改。', fontSize: 34, fontWeight: 700, color: '#f7f7f7' }),
        tx({ id: 's3-card-d', name: '卡片说明', x: 1300, y: 502, w: 440, h: 70, text: '本地编辑  ·  HTML 输出  ·  无账号', fontSize: 19, color: '#a3a3a3', lineHeight: 1.6 })
      ]
    };
    const lines = [
      ['01', '选中元素 → 右侧改位置、旋转、缩放、模糊。'],
      ['02', '拖播放头到某一秒 → 点 ◆ 打关键帧。'],
      ['03', '去左侧「动效」套预设 → 按 F5 看它动。']
    ];
    lines.forEach(function(l, i) {
      const y = 306 + i * 80;
      s3.elements.push(tx({ id: 's3-n' + i, name: '步骤号 ' + l[0], x: 120, y: y, w: 60, h: 36, text: l[0], fontSize: 25, fontWeight: 800, color: '#FF9A45', lineHeight: 1.4 }));
      s3.elements.push(tx({ id: 's3-t' + i, name: '步骤 ' + l[0], x: 188, y: y, w: 1000, h: 45, text: l[1], fontSize: 29, color: '#f0f0f0', lineHeight: 1.4 }));
    });
    s3.elements.push(tx({ id: 's3-foot', name: '底部提示', x: 120, y: 590, w: 1000, h: 40, text: '做完以后，导出 HTML。发给朋友，双击打开。', fontSize: 22, color: '#929292' }));

    return {
      version: 1, name: 'AniWays 示例稿 · 让每一页都动起来',
      width: 1920, height: 1080, assets: [],
      slides: [s1, s2, s3]
    };
  }

  function buildBlankProject() {
    return {
      version: 1, name: '未命名草稿', width: 1920, height: 1080, assets: [],
      slides: [{ id: uid('slide'), name: '幻灯片 1', duration: 5, bg: '#161616', elements: [] }]
    };
  }

  /* ============ 2. state / history / persistence ============ */
  let savedProjectAtBoot = null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.slides) && p.slides.length) savedProjectAtBoot = p; }
  } catch (e) {}
  // v0.01: default is the home screen (no draft). project only becomes real after the user creates / opens one.
  let project = savedProjectAtBoot || buildBlankProject();

  const ui = {
    time: 0,                 // global timeline time (seconds)
    playing: false,
    selectedId: null,
    selectedKey: null,
    selectedLoopId: null,
    kfRange: null,
    kfSel: [],
    leftTab: 'assets',
    zoom: 1,
    pxPerSec: 80,
    lastSlideIdx: -1,
    historyPending: false,
    present: { on: false, idx: 0, time: 0, playing: false, last: 0 },
    lastSaved: '',
    fonts: null
  };

  const undoStack = [];
  const redoStack = [];

  function totalDuration() { return project.slides.reduce((a, s) => a + Math.max(.5, s.duration || 5), 0); }
  function slideStarts() {
    let t = 0; return project.slides.map(s => { const st = t; t += Math.max(.5, s.duration || 5); return st; });
  }
  function slideIndexAt(t) {
    const s = slideStarts();
    if (!s.length) return 0;
    let i = s.length - 1;
    for (let k = 0; k < s.length; k++) { if (t >= s[k] && t < s[k] + Math.max(.5, project.slides[k].duration || 5)) { i = k; break; } }
    if (t <= 0) i = 0;
    return i;
  }
  function getSlide() { return project.slides[slideIndexAt(ui.time)]; }
  function getLocalTime(idx) { const i = idx == null ? slideIndexAt(ui.time) : idx; return Math.max(0, ui.time - slideStarts()[i]); }
  function getSelected() {
    const sl = getSlide(); if (!sl || !ui.selectedId) return null;
    return sl.elements.find(e => e.id === ui.selectedId) || null;
  }
  function ensureValidSelection() {
    if (!getSelected()) ui.selectedId = null;
    if (ui.kfSel && ui.kfSel.length && !ui.kfSel.some(function(s) { return s.elId === ui.selectedId; })) { ui.kfSel = []; ui.kfRange = null; }
    if (ui.selectedKey && ui.selectedKey.elId !== ui.selectedId) ui.selectedKey = null;
    if (ui.kfRange && ui.kfRange.elId !== ui.selectedId) ui.kfRange = null;
    if (ui.selectedLoopId) { const ls = getSlide().loops || []; if (!ls.some(function(l) { return l.id === ui.selectedLoopId; })) ui.selectedLoopId = null; }
  }

  function snapshot() {
    return JSON.stringify({ project: project, time: ui.time, selectedId: ui.selectedId });
  }
  function pushUndo() {
    undoStack.push(snapshot());
    if (undoStack.length > 60) undoStack.shift();
    redoStack.length = 0;
    refreshUndoButtons();
  }
  function restoreSnap(snap) {
    const o = JSON.parse(snap);
    project = o.project; ui.time = clamp(o.time || 0, 0, totalDuration()); ui.selectedId = o.selectedId || null;
    ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null; ui.selectedLoopId = null;
    ui.playing = false;
    renderAll(); scheduleSave();
  }
  function undo() { if (!undoStack.length) return; redoStack.push(snapshot()); restoreSnap(undoStack.pop()); toast('撤销'); refreshUndoButtons(); }
  function redo() { if (!redoStack.length) return; undoStack.push(snapshot()); restoreSnap(redoStack.pop()); toast('重做'); refreshUndoButtons(); }
  function refreshUndoButtons() {
    const u = $('#btnUndo'), r = $('#btnRedo');
    if (u) u.disabled = !undoStack.length;
    if (r) r.disabled = !redoStack.length;
  }

  let saveTimer = 0;
  function scheduleSave() {
    const lbl = $('#saveLabel'), box = lbl ? lbl.parentElement : null;
    if (box) box.classList.add('saving');
    if (lbl) lbl.textContent = '保存中…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(doSave, 250);
  }
  function doSave() {
    const lbl = $('#saveLabel'), box = lbl ? lbl.parentElement : null;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(project)); if (lbl) lbl.textContent = '已保存到本机'; if (box) box.classList.remove('error'); }
    catch (e) { if (lbl) lbl.textContent = '本地存储不可用'; if (box) box.classList.add('error'); }
    if (box) box.classList.remove('saving');
  }

  window.addEventListener('error', function(e) { toast('脚本错误：' + (e.message || 'unknown')); });

  /* ============ 3. keyframe evaluation ============ */
  function baseVal(el, prop) {
    if (prop === 'scale') return el.scale == null ? 1 : el.scale;
    if (prop === 'opacity') return el.opacity == null ? 1 : el.opacity;
    if (prop === 'rotation') return el.rotation || 0;
    return el[prop] == null ? 0 : el[prop];
  }
  function evalProp(el, prop, t) {
    const tr = el.tracks && el.tracks[prop];
    if (!tr || !tr.length) return baseVal(el, prop);
    if (t <= tr[0].t) return tr[0].v;
    if (t >= tr[tr.length - 1].t) return tr[tr.length - 1].v;
    for (let i = 0; i < tr.length - 1; i++) {
      const a = tr[i], b = tr[i + 1];
      if (t >= a.t && t < b.t) {
        const span = (b.t - a.t) || 1;
        const raw = (t - a.t) / span;
        const e = (EASE[a.e] || EASE.linear)(raw);
        return a.v + (b.v - a.v) * e;
      }
    }
    return tr[tr.length - 1].v;
  }
  function trackOf(el, prop) { return (el.tracks && el.tracks[prop]) || null; }
  function sortTrack(tr) { tr.sort(function(a, b) { return a.t - b.t; }); }
  function keyAt(el, prop, t, tol) {
    const tr = el.tracks && el.tracks[prop]; if (!tr || !tr.length) return null;
    tol = tol == null ? .02 : tol;
    for (let i = 0; i < tr.length; i++) { if (Math.abs(tr[i].t - t) <= tol) return tr[i]; }
    return null;
  }
  function setKeyframeValue(el, prop, t, v) {
    if (!el.tracks) el.tracks = {};
    let tr = el.tracks[prop];
    if (!tr) tr = el.tracks[prop] = [];
    const k = keyAt(el, prop, t);
    if (k) k.v = v;
    else { tr.push({ t: round(t, 3), v: v, e: 'linear' }); sortTrack(tr); }
  }
  function setPropAtTime(el, prop, v) {
    const tr = el.tracks && el.tracks[prop];
    if (tr && tr.length) setKeyframeValue(el, prop, getLocalTime(), v);
    else el[prop] = v;
  }
  function toggleKeyframe(prop) {
    const el = getSelected(); if (!el) { toast('先在画布上选中一个元素'); return; }
    const t = getLocalTime();
    pushUndo();
    if (!el.tracks) el.tracks = {};
    let tr = el.tracks[prop];
    const k = keyAt(el, prop, t);
    if (k) {
      tr.splice(tr.indexOf(k), 1);
      if (!tr.length) delete el.tracks[prop];
      toast(KPROPS[prop].label + '：已删除 ' + t.toFixed(2) + 's 的关键帧');
    } else {
      if (!tr) tr = el.tracks[prop] = [];
      tr.push({ t: round(t, 3), v: evalProp(el, prop, t), e: 'linear' });
      sortTrack(tr);
      toast(KPROPS[prop].label + '：已在 ' + t.toFixed(2) + 's 打关键帧');
    }
    renderAll(); scheduleSave();
  }

  /* ============ 4. toast / stage ============ */
  let toastTimer = 0;
  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { el.classList.remove('show'); }, 1800);
  }

  const stage = $('#stage');
  let stageEls = new Map();
  let stageScale = 1;

  function buildElementNode(el) {
    const n = document.createElement('div');
    n.className = 'canvas-el ce-' + el.type;
    n.dataset.id = el.id;
    n.style.width = (el.w || 0) + 'px';
    n.style.height = (el.h || 0) + 'px';
    if (el.type === 'text') {
      n.style.fontSize = (el.fontSize || 32) + 'px';
      n.style.fontWeight = String(el.fontWeight || 500);
      n.style.color = el.color || '#ffffff';
      n.style.lineHeight = String(el.lineHeight || 1.2);
      n.style.letterSpacing = (el.letterSpacing || 0) + 'px';
      n.style.textAlign = el.align || 'left';
      n.style.justifyContent = el.valign === 'middle' ? 'center' : 'flex-start';
      n.textContent = el.text == null ? '' : el.text;
    } else if (el.type === 'shape') {
      n.style.background = el.fill || '#ffffff';
      if (el.shape === 'ellipse') n.style.borderRadius = '50%';
      else if (el.shape === 'star') n.style.clipPath = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
      else n.style.borderRadius = (el.radius || 0) + 'px';
    } else if (el.type === 'image') {
      const img = document.createElement('img');
      img.draggable = false;
      img.src = el.src;
      img.alt = el.name || '';
      n.appendChild(img);
      if (el.radius) n.style.borderRadius = el.radius + 'px';
    }
    if (el.blur) n.style.filter = 'blur(' + el.blur + 'px)';
    return n;
  }

  function applyElementAt(n, el, t) {
    const x = evalProp(el, 'x', t), y = evalProp(el, 'y', t);
    const s = Math.max(.001, evalProp(el, 'scale', t));
    const r = evalProp(el, 'rotation', t);
    const o = clamp(evalProp(el, 'opacity', t), 0, 1);
    n.style.transform = 'translate(' + round(x, 2) + 'px,' + round(y, 2) + 'px) rotate(' + round(r, 2) + 'deg) scale(' + round(s, 4) + ')';
    n.style.opacity = String(round(o, 3));
  }

  function renderStage() {
    const sl = getSlide(); if (!sl) return;
    stage.style.background = sl.bg || '#161616';
    stage.style.width = project.width + 'px';
    stage.style.height = project.height + 'px';
    stage.innerHTML = '';
    stageEls = new Map();
    sl.elements.forEach(function(el) {
      const n = buildElementNode(el);
      stageEls.set(el.id, n);
      stage.appendChild(n);
    });
    applyStageTime();
    fitStage();
  }

  function applyStageTime() {
    const sl = getSlide(); if (!sl) return;
    const t = getLocalTime();
    sl.elements.forEach(function(el) {
      const n = stageEls.get(el.id); if (n) applyElementAt(n, el, t);
    });
    stageEls.forEach(function(n, id) { n.classList.toggle('selected', id === ui.selectedId && !ui.playing); });
    stage.classList.toggle('playing', !!ui.playing);
  }

  function fitStage() {
    const vp = $('#stageViewport'), shell = $('#stageShell');
    if (!vp || !shell) return;
    if (!vp.clientWidth || !vp.clientHeight) return;
    const availW = Math.max(120, vp.clientWidth - 36);
    const availH = Math.max(90, vp.clientHeight - 10);
    const s = Math.min(availW / project.width, availH / project.height);
    stageScale = s;
    shell.style.width = Math.round(project.width * s) + 'px';
    shell.style.height = Math.round(project.height * s) + 'px';
    stage.style.transform = 'scale(' + s + ')';
  }

  function setSelection(id) {
    ui.selectedId = id || null;
    ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null;
    if (!ui.selectedId) { renderRight(); applyStageTime(); return; }
    renderRight();
    applyStageTime();
  }

  /* ============ 5. left rail / left panel ============ */
  const ICONS = {
    assets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>',
    shapes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M14 14H6l4 7h8z"/></svg>',
    motion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.9 5.8H20l-4.9 3.6L17 18l-5-3.5L7 18l1.9-5.6L4 8.8h6.1z"/></svg>',
    background: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15h18"/><path d="M8 11h.01M12 9h.01M16 12h.01"/></svg>'
  };
  const LEFT_TABS = [
    { id: 'assets', label: '素材' },
    { id: 'text', label: '文本' },
    { id: 'shapes', label: '形状' },
    { id: 'motion', label: '动效' },
    { id: 'background', label: '背景' }
  ];

  const TEXT_PRESETS = {
    h1:  { text: '输入标题', fontSize: 96, fontWeight: 800, w: 900, h: 126, lineHeight: 1.15, letterSpacing: -2 },
    h2:  { text: '副标题',   fontSize: 56, fontWeight: 700, w: 900, h: 78,  lineHeight: 1.25, letterSpacing: 0 },
    body:{ text: '正文段落：在右侧输入文字，讲清这一页要说什么。', fontSize: 32, fontWeight: 400, w: 860, h: 100, lineHeight: 1.6, letterSpacing: 0 }
  };

  const SHAPE_KINDS = [
    { k: 'rect', label: '矩形', pv: 'border-radius:2px' },
    { k: 'round', label: '圆角矩形', pv: 'border-radius:6px' },
    { k: 'ellipse', label: '圆形', pv: 'border-radius:50%' },
    { k: 'pill', label: '胶囊', pv: 'border-radius:99px;height:12px' },
    { k: 'star', label: '星形', pv: 'clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' },
    { k: 'line', label: '线条', pv: 'height:4px;border-radius:2px' }
  ];

  const MOTION_PRESETS = [
    { id: 'fade', name: '淡入', desc: '0.6s · 只有不透明度', ico: '◐' },
    { id: 'rise', name: '上移淡入', desc: '0.8s · Y 位置 + 不透明度', ico: '↑' },
    { id: 'scale', name: '缩放出现', desc: '0.7s · 缩放 + 不透明度', ico: '⤢' },
    { id: 'spin', name: '旋转入场', desc: '0.8s · 旋转 + 不透明度', ico: '↻' },
    { id: 'float', name: '漂浮', desc: '4.0s · Y 位置循环', ico: '≈' },
    { id: 'push', name: '慢推镜头', desc: '4.0s · 缩放', ico: '◎' },
    { id: 'pop', name: '回弹出现', desc: '0.75s · 回弹缓动', ico: '✹' }
  ];

  const BG_PRESETS = [
    { name: '炭黑', css: '#141414' },
    { name: '墨黑', css: '#0c0c0c' },
    { name: '石墨', css: 'linear-gradient(135deg, #181818 0%, #222222 58%, #2d2d2d 100%)' },
    { name: '烟灰', css: 'radial-gradient(900px 640px at 14% 108%, #333333 0%, #111111 62%)' },
    { name: '冷灰', css: 'linear-gradient(135deg, #17181a 0%, #26282c 100%)' },
    { name: '暖灰', css: 'linear-gradient(135deg, #1a1815 0%, #26231e 100%)' },
    { name: '深灰', css: 'linear-gradient(135deg, #101010 0%, #1b1b1b 100%)' },
    { name: '银白', css: '#e7e6e2' }
  ];

  function renderRail() {
    let h = '';
    LEFT_TABS.forEach(function(t) {
      h += '<button class="rail-btn' + (ui.leftTab === t.id ? ' active' : '') + '" data-action="left-tab" data-tab="' + t.id + '" title="' + t.label + '">' + ICONS[t.id] + '<span>' + t.label + '</span></button>';
    });
    h += '<div class="rail-spacer"></div><div class="rail-note">LOCAL FIRST</div>';
    $('#rail').innerHTML = h;
  }

  function renderLeftPanel() {
    const tab = ui.leftTab;
    const box = $('#leftPanel');
    let h = '';
    if (tab === 'assets') {
      h += '<div class="lp-head"><div class="lp-title">素材</div><div class="lp-desc">导入本地图片。它们只存在这个浏览器里，不会上传。</div></div><div class="lp-scroll">';
      h += '<div class="import-zone" data-action="import-asset"><div class="import-plus">＋</div>点击导入图片<br><span style="font-size:10px;color:#747474">或者拖图片到这里</span></div>';
      if (project.assets && project.assets.length) {
        h += '<div class="lp-section">本地素材</div><div class="asset-grid">';
        project.assets.forEach(function(a) {
          h += '<div class="asset-card" data-action="insert-asset" data-id="' + a.id + '" title="点击加入当前页"><img src="' + a.src + '" alt=""><div class="asset-name">' + esc(a.name) + '</div></div>';
        });
        h += '</div>';
      } else {
        h += '<div class="asset-meta">还没有素材。先导入一张图，再点缩略图把它放到当前页。</div>';
      }
      h += '</div>';
    } else if (tab === 'text') {
      h += '<div class="lp-head"><div class="lp-title">文本</div><div class="lp-desc">点一下，加到当前页。之后在右侧改内容。</div></div><div class="lp-scroll">';
      h += '<button class="text-preset" data-action="add-text" data-variant="h1"><span class="tp-sample" style="font-size:17px">Aa</span><span><div class="tp-name">添加标题</div><div class="tp-desc">96 px · 粗体</div></span></button>';
      h += '<button class="text-preset" data-action="add-text" data-variant="h2"><span class="tp-sample" style="font-size:17px">Aa</span><span><div class="tp-name">添加副标题</div><div class="tp-desc">56 px · 半粗</div></span></button>';
      h += '<button class="text-preset" data-action="add-text" data-variant="body"><span class="tp-sample" style="font-size:10px;font-weight:600;text-align:center">Aa</span><span><div class="tp-name">添加正文</div><div class="tp-desc">32 px · 行距 1.6</div></span></button>';
      h += '<div class="lp-section">小提示</div><div class="rp-note">文字是真正的网页文本；双击它跳到右侧输入框。<br>字号、粗细、颜色、行距都在右侧改。</div></div>';
    } else if (tab === 'shapes') {
      h += '<div class="lp-head"><div class="lp-title">形状</div><div class="lp-desc">点一个形状，加到当前页。填充色在右侧改。</div></div><div class="lp-scroll"><div class="shape-grid">';
      SHAPE_KINDS.forEach(function(s) {
        h += '<button class="shape-btn" data-action="add-shape" data-shape="' + s.k + '"><span class="shape-prev" style="' + s.pv + '"></span>' + s.label + '</button>';
      });
      h += '</div><div class="lp-section">说明</div><div class="rp-note">形状是原生 DOM 元素，可以拖动、缩放、旋转、打关键帧。圆形用圆角实现，星形用 clip-path 裁切。</div></div>';
    } else if (tab === 'motion') {
      const sel = getSelected();
      h += '<div class="lp-head"><div class="lp-title">动效</div><div class="lp-desc">选中一个元素，点卡片套用。会从当前播放头开始生成关键帧。</div></div><div class="lp-scroll">';
      if (sel) h += '<div class="motion-note">当前元素：<b style="color:#23F5BF">' + esc(sel.name || '未命名') + '</b> · 播放头 ' + getLocalTime().toFixed(2) + 's</div>';
      else h += '<div class="motion-note">还没有选中元素。先在画布上点一个。</div>';
      MOTION_PRESETS.forEach(function(m) {
        h += '<button class="motion-card" data-action="apply-preset" data-preset="' + m.id + '"><span class="motion-ico">' + m.ico + '</span><span><div class="motion-name">' + m.name + '</div><div class="motion-desc">' + m.desc + '</div></span></button>';
      });
      h += '<div class="lp-section">关键帧</div><div class="rp-note">每个动效都会写成可编辑的关键帧，不是黑盒特效。套用会覆盖该元素在相应属性上已有的关键帧。</div><button class="btn small" style="width:100%;margin-top:8px" data-action="clear-anim">清空当前元素的所有关键帧</button></div>';
    } else if (tab === 'background') {
      const slide = getSlide();
      h += '<div class="lp-head"><div class="lp-title">背景</div><div class="lp-desc">只改当前这一页。动效和背景互不影响。</div></div><div class="lp-scroll"><div class="bg-grid">';
      BG_PRESETS.forEach(function(b, i) {
        const act = slide && slide.bg === b.css ? ' active' : '';
        h += '<div class="bg-swatch' + act + '" data-action="set-bg" data-i="' + i + '" style="background:' + b.css.replace(/"/g, '&quot;') + '"><span>' + b.name + '</span></div>';
      });
      h += '</div><div class="lp-section">自定义颜色</div><div class="field"><label>纯色背景</label><input type="color" id="bgColor" value="' + (slide && /^#[0-9a-fA-F]{6}$/.test(slide.bg) ? slide.bg : '#161616') + '"></div>';
      h += '<button class="btn small" style="width:100%;margin-top:10px" data-action="bg-apply-all">把当前背景应用到所有页</button><div class="rp-note" style="margin-top:10px">渐变背景也支持。导出 HTML 时用同一段 CSS。</div></div>';
    }
    box.innerHTML = h;
  }

  /* ============ 6. element creation / presets ============ */
  function nextCenter(w, h) {
    const sl = getSlide(); const n = sl.elements.length;
    const j = ((n % 5) - 2) * 18;
    return { x: Math.round((project.width - w) / 2 + j), y: Math.round((project.height - h) / 2 + j) };
  }

  function addText(variant) {
    const p = TEXT_PRESETS[variant] || TEXT_PRESETS.body;
    const w = p.w, h = p.h, pos = nextCenter(w, h);
    const el = tx(Object.assign({}, p, {
      id: uid('el'), name: variant === 'h1' ? '标题' : variant === 'h2' ? '副标题' : '正文',
      x: pos.x, y: pos.y, color: '#fafafa', text: p.text
    }));
    pushUndo(); getSlide().elements.push(el); ui.selectedId = el.id;
    renderAll(); scheduleSave(); toast('已添加' + (variant === 'h1' ? '标题' : variant === 'h2' ? '副标题' : '正文'));
  }

  function addShape(kind) {
    const fills = ['#23F5BF', '#FF9A45', '#c3c3c3', '#8a8a8a', '#F472B6'];
    const map = {
      rect:    { shape: 'rect',    w: 380, h: 220, radius: 0, label: '矩形' },
      round:   { shape: 'round',   w: 380, h: 220, radius: 24, label: '圆角矩形' },
      ellipse: { shape: 'ellipse', w: 240, h: 240, radius: 0, label: '圆形' },
      pill:    { shape: 'round',   w: 380, h: 110, radius: 55, label: '胶囊' },
      star:    { shape: 'star',    w: 240, h: 240, radius: 0, label: '星形' },
      line:    { shape: 'rect',    w: 420, h: 5, radius: 0, label: '线条' }
    };
    const m = map[kind] || map.rect;
    const pos = nextCenter(m.w, m.h);
    const sl = getSlide();
    const el = sh({ id: uid('el'), name: m.label + ' ' + (sl.elements.length + 1), shape: m.shape, x: pos.x, y: pos.y, w: m.w, h: m.h, radius: m.radius,
      fill: fills[sl.elements.length % fills.length] });
    pushUndo(); sl.elements.push(el); ui.selectedId = el.id;
    renderAll(); scheduleSave(); toast('已添加' + m.label);
  }

  function pickAssetFile() { $('#assetFile').click(); }
  function onAssetFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach(function(file) {
      if (!/^image\//.test(file.type)) return;
      const fr = new FileReader();
      fr.onload = function() {
        const img = new Image();
        img.onload = function() {
          project.assets = project.assets || [];
          project.assets.push({ id: uid('asset'), name: file.name, src: fr.result, w: img.naturalWidth || 600, h: img.naturalHeight || 400 });
          ui.leftTab = 'assets'; renderRail(); renderLeftPanel(); scheduleSave(); toast('已导入 ' + file.name);
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
    e.target.value = '';
  }
  function insertAsset(id) {
    const a = (project.assets || []).find(function(x) { return x.id === id; });
    if (!a) return;
    const maxW = 900, maxH = 600;
    const k = Math.min(1, maxW / (a.w || 600), maxH / (a.h || 400));
    const w = Math.round((a.w || 600) * k), h = Math.round((a.h || 400) * k);
    const pos = nextCenter(w, h);
    const el = { id: uid('el'), type: 'image', name: a.name.replace(/\.[^.]+$/, '') || '图片', x: pos.x, y: pos.y, w: w, h: h, rotation: 0, scale: 1, opacity: 1, blur: 0, src: a.src, radius: 0 };
    pushUndo(); getSlide().elements.push(el); ui.selectedId = el.id; renderAll(); scheduleSave();
    ui.leftTab = 'assets';
  }

  function setOrReplaceTrack(el, prop, arr) {
    if (!el.tracks) el.tracks = {};
    el.tracks[prop] = arr;
    sortTrack(arr);
  }

  function applyPreset(id) {
    const el = getSelected();
    if (!el) { toast('先在画布上选中一个元素'); return; }
    const sl = getSlide(); const t0 = round(getLocalTime(), 3);
    if (t0 >= sl.duration - .05) { toast('播放头已经在页尾，回退一点再套动效'); return; }
    const remain = sl.duration - t0;
    pushUndo();
    if (id === 'fade') {
      setOrReplaceTrack(el, 'opacity', [kf(t0, 0, 'easeOut'), kf(Math.min(t0 + .6, sl.duration), baseVal(el, 'opacity'))]);
    } else if (id === 'rise') {
      const by = baseVal(el, 'y');
      setOrReplaceTrack(el, 'opacity', [kf(t0, 0, 'easeOut'), kf(Math.min(t0 + .8, sl.duration), baseVal(el, 'opacity'))]);
      setOrReplaceTrack(el, 'y', [kf(t0, by + 48, 'easeOut'), kf(Math.min(t0 + .8, sl.duration), by)]);
    } else if (id === 'scale') {
      setOrReplaceTrack(el, 'opacity', [kf(t0, 0, 'easeOut'), kf(Math.min(t0 + .7, sl.duration), baseVal(el, 'opacity'))]);
      setOrReplaceTrack(el, 'scale', [kf(t0, .82, 'easeOut'), kf(Math.min(t0 + .7, sl.duration), baseVal(el, 'scale'))]);
    } else if (id === 'spin') {
      setOrReplaceTrack(el, 'opacity', [kf(t0, 0, 'easeOut'), kf(Math.min(t0 + .8, sl.duration), baseVal(el, 'opacity'))]);
      setOrReplaceTrack(el, 'rotation', [kf(t0, baseVal(el, 'rotation') - 16, 'easeOut'), kf(Math.min(t0 + .8, sl.duration), baseVal(el, 'rotation'))]);
    } else if (id === 'float') {
      const by = baseVal(el, 'y'); const span = Math.min(4, remain);
      setOrReplaceTrack(el, 'y', [kf(t0, by, 'easeInOut'), kf(t0 + span / 2, by - 24, 'easeInOut'), kf(t0 + span, by)]);
    } else if (id === 'push') {
      const span = Math.min(4, remain);
      setOrReplaceTrack(el, 'scale', [kf(t0, baseVal(el, 'scale'), 'easeInOut'), kf(t0 + span, baseVal(el, 'scale') * 1.08)]);
    } else if (id === 'pop') {
      setOrReplaceTrack(el, 'opacity', [kf(t0, 0, 'easeOut'), kf(Math.min(t0 + .3, sl.duration), baseVal(el, 'opacity'))]);
      setOrReplaceTrack(el, 'scale', [kf(t0, .55, 'easeOutBack'), kf(Math.min(t0 + .75, sl.duration), baseVal(el, 'scale'))]);
    }
    renderAll(); scheduleSave();
    toast('已套用「' + (MOTION_PRESETS.find(function(m) { return m.id === id; }) || { name: id }).name + '」');
  }

  function clearAnimation() {
    const el = getSelected(); if (!el) return;
    pushUndo(); delete el.tracks; renderAll(); scheduleSave(); toast('已清空动画');
  }

  function setBackgroundFromPanel(i) {
    const p = BG_PRESETS[+i]; if (!p) return;
    pushUndo(); getSlide().bg = p.css; renderAll(); scheduleSave();
  }

  /* ============ 7. right panel ============ */
  function elementKindLabel(el) { return el.type === 'text' ? '文本' : el.type === 'shape' ? '形状' : el.type === 'image' ? '图片' : el.type; }
  function epropDisplay(prop, v) {
    if (prop === 'scale' || prop === 'opacity') return String(Math.round(v * 1000) / 10);
    if (prop === 'rotation') return String(Math.round(v * 10) / 10);
    if (prop === 'w' || prop === 'h') return String(Math.round(v));
    return String(Math.round(v * 10) / 10);
  }
  function epropReadout(prop, v) {
    if (prop === 'scale' || prop === 'opacity') return Math.round(v * 100) + '%';
    if (prop === 'rotation') return Math.round(v * 10) / 10 + '°';
    return Math.round(v) + 'px';
  }

  function renderRight() {
    const box = $('#rightPanel');
    const el = getSelected();
    if (!el) {
      const sl = getSlide(); const idx = slideIndexAt(ui.time); const start = slideStarts()[idx] || 0;
      let h = '';
      h += '<div class="rp-head"><div><div class="rp-title">草稿参数</div><div class="rp-sub">未选中元素 · 第 ' + (idx + 1) + ' 页</div></div><span class="badge">16:9</span></div>';
      h += '<div class="rp-sec"><div class="rp-sec-title">草稿</div><div class="field"><label>草稿名称</label><input id="rp-project-name" type="text" value="' + esc(project.name) + '"></div>';
      h += '<div style="margin-top:8px"><div class="kv"><span>画布</span><span>' + project.width + ' × ' + project.height + '</span></div><div class="kv"><span>页数</span><span>' + project.slides.length + ' 页</span></div><div class="kv"><span>总时长</span><span>' + fmtTime(totalDuration()) + '</span></div></div></div>';
      h += '<div class="rp-sec"><div class="rp-sec-title">当前页</div><div class="field"><label>页名称</label><input id="rp-slide-name" type="text" value="' + esc(sl.name || ('幻灯片 ' + (idx + 1))) + '"></div>';
      h += '<div class="grid2" style="margin-top:8px"><div class="field"><label>时长（秒）</label><input id="rp-slide-duration" type="number" min="0.5" max="60" step="0.1" value="' + round(sl.duration, 1) + '"></div><div class="field"><label>起始时间</label><input type="text" value="' + fmtTime(start) + '" disabled></div></div>';
      h += '<div class="rp-note" style="margin-top:8px">页是时间轴上的片段。改时长会改变后面所有页的起点。</div></div>';
      h += '<div class="rp-sec"><div class="rp-sec-title">接下来</div><div class="rp-note">· 在画布上点一个元素，或从左侧「文本 / 形状」加一个。<br>· 把播放头拖到某一秒，在元素属性里点 ◆ 打关键帧。<br>· 选中元素后在左侧「动效」套一个预设。<br>· 顶部「演示」按 F5 看效果；导出 HTML 发给别人。</div></div>';
      box.innerHTML = h;
      return;
    }

    const t = getLocalTime();
    const isText = el.type === 'text', isShape = el.type === 'shape', isImage = el.type === 'image';
    let h = '';
    h += '<div class="rp-head"><div><div class="rp-title">元素属性</div><div class="rp-sub">' + elementKindLabel(el) + ' · 播放头 <span id="rpTime">' + t.toFixed(2) + '</span>s</div></div><span class="badge">' + esc(el.name || '元素') + '</span></div>';
    h += '<div class="rp-sec"><div class="rp-sec-title">名称</div><div class="field"><input id="rp-name" type="text" value="' + esc(el.name || '') + '"></div></div>';

    h += '<div class="rp-sec"><div class="rp-sec-title">变换</div><div class="grid2">';
    ['x', 'y', 'w', 'h'].forEach(function(p) {
      let v;
      if (p === 'w' || p === 'h') v = el[p]; else v = evalProp(el, p, t);
      h += '<div class="field"><label>' + ({x:'X',y:'Y',w:'宽 W',h:'高 H'}[p]) + (p==='x'||p==='y' ? ' px' : '') + '</label><input type="number" step="1" data-eprop="' + p + '" value="' + epropDisplay(p, v) + '"></div>';
    });
    h += '</div><div class="grid3" style="margin-top:7px">';
    h += '<div class="field"><label>旋转 °</label><input type="number" step="1" data-eprop="rotation" value="' + epropDisplay('rotation', evalProp(el, 'rotation', t)) + '"></div>';
    h += '<div class="field"><label>缩放 %</label><input type="number" step="1" data-eprop="scale" data-mult="100" value="' + epropDisplay('scale', evalProp(el, 'scale', t)) + '"></div>';
    h += '<div class="field"><label>透明度 %</label><input type="number" step="1" min="0" max="100" data-eprop="opacity" data-mult="100" value="' + epropDisplay('opacity', evalProp(el, 'opacity', t)) + '"></div>';
    h += '</div><div class="rp-tip">改了带关键帧的属性，会自动在这秒记一帧。</div></div>';

    h += '<div class="rp-sec"><div class="rp-sec-title">关键帧 <span style="font-weight:400;letter-spacing:0;color:#6f6f6f">点 ◆ 在播放头处添加</span></div>';
    Object.keys(KPROPS).forEach(function(p) {
      const has = !!keyAt(el, p, t);
      h += '<div class="kf-row"><span class="kf-name"><i style="display:inline-block;width:5px;height:5px;border-radius:1px;background:' + KPROPS[p].color + ';margin-right:6px;transform:rotate(45deg)"></i>' + KPROPS[p].label + '</span><span class="kf-val" data-kfval="' + p + '">' + epropReadout(p, evalProp(el, p, t)) + '</span><button class="kf-btn' + (has ? ' active' : '') + '" data-action="toggle-keyframe" data-prop="' + p + '" title="在 ' + t.toFixed(2) + 's 切换关键帧">◆</button></div>';
    });
    h += '<div class="field" style="margin-top:8px"><label>当前关键帧的缓动</label><select id="rp-ease" disabled><option value="linear">线性</option><option value="easeIn">缓入</option><option value="easeOut">缓出</option><option value="easeInOut">缓入缓出</option><option value="easeOutBack">回弹</option></select></div>';
    h += '<div class="rp-tip">缓动作用于当前时间的关键帧 → 下一个关键帧。</div></div>';

    h += '<div class="rp-sec"><div class="rp-sec-title">外观</div>';
    if (isText) {
      h += '<div class="field"><label>文字内容</label><textarea id="rp-text" spellcheck="false">' + esc(el.text || '') + '</textarea></div>';
      h += '<div class="grid2" style="margin-top:8px"><div class="field"><label>字号 px</label><input id="rp-fontsize" type="number" min="8" max="500" step="1" value="' + (el.fontSize || 32) + '"></div><div class="field"><label>字重</label><select id="rp-fontweight"><option value="300">300 细</option><option value="400">400 常规</option><option value="500">500 中等</option><option value="600">600 半粗</option><option value="700">700 粗</option><option value="800">800 特粗</option></select></div></div>';
      h += '<div class="grid3" style="margin-top:8px"><div class="field"><label>颜色</label><input id="rp-color" type="color" value="' + ( /^#[0-9a-fA-F]{6}$/.test(el.color || '') ? el.color : '#ffffff' ) + '"></div><div class="field"><label>行高</label><input id="rp-lineheight" type="number" step="0.05" min="0.8" max="3" value="' + (el.lineHeight || 1.2) + '"></div><div class="field"><label>字距 px</label><input id="rp-letterspacing" type="number" step="0.5" value="' + (el.letterSpacing || 0) + '"></div></div>';
      h += '<div class="grid2" style="margin-top:8px"><div class="field"><label>水平对齐</label><div class="seg"><button data-action="set-align" data-v="left" class="' + ((el.align || 'left') === 'left' ? 'on' : '') + '">左</button><button data-action="set-align" data-v="center" class="' + (el.align === 'center' ? 'on' : '') + '">中</button><button data-action="set-align" data-v="right" class="' + (el.align === 'right' ? 'on' : '') + '">右</button></div></div><div class="field"><label>垂直</label><div class="seg"><button data-action="set-valign" data-v="top" class="' + ((el.valign || 'top') === 'top' ? 'on' : '') + '">顶</button><button data-action="set-valign" data-v="middle" class="' + (el.valign === 'middle' ? 'on' : '') + '">中</button></div></div></div>';
    } else if (isShape) {
      h += '<div class="field"><label>填充（颜色或 CSS 渐变）</label><input id="rp-fill" type="text" value="' + esc(el.fill || '') + '" spellcheck="false"></div>';
      if (!/gradient\(/.test(el.fill || '')) {
        h += '<div class="field" style="margin-top:7px"><label>颜色</label><input id="rp-fill-color" type="color" value="' + (/^#[0-9a-fA-F]{6}$/.test(el.fill || '') ? el.fill : '#23F5BF') + '"></div>';
      }
      h += '<div class="field" style="margin-top:7px"><label>圆角 px（矩形 / 圆角矩形）</label><input id="rp-radius" type="number" min="0" max="500" step="1" value="' + (el.radius || 0) + '"></div>';
    } else if (isImage) {
      h += '<div class="rp-note">图片来自左侧「素材」。原始比例已按导入尺寸放好；改宽高会拉伸。想换图就删掉重新插入。</div>';
    }
    h += '<div class="field" style="margin-top:8px"><label>模糊 px（静态）</label><input id="rp-blur" type="number" min="0" max="200" step="1" value="' + (el.blur || 0) + '"></div><div class="rp-tip">模糊用 CSS filter: blur()，只在 HTML 路线里有效，不会导进 PPTX 动画。</div></div>';

    h += '<div class="rp-sec"><div class="rp-sec-title">操作</div><div class="grid2"><button class="btn small" data-action="duplicate-element">复制元素</button><button class="btn small danger" data-action="delete-element">删除元素</button></div></div>';
    box.innerHTML = h;
    const fw = $('#rp-fontweight'); if (fw && isText) fw.value = String(el.fontWeight || 500);
    syncRightTime();
  }

  function syncRightTime() {
    const el = getSelected(); if (!el) return;
    const t = getLocalTime();
    const tm = $('#rpTime'); if (tm) tm.textContent = t.toFixed(2);
    $$('#rightPanel [data-eprop]').forEach(function(inp) {
      if (inp === document.activeElement) return;
      const prop = inp.dataset.eprop;
      let v;
      if (prop === 'w' || prop === 'h') v = el[prop] || 0;
      else v = evalProp(el, prop, t);
      let out = epropDisplay(prop, v);
      if (inp.dataset.mult && (prop === 'w' || prop === 'h')) out = String(Math.round(v));
      inp.value = out;
    });
    $$('#rightPanel .kf-btn').forEach(function(btn) {
      btn.classList.toggle('active', !!keyAt(el, btn.dataset.prop, t));
    });
    $$('#rightPanel [data-kfval]').forEach(function(sp) {
      const p = sp.dataset.kfval; sp.textContent = epropReadout(p, evalProp(el, p, t));
    });
    const es = $('#rp-ease');
    if (es) {
      let found = null;
      for (let i = 0; i < Object.keys(KPROPS).length; i++) { const p = Object.keys(KPROPS)[i]; const k = keyAt(el, p, t); if (k) { found = k; break; } }
      es.disabled = !found;
      if (found) es.value = found.e || 'linear';
    }
  }

  function onRightChange(e) {
    const t = e.target; const el = getSelected();
    if (t.id === 'rp-project-name') {
      pushUndo(); project.name = t.value.trim() || '未命名草稿'; $('#projectName').value = project.name; renderRight(); scheduleSave(); return;
    }
    if (t.id === 'rp-slide-name') { pushUndo(); getSlide().name = t.value.trim() || '未命名页'; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-slide-duration') { setSlideDuration(t.value); return; }
    if (!el) return;
    if (t.id === 'rp-name') { pushUndo(); el.name = t.value.trim() || '元素'; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-text') { scheduleSave(); return; }
    if (t.id === 'rp-fontweight') { pushUndo(); el.fontWeight = +t.value; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-fontsize') { pushUndo(); el.fontSize = Math.max(8, +t.value || 32); renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-color') { pushUndo(); el.color = t.value; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-lineheight') { pushUndo(); el.lineHeight = +t.value || 1.25; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-letterspacing') { pushUndo(); el.letterSpacing = +t.value || 0; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-fill') { pushUndo(); el.fill = t.value; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-fill-color') { pushUndo(); el.fill = t.value; renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-radius') { pushUndo(); el.radius = Math.max(0, +t.value || 0); renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-blur') { pushUndo(); el.blur = clamp(+t.value || 0, 0, 200); renderAll(); scheduleSave(); return; }
    if (t.id === 'rp-ease') {
      pushUndo(); const lt = getLocalTime();
      Object.keys(KPROPS).forEach(function(p) { const k = keyAt(el, p, lt); if (k) k.e = t.value; });
      renderAll(); scheduleSave(); return;
    }
    if (t.dataset && t.dataset.eprop) {
      let v = parseFloat(t.value); if (!isFinite(v)) { syncRightTime(); return; }
      const mult = +(t.dataset.mult || 1); v = v / mult;
      const prop = t.dataset.eprop;
      pushUndo();
      if (prop === 'w' || prop === 'h') { el[prop] = Math.max(1, v); }
      else { if (prop === 'scale') v = Math.max(.01, v); if (prop === 'opacity') v = clamp(v, 0, 1); setPropAtTime(el, prop, v); }
      renderAll(); scheduleSave(); return;
    }
  }

  function onRightInput(e) {
    const t = e.target;
    if (t.id === 'rp-text') {
      const el = getSelected(); if (!el) return;
      if (!ui.editBefore) ui.editBefore = snapshot();
      if (ui.editBefore) { undoStack.push(ui.editBefore); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0; ui.editBefore = null; refreshUndoButtons(); }
      el.text = t.value;
      const n = stageEls.get(el.id); if (n) n.textContent = t.value;
      scheduleSave();
    }
  }

  function duplicateElement() {
    const el = getSelected(); if (!el) return;
    pushUndo();
    const copy = clone(el); copy.id = uid('el'); copy.name = (copy.name || '元素') + ' 副本'; copy.x = (copy.x || 0) + 28; copy.y = (copy.y || 0) + 28;
    const sl = getSlide(); sl.elements.push(copy); ui.selectedId = copy.id;
    renderAll(); scheduleSave(); toast('已复制元素');
  }
  function deleteElement() {
    const el = getSelected(); if (!el) return;
    pushUndo(); const sl = getSlide(); sl.elements = sl.elements.filter(function(e) { return e.id !== el.id; }); ui.selectedId = null; ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null;
    renderAll(); scheduleSave(); toast('已删除元素');
  }
  function nudgeSelected(dx, dy) {
    const el = getSelected(); if (!el) return;
    pushUndo();
    setPropAtTime(el, 'x', evalProp(el, 'x', getLocalTime()) + dx);
    setPropAtTime(el, 'y', evalProp(el, 'y', getLocalTime()) + dy);
    renderAll(); scheduleSave();
  }

  /* ============ 8. timeline ============ */
  const LAB_W = 118;

  function timelineTracks() {
    const sl = getSlide(); const out = [];
    if (!sl) return out;
    sl.elements.forEach(function(el) {
      Object.keys(KPROPS).forEach(function(p) {
        const tr = el.tracks && el.tracks[p];
        if (tr && tr.length) out.push({ el: el, prop: p, tr: tr });
      });
    });
    return out;
  }

  function renderTimeline() {
    const scroller = $('#tlScroll'), content = $('#tlContent');
    if (!scroller || !content) return;
    const total = totalDuration();
    const avail = Math.max(320, scroller.clientWidth - LAB_W - 200);
    const pps = Math.max(8, (avail / Math.max(.5, total)) * ui.zoom);
    ui.pxPerSec = pps;
    const totalW = Math.max(80, total * pps + 6);
    const priorScroll = scroller.scrollLeft;

    const idx = slideIndexAt(ui.time);
    const sl = project.slides[idx];
    const starts = slideStarts();
    let h = '';

    // --- ruler ---
    let step = pps >= 200 ? .25 : pps >= 110 ? .5 : pps >= 45 ? 1 : 2;
    let ticks = '';
    for (let t = 0; t <= total + .0001; t += step) {
      const x = t * pps;
      const isMajor = Math.abs(t / step - Math.round(t / step)) < .001;
      ticks += '<span class="tick' + (isMajor ? ' major' : '') + '" style="left:' + x.toFixed(2) + 'px"></span>';
      if (isMajor) {
        const lab = (step < 1 ? t.toFixed(Math.abs(step - Math.round(step)) > .001 ? 2 : 1) : String(Math.round(t))) + 's';
        ticks += '<span class="tick-label" style="left:' + x.toFixed(2) + 'px">' + lab + '</span>';
      }
    }
    h += '<div class="tl-row tl-ruler-row"><div class="tl-lab"><span class="lbl">时间线</span></div><div class="tl-ruler" style="width:' + totalW + 'px">' + ticks + '</div></div>';

    // --- slide clip lane ---
    let clips = '';
    project.slides.forEach(function(s, i) {
      const left = starts[i] * pps + 1;
      const w = Math.max(26, s.duration * pps - 3);
      clips += '<div class="tl-clip' + (i === idx ? ' active' : '') + '" data-action="select-clip" data-slide="' + i + '" style="left:' + left.toFixed(2) + 'px;width:' + w.toFixed(2) + 'px" title="' + esc(s.name + ' · ' + fmtDur(s.duration)) + '">' +
        '<span class="num">' + pad2(i + 1) + '</span><span class="nm">' + esc(s.name || ('幻灯片 ' + (i + 1))) + '</span><span class="dur">' + fmtDur(s.duration) + '</span></div>';
    });
    clips += '<button class="tl-add" data-action="add-slide" style="left:' + (totalW + 8).toFixed(2) + 'px;width:150px">＋ 新建页</button>';
    h += '<div class="tl-row"><div class="tl-lab"><span class="prop-dot" style="background:#23F5BF"></span><span class="lbl">幻灯片</span></div><div class="tl-lane clip-lane" style="width:' + totalW + 'px">' + clips + '</div></div>';

    // --- animation loop combos (动画组合) ---
    const loopList = sl.loops || [];
    if (loopList.length) {
      let lblocks = '';
      loopList.forEach(function(lp) {
        const lw = Math.max(26, lp.length * pps);
        const rr = lp.length / lp.period;
        const rt = (Math.abs(rr - Math.round(rr)) < 1e-6 ? String(Math.round(rr)) : rr.toFixed(2)) + '×';
        lblocks += '<div class="loop-block' + (ui.selectedLoopId === lp.id ? ' selected' : '') + '" data-loop="' + lp.id + '" title="动画组合 · 循环 ' + rt + ' · 长度 ' + lp.length.toFixed(2) + 's" style="left:' + (lp.start * pps).toFixed(2) + 'px;width:' + lw.toFixed(2) + 'px">' +
          '<span class="loop-title">循环 ' + rt + '</span>' +
          '<button class="loop-del" data-action="remove-loop" data-loop="' + lp.id + '" title="移除动画组合（可撤销）">×</button>' +
          '<span class="loop-handle" data-loop="' + lp.id + '" title="拖动调整循环长度"></span></div>';
      });
      h += '<div class="tl-row loop-row"><div class="tl-lab"><span class="prop-dot" style="background:#23F5BF"></span><span class="lbl">动画组合</span></div>' +
        '<div class="tl-lane loop-lane" style="width:' + (sl.duration * pps).toFixed(2) + 'px;margin-left:' + (starts[idx] * pps).toFixed(2) + 'px">' + lblocks + '<div id="tlLoopGhost" class="loop-ghost hidden"></div></div></div>';
    }

    // --- keyframe lanes for the active slide ---
    const tracks = timelineTracks();
    if (!tracks.length) {
      h += '<div class="tl-row"><div class="tl-lab"><span class="lbl">元素动画</span></div><div class="tl-lane" style="width:' + totalW + 'px;height:34px"><div class="tl-empty" style="left:' + (starts[idx] * pps + 6).toFixed(2) + 'px">这一页还没有关键帧。选中元素 → 拖播放头 → 在右侧点 ◆</div></div></div>';
    } else {
      tracks.forEach(function(row) {
        const el = row.el, p = row.prop;
        let labels = (el.name || '元素') + ' · ' + KPROPS[p].label;
        let nodes = '';
        row.tr.forEach(function(k) {
          const ksel = kfSelIndex(el.id, p, k.t) >= 0;
          const kat = Math.abs(k.t - getLocalTime()) < .02;
          const kin = ui.kfRange && ui.kfRange.elId === el.id && k.t >= Math.min(ui.kfRange.t0, ui.kfRange.t1) - 1e-5 && k.t <= Math.max(ui.kfRange.t0, ui.kfRange.t1) + 1e-5;
          nodes += '<div class="kf-node' + (ksel ? ' selected' : '') + (kat ? ' at-playhead' : '') + (kin ? ' in-range' : '') + (k.loopId ? ' loop-key' : '') + '" data-action="jump-keyframe" data-el="' + el.id + '" data-prop="' + p + '" data-t="' + k.t + '" data-loop="' + (k.loopId || '') + '" style="left:' + (k.t * pps).toFixed(2) + 'px" title="' + esc(labels + ' @ ' + k.t.toFixed(2) + 's' + (k.loopId ? ' · 由动画组合生成' : ' · 拖动可移动，自动吸附')) + '"></div>';
        });
        h += '<div class="tl-row"><div class="tl-lab"><span class="prop-dot" style="background:' + KPROPS[p].color + '"></span><span class="lbl" title="' + esc(labels) + '">' + esc(labels) + '</span></div>' +
          '<div class="tl-lane key-lane" style="width:' + (sl.duration * pps).toFixed(2) + 'px;margin-left:' + (starts[idx] * pps).toFixed(2) + 'px">' + nodes + '</div></div>';
      });
    }

    h += '<div id="tlSnapGuide" class="snap-guide hidden"></div><div id="tlMarquee" class="tl-marquee hidden"></div><div id="tlPlayhead"></div>';
    content.style.width = Math.max(scroller.clientWidth, LAB_W + totalW + 190) + 'px';
    content.innerHTML = h;
    scroller.scrollLeft = priorScroll;
    updatePlayheadUI();
  }

  function updatePlayheadUI() {
    const ph = $('#tlPlayhead');
    if (ph) ph.style.left = (LAB_W + ui.time * ui.pxPerSec) + 'px';
    const tc = $('#timecode');
    if (tc) tc.textContent = fmtTime(ui.time) + ' / ' + fmtTime(totalDuration()) + '  ·  帧 ' + Math.round(ui.time * FPS) + ' / ' + Math.round(totalDuration() * FPS) + ' @' + FPS + 'fps';
    const bp = $('#btnPlay'); if (bp) bp.textContent = ui.playing ? '⏸' : '▶';
    const idx = slideIndexAt(ui.time);
    const pt = $('#playerTitle');
    if (pt) pt.textContent = '播放器 · 第 ' + (idx + 1) + ' / ' + project.slides.length + ' 页 · ' + (project.slides[idx].name || '');
    const pm = $('#playerMeta');
    if (pm) pm.textContent = '16:9 · ' + project.width + ' × ' + project.height + ' · 总时长 ' + fmtTime(totalDuration());
    $$('.tl-clip').forEach(function(c) { c.classList.toggle('active', +c.dataset.slide === idx); });
    const del = $('#btnDeleteSlide'); if (del) del.disabled = project.slides.length <= 1;
    const zl = $('#zoomLabel'); if (zl) zl.textContent = Math.round(ui.zoom * 100) + '%';
    const zs = $('#zoomSlider'); if (zs && Math.abs(+zs.value - ui.zoom) > .001) zs.value = ui.zoom;
    syncKfClasses();
    syncLoopUI();
  }

  function setTime(t) {
    const before = slideIndexAt(ui.time);
    // v0.01: timeline is frame-based at 60fps; frame 0 is t=0.
    ui.time = Math.min(totalDuration(), Math.round(clamp(t, 0, totalDuration()) * FPS) / FPS);
    const idx = slideIndexAt(ui.time);
    if (idx !== before || ui.lastSlideIdx !== idx) {
      ui.lastSlideIdx = idx;
      ui.selectedId = null;
      ui.selectedKey = null;
      ui.kfSel = [];
      ui.kfRange = null;
      ui.selectedLoopId = null;
      renderStage(); renderLeftPanel(); renderRight(); renderTimeline();
    } else {
      applyStageTime();
      syncRightTime();
    }
    updatePlayheadUI();
  }

  function revealOffset(s) { return Math.min(.55, Math.max(.001, (s.duration || 5) * .25)); }
  function selectClip(i) {
    const st = slideStarts()[+i]; const s = project.slides[+i]; if (st == null || !s) return;
    ui.playing = false;
    // land a little past the entrance so the slide is readable (the ruler still lets you go to 0)
    setTime(st + revealOffset(s));
  }

  function jumpKeyframe(elId, t, prop) {
    const idx = slideIndexAt(ui.time);
    const st = slideStarts()[idx];
    ui.playing = false;
    setTime(st + (+t));
    ui.selectedId = elId;
    ui.selectedKey = prop ? { elId: elId, prop: prop, t: Math.round((+t) * FPS) / FPS } : null;
    ui.kfSel = prop ? [{ elId: elId, prop: prop, t: ui.selectedKey.t }] : [];
    deriveKfRange();
    renderRight(); applyStageTime(); renderTimeline();
  }
  function kfSelIndex(elId, prop, t) {
    const sel = ui.kfSel || [];
    for (let i = 0; i < sel.length; i++) {
      const s = sel[i];
      if (s.elId === elId && s.prop === prop && Math.abs(s.t - t) < .001) return i;
    }
    return -1;
  }
  function deriveKfRange() {
    const sel = ui.kfSel || [];
    if (sel.length < 2) { ui.kfRange = null; return; }
    const id = sel[0].elId;
    if (!sel.every(function(s) { return s.elId === id; })) { ui.kfRange = null; return; }
    let mn = Infinity, mx = -Infinity;
    sel.forEach(function(s) { mn = Math.min(mn, s.t); mx = Math.max(mx, s.t); });
    if (mx - mn < 1 / FPS - 1e-6) { ui.kfRange = null; return; }
    ui.kfRange = { elId: id, anchor: sel[0].t, t0: mn, t1: mx };
  }
  function syncKfClasses() {
    const t = getLocalTime();
    $$('.kf-node').forEach(function(n) {
      n.classList.toggle('at-playhead', Math.abs(+n.dataset.t - t) < .02);
      n.classList.toggle('selected', kfSelIndex(n.dataset.el, n.dataset.prop, +n.dataset.t) >= 0);
    });
  }

  /* ============ 8.5 动画组合 / animation loop combo ============ */
  function loopTemplateOf(el, t0, t1) {
    const eps = 1e-5;
    const tpl = {};
    Object.keys(KPROPS).forEach(function(prop) {
      const tr = el.tracks && el.tracks[prop];
      if (!tr || !tr.length) return;
      const inside = tr.filter(function(k) { return k.t >= t0 - eps && k.t <= t1 + eps; });
      if (!inside.length) return;
      const keys = [];
      const k0 = inside.find(function(k) { return Math.abs(k.t - t0) < eps; });
      if (k0) keys.push({ t: 0, v: k0.v, e: k0.e || 'linear' });
      else keys.push({ t: 0, v: evalProp(el, prop, t0), e: 'linear' });
      inside.forEach(function(k) { if (k.t > t0 + eps && k.t < t1 - eps) keys.push({ t: k.t - t0, v: k.v, e: k.e || 'linear' }); });
      const k1 = inside.find(function(k) { return Math.abs(k.t - t1) < eps; });
      if (k1) keys.push({ t: t1 - t0, v: k1.v, e: k1.e || 'linear' });
      else keys.push({ t: t1 - t0, v: evalProp(el, prop, t1), e: 'linear' });
      keys.sort(function(a, b) { return a.t - b.t; });
      tpl[prop] = keys;
    });
    return tpl;
  }
  function evalLoopTemplate(keys, u) {
    if (!keys || !keys.length) return 0;
    if (u <= 0) return keys[0].v;
    const last = keys[keys.length - 1];
    if (u >= last.t) return last.v;
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (u >= a.t && u < b.t) {
        const raw = (u - a.t) / ((b.t - a.t) || 1);
        return a.v + (b.v - a.v) * (EASE[a.e] || EASE.linear)(raw);
      }
    }
    return last.v;
  }
  function rebuildLoop(sl, loop, includeAutoEnd) {
    const el = sl.elements && sl.elements.find(function(e) { return e.id === loop.elId; });
    if (!el || !el.tracks) return;
    const S = loop.start, P = loop.period, L = loop.length;
    let cyc = Math.floor((L + 1e-6) / P);
    let rem = L - cyc * P;
    if (rem < 1e-6) rem = 0;
    else if (P - rem < 1e-6) { cyc += 1; rem = 0; }
    Object.keys(loop.tpl).forEach(function(prop) {
      const tpl = loop.tpl[prop];
      const keep = (el.tracks[prop] || []).filter(function(k) { return k.t < loop.originStart - 1e-6; });
      const out = keep.slice();
      for (let c = 0; c < cyc; c++) {
        for (let ti = 0; ti < tpl.length; ti++) {
          const tk = tpl[ti];
          const at = S + c * P + tk.t;
          if (at >= S + L - 1e-6) continue; // the final endpoint is added only after drag
          out.push({ t: at, v: tk.v, e: tk.e || 'linear', loopId: loop.id });
        }
      }
      if (rem > 1e-6) {
        for (let ti = 0; ti < tpl.length; ti++) {
          const tk = tpl[ti];
          if (tk.t < rem - 1e-6) out.push({ t: S + cyc * P + tk.t, v: tk.v, e: tk.e || 'linear', loopId: loop.id });
        }
      }
      if (includeAutoEnd) {
        const vl = rem > 1e-6 ? evalLoopTemplate(tpl, rem) : tpl[tpl.length - 1].v;
        out.push({ t: S + L, v: vl, e: 'linear', loopId: loop.id, loopEnd: true });
      }
      out.sort(function(a, b) { return a.t - b.t; });
      el.tracks[prop] = out;
    });
  }
  function createAnimationLoop() {
    const r = ui.kfRange;
    if (!r) { toast('按住 Ctrl 点选至少两个关键帧（同一个元素）'); return; }
    const sl = getSlide();
    const el = sl.elements.find(function(e) { return e.id === r.elId; });
    if (!el) { toast('找不到选区的元素'); return; }
    const t0 = Math.min(r.t0, r.t1), t1 = Math.max(r.t0, r.t1);
    const period = t1 - t0;
    if (period < 1 / FPS - 1e-6) { toast('两个关键帧不能在同一个时间'); return; }
    const tpl = loopTemplateOf(el, t0, t1);
    const props = Object.keys(tpl);
    if (!props.length) { toast('这个范围里没有关键帧'); return; }
    sl.loops = sl.loops || [];
    const conflict = sl.loops.some(function(lp) { return lp.elId === el.id && props.some(function(p) { return !!lp.tpl[p]; }); });
    if (conflict) { toast('这个元素的这些属性已有一个动画组合；先点组合上的 × 取消旧的'); return; }
    pushUndo();
    props.forEach(function(p) { if (el.tracks[p]) el.tracks[p] = el.tracks[p].filter(function(k) { return k.t < t0 - 1e-6; }); });
    const loop = { id: uid('loop'), elId: el.id, start: t0, originStart: t0, period: period, length: period, tpl: tpl };
    sl.loops.push(loop);
    rebuildLoop(sl, loop, true);
    ui.kfRange = null; ui.kfSel = []; ui.selectedLoopId = loop.id; ui.selectedKey = null; ui.selectedId = el.id;
    ui.time = slideStarts()[slideIndexAt(ui.time)] + t0;
    renderAll(); scheduleSave();
    toast('已做成动画组合 · 基础时长 ' + period.toFixed(2) + 's');
  }
  function removeAnimationLoop(id) {
    const sl = getSlide(); const lp = (sl.loops || []).find(function(x) { return x.id === id; }); if (!lp) return;
    const el = sl.elements.find(function(e) { return e.id === lp.elId; });
    pushUndo();
    if (el && el.tracks) Object.keys(lp.tpl).forEach(function(p) { if (el.tracks[p]) el.tracks[p] = el.tracks[p].filter(function(k) { return !(k.loopId === lp.id); }); });
    sl.loops = sl.loops.filter(function(x) { return x.id !== id; });
    if (ui.selectedLoopId === id) ui.selectedLoopId = null;
    renderAll(); scheduleSave(); toast('已移除动画组合（可撤销）');
  }
  function syncLoopUI() {
    const bt = $('#btnMakeLoop'), hint = $('#loopHint');
    const r = ui.kfRange;
    const valid = !!(r && Math.abs(r.t1 - r.t0) >= 1 / FPS - 1e-6);
    if (bt) bt.disabled = !valid;
    if (hint) hint.textContent = valid ? ('已选 ' + Math.min(r.t0, r.t1).toFixed(2) + '–' + Math.max(r.t0, r.t1).toFixed(2) + 's · 做成组') : ((ui.kfSel || []).length > 1 ? '范围需同一个元素的 ≥2 个关键帧' : 'Ctrl 点关键帧多选 · 左键拖空白框选');
  }

  /* ============ 9. playback (editor) ============ */
  let playLast = 0, playRaf = 0;
  function startPlay() {
    if (ui.time >= totalDuration() - .01) ui.time = 0;
    ui.playing = true;
    if (ui.time >= totalDuration() - .01) setTime(0);
    playLast = performance.now();
    updatePlayheadUI(); applyStageTime();
    cancelAnimationFrame(playRaf);
    playRaf = requestAnimationFrame(playTick);
  }
  function stopPlay() {
    ui.playing = false; cancelAnimationFrame(playRaf); updatePlayheadUI(); applyStageTime();
  }
  function togglePlay() { if (ui.playing) stopPlay(); else startPlay(); }
  function playTick(now) {
    if (!ui.playing) return;
    const dt = Math.min(.1, (now - playLast) / 1000); playLast = now;
    const next = ui.time + dt;
    if (next >= totalDuration()) { ui.time = totalDuration(); stopPlay(); setTime(totalDuration()); return; }
    const before = slideIndexAt(ui.time);
    ui.time = next;
    const idx = slideIndexAt(ui.time);
    if (idx !== before) {
      ui.lastSlideIdx = idx; ui.selectedId = null;
      renderStage(); renderRight(); renderLeftPanel(); renderTimeline();
    } else {
      applyStageTime();
    }
    updatePlayheadUI();
    playRaf = requestAnimationFrame(playTick);
  }
  function stepFrame(dir) {
    if (ui.playing) stopPlay();
    const f = Math.round(ui.time * FPS) + dir;
    const maxF = Math.round(totalDuration() * FPS);
    setTime(clamp(f, 0, maxF) / FPS);
  }
  function stepSlide(d) {
    const idx = slideIndexAt(ui.time);
    const ni = clamp(idx + d, 0, project.slides.length - 1);
    if (ni === idx && d > 0) { ui.time = slideStarts()[idx] + project.slides[idx].duration - .001; setTime(ui.time); return; }
    ui.playing = false; setTime(slideStarts()[ni] + revealOffset(project.slides[ni]));
  }

  /* ============ 10. slide / project ops ============ */

  /* ===== resizable panels (left / right / timeline) ===== */
  const LAYOUT_KEY = 'aniways.v0.01.layout';
  function readSavedLayout() {
    try { const o = JSON.parse(localStorage.getItem(LAYOUT_KEY) || 'null'); return (o && typeof o === 'object') ? o : null; } catch (e) { return null; }
  }
  function applySavedLayout() {
    const o = readSavedLayout(); if (!o) return;
    const rt = document.documentElement;
    if (o.left) rt.style.setProperty('--left-w', clamp(+o.left, 180, 420) + 'px');
    if (o.right) rt.style.setProperty('--right-w', clamp(+o.right, 200, 460) + 'px');
    if (o.timeline) rt.style.setProperty('--timeline-h', clamp(+o.timeline, 150, Math.round(window.innerHeight * .62)) + 'px');
  }
  function saveLayoutFromDOM() {
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify({
        left: $('#leftPanel').offsetWidth,
        right: $('#rightPanel').offsetWidth,
        timeline: $('#timeline').offsetHeight
      }));
    } catch (e) {}
  }
  function applyPanelSize(kind, val) {
    const rt = document.documentElement;
    if (kind === 'left') rt.style.setProperty('--left-w', Math.round(val) + 'px');
    else if (kind === 'right') rt.style.setProperty('--right-w', Math.round(val) + 'px');
    else rt.style.setProperty('--timeline-h', Math.round(val) + 'px');
    fitStage(); renderTimeline();
  }
  function beginResize(e) {
    const r = e.target.closest('[data-resize]'); if (!r || e.button !== 0) return;
    e.preventDefault();
    const kind = r.dataset.resize;
    const st = { kind: kind, r: r, sx: e.clientX, sy: e.clientY,
      left: $('#leftPanel').offsetWidth, right: $('#rightPanel').offsetWidth, timeline: $('#timeline').offsetHeight, moved: false };
    r.classList.add('dragging');
    document.body.classList.add(kind === 'timeline' ? 'row-resizing' : 'col-resizing');
    function move(ev) {
      if (!r.isConnected) return;
      const dx = ev.clientX - st.sx, dy = ev.clientY - st.sy;
      if (!st.moved && Math.abs(kind === 'timeline' ? dy : dx) < 2) return;
      st.moved = true;
      if (kind === 'left') applyPanelSize('left', clamp(st.left + dx, 180, 420));
      else if (kind === 'right') applyPanelSize('right', clamp(st.right - dx, 200, 460));
      else applyPanelSize('timeline', clamp(st.timeline - dy, 150, Math.round(window.innerHeight * .62)));
    }
    function up() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      r.classList.remove('dragging');
      document.body.classList.remove('row-resizing', 'col-resizing');
      if (st.moved) saveLayoutFromDOM();
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }
  document.addEventListener('pointerdown', beginResize);
  document.addEventListener('dblclick', function(e) {
    const r = e.target.closest('[data-resize]'); if (!r) return;
    const kind = r.dataset.resize;
    const rt = document.documentElement;
    if (kind === 'left') rt.style.setProperty('--left-w', '254px');
    else if (kind === 'right') rt.style.setProperty('--right-w', '284px');
    else rt.style.setProperty('--timeline-h', '304px');
    fitStage(); renderTimeline(); saveLayoutFromDOM(); toast('已恢复默认尺寸');
  });

  /* ===== home screen (v0.01: 默认没有草稿) ===== */
  function readSavedProject() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || !Array.isArray(o.slides) || !o.slides.length) return null;
      return o;
    } catch (e) { return null; }
  }
  function renderHome() {
    const box = $('#homeRecent'); if (!box) return;
    const saved = readSavedProject();
    if (!saved) { box.innerHTML = '<div class="recent-empty">本地还没有草稿。新建一个，或者打开之前保存的 .aniways.json 项目文件。</div>'; return; }
    const n = saved.slides.length; let total = 0;
    saved.slides.forEach(function(s) { total += Math.max(.5, s.duration || 5); });
    box.innerHTML = '<div class="recent-label">最近草稿</div>' +
      '<div class="recent-card" data-action="home-recent" title="继续编辑这份本地草稿">' +
      '<div class="recent-thumb">' + pad2(n) + '</div>' +
      '<div class="recent-main"><div class="recent-name">' + esc(saved.name || '未命名草稿') + '</div>' +
      '<div class="recent-meta">' + n + ' 页 · ' + fmtTime(total) + ' · 存在这台电脑的浏览器里</div></div>' +
      '<button class="recent-forget" data-action="home-forget" title="从这台电脑删除本地草稿">移除</button>' +
      '</div>';
  }
  function showEditor() {
    $('#home').classList.add('hidden');
    $('#app').classList.remove('hidden');
    setTimeout(fitStage, 30); setTimeout(fitStage, 150);
  }
  function showHome() {
    if (ui.playing) stopPlay();
    if (ui.present.on) exitPresent();
    $('#app').classList.add('hidden');
    $('#home').classList.remove('hidden');
    renderHome();
  }
  function enterFresh(proj, msg) {
    project = proj;
    undoStack.length = 0; redoStack.length = 0;
    ui.time = 0; ui.playing = false; ui.selectedId = null; ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null; ui.selectedLoopId = null; ui.leftTab = 'assets'; ui.zoom = 1; ui.lastSlideIdx = 0;
    showEditor(); renderAll(); scheduleSave(); refreshUndoButtons();
    if (msg) toast(msg);
  }
  function homeNew() { enterFresh(buildBlankProject(), '已新建空白草稿'); }
  function homeDemo() {
    project = buildDefaultProject(); undoStack.length = 0; redoStack.length = 0;
    ui.time = Math.min(1.4, totalDuration()); ui.playing = false; ui.selectedId = null; ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null; ui.selectedLoopId = null;
    ui.leftTab = 'assets'; ui.zoom = 1; ui.lastSlideIdx = slideIndexAt(ui.time);
    showEditor(); renderAll(); scheduleSave(); refreshUndoButtons(); toast('示例稿已打开');
  }
  function homeRecent() {
    const sp = readSavedProject(); if (!sp) { renderHome(); return; }
    enterFresh(sp, '已打开上次的草稿');
  }
  function homeForget() { try { localStorage.removeItem(STORE_KEY); } catch (e) {} renderHome(); toast('已从这台电脑移除本地草稿'); }
  function goHome() { doSave(); showHome(); }

  function renderAll() {
    ensureValidSelection();
    const pn = $('#projectName'); if (pn) pn.value = project.name || '未命名草稿';
    ui.lastSlideIdx = slideIndexAt(ui.time);
    renderRail(); renderLeftPanel(); renderStage(); renderRight(); renderTimeline(); updatePlayheadUI(); refreshUndoButtons();
  }

  function addSlide() {
    pushUndo();
    const idx = slideIndexAt(ui.time);
    const cur = project.slides[idx];
    const s = { id: uid('slide'), name: '新幻灯片 ' + (project.slides.length + 1), duration: 5, bg: (cur && cur.bg) || '#161616', elements: [] };
    project.slides.splice(idx + 1, 0, s);
    ui.selectedId = null; ui.time = slideStarts()[idx + 1] + .001; ui.lastSlideIdx = slideIndexAt(ui.time);
    renderAll(); scheduleSave(); toast('已新建一页');
  }
  function deleteCurrentSlide() {
    if (project.slides.length <= 1) { toast('至少留一页'); return; }
    const idx = slideIndexAt(ui.time);
    pushUndo();
    project.slides.splice(idx, 1);
    const ni = Math.min(idx, project.slides.length - 1);
    ui.selectedId = null; ui.time = slideStarts()[ni] + revealOffset(project.slides[ni]); ui.lastSlideIdx = ni;
    renderAll(); scheduleSave(); toast('已删除这一页');
  }
  function setSlideDuration(v) {
    const idx = slideIndexAt(ui.time), sl = project.slides[idx];
    const val = clamp(+v || 5, .5, 60);
    if (Math.abs(val - sl.duration) < .001) return;
    pushUndo(); sl.duration = val;
    if (ui.time > totalDuration()) ui.time = totalDuration();
    ui.lastSlideIdx = slideIndexAt(ui.time);
    renderAll(); scheduleSave();
  }

  function downloadFile(name, content, type) {
    const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 3000);
  }
  function projectBaseName() {
    return (project.name || 'AniWays').replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 40) || 'AniWays';
  }
  function exportProjectFile() {
    downloadFile(projectBaseName() + '.aniways.json', JSON.stringify(project, null, 2), 'application/json');
    toast('已保存项目 JSON');
  }
  function openProjectFile() { $('#projectFile').click(); }
  function onProjectFile(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = '';
    const fr = new FileReader();
    fr.onload = function() {
      try {
        const obj = JSON.parse(fr.result);
        if (!obj || !Array.isArray(obj.slides) || !obj.slides.length) throw new Error('不是 AniWays 项目');
        undoStack.length = 0; redoStack.length = 0;
        project = obj; project.assets = project.assets || []; project.width = project.width || 1920; project.height = project.height || 1080;
        ui.time = 0; ui.selectedId = null; ui.leftTab = 'assets'; ui.zoom = 1; ui.lastSlideIdx = 0;
        showEditor();
        renderAll(); scheduleSave(); toast('已打开项目 · ' + f.name);
      } catch (err) { toast('项目文件打不开：' + (err.message || err)); }
    };
    fr.readAsText(f);
  }
  function newBlankProject() {
    pushUndo(); project = buildBlankProject();
    ui.time = 0; ui.selectedId = null; ui.leftTab = 'assets'; ui.zoom = 1; ui.lastSlideIdx = 0;
    renderAll(); scheduleSave(); toast('已新建空白草稿');
  }
  function resetDemo() {
    pushUndo(); project = buildDefaultProject();
    ui.time = Math.min(1.4, totalDuration()); ui.selectedId = null; ui.leftTab = 'assets'; ui.zoom = 1;
    ui.lastSlideIdx = slideIndexAt(ui.time);
    renderAll(); scheduleSave(); toast('已重置为示例稿');
  }

  /* ============ 11. exported single-file HTML player ============ */
  function buildExportHTML() {
    const deck = clone(project);
    delete deck.assets;
    const titleText = esc(deck.name || 'AniWays');
    const json = JSON.stringify(deck).replace(/</g, '\\u003c');
    const fontB64 = window.__MISANS_WOFF2_B64__ || '';
    const fontCss = fontB64 ? '@font-face{font-family:"MiSans";src:url(data:font/woff2;base64,' + fontB64 + ') format("woff2");font-weight:100 900;font-style:normal;font-display:swap;}\n' : '';
    const css = [
      '*{box-sizing:border-box}',
      'html,body{height:100%;margin:0;background:#070707;overflow:hidden;-webkit-font-smoothing:antialiased}',
      'body{font-family:"MiSans","Microsoft YaHei",system-ui,sans-serif}',
      '#stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:center center;overflow:hidden;background:#161616;box-shadow:0 0 90px rgba(0,0,0,.65)}',
      '.el{position:absolute;left:0;top:0;transform-origin:center center;box-sizing:border-box;will-change:transform,opacity}',
      '.el.text{display:flex;flex-direction:column;white-space:pre-wrap;word-break:break-word}',
      '.el.image{overflow:hidden}',
      '.el.image img{width:100%;height:100%;display:block;object-fit:fill;pointer-events:none}',
      '#brand{position:fixed;top:16px;left:22px;font-size:12px;letter-spacing:1.2px;color:rgba(255,255,255,.34);font-weight:700;pointer-events:none;z-index:5}',
      '#brand b{color:rgba(35,245,191,.86)}',
      '#hint{position:fixed;bottom:15px;left:22px;font-size:11px;color:rgba(255,255,255,.28);pointer-events:none;z-index:5}',
      '#count{position:fixed;bottom:15px;right:22px;font-size:11px;color:rgba(255,255,255,.36);font-variant-numeric:tabular-nums;pointer-events:none;z-index:5;letter-spacing:.6px}',
      '#hud{position:fixed;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.06);z-index:6}',
      '#bar{height:100%;width:0%;background:#23F5BF}'
    ].join('\n');

    const player = [
      '(function(){',
      '  var deck = window.__ANIWAYS_DECK__;',
      '  var EASE = { linear:function(t){return t;}, easeIn:function(t){return t*t;}, easeOut:function(t){return 1-Math.pow(1-t,2);}, easeInOut:function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}, easeOutBack:function(t){var c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);} };',
      '  var KP = ["x","y","scale","rotation","opacity"];',
      '  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}',
      '  function baseVal(el,p){ if(p==="scale")return el.scale==null?1:el.scale; if(p==="opacity")return el.opacity==null?1:el.opacity; if(p==="rotation")return el.rotation||0; return el[p]==null?0:el[p]; }',
      '  function evalProp(el,p,t){ var tr=el.tracks&&el.tracks[p]; if(!tr||!tr.length)return baseVal(el,p); if(t<=tr[0].t)return tr[0].v; if(t>=tr[tr.length-1].t)return tr[tr.length-1].v; for(var i=0;i<tr.length-1;i++){var a=tr[i],b=tr[i+1]; if(t>=a.t&&t<b.t){var raw=(t-a.t)/((b.t-a.t)||1); var e=(EASE[a.e]||EASE.linear)(raw); return a.v+(b.v-a.v)*e;}} return tr[tr.length-1].v; }',
      '  var stage=document.getElementById("stage"), nodes=[], idx=0, t=0, playing=true, last=0, dur=5;',
      '  function mk(el){',
      '    var n=document.createElement("div"); n.className="el "+el.type; n.style.width=(el.w||0)+"px"; n.style.height=(el.h||0)+"px";',
      '    if(el.type==="text"){ n.style.fontSize=(el.fontSize||32)+"px"; n.style.fontWeight=String(el.fontWeight||500); n.style.color=el.color||"#ffffff"; n.style.lineHeight=String(el.lineHeight||1.2); n.style.letterSpacing=(el.letterSpacing||0)+"px"; n.style.textAlign=el.align||"left"; n.style.justifyContent=el.valign==="middle"?"center":"flex-start"; n.textContent=el.text==null?"":el.text; }',
      '    else if(el.type==="shape"){ n.style.background=el.fill||"#ffffff"; if(el.shape==="ellipse")n.style.borderRadius="50%"; else if(el.shape==="star")n.style.clipPath="polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)"; else n.style.borderRadius=(el.radius||0)+"px"; }',
      '    else if(el.type==="image"){ var im=document.createElement("img"); im.src=el.src; im.draggable=false; im.alt=el.name||""; n.appendChild(im); if(el.radius)n.style.borderRadius=el.radius+"px"; }',
      '    if(el.blur)n.style.filter="blur("+el.blur+"px)";',
      '    return n;',
      '  }',
      '  function apply(time){',
      '    for(var i=0;i<nodes.length;i++){ var el=nodes[i].el, n=nodes[i].node; var x=evalProp(el,"x",time), y=evalProp(el,"y",time), sc=Math.max(.001,evalProp(el,"scale",time)), r=evalProp(el,"rotation",time), o=clamp(evalProp(el,"opacity",time),0,1); n.style.transform="translate("+x.toFixed(2)+"px,"+y.toFixed(2)+"px) rotate("+r.toFixed(2)+"deg) scale("+sc.toFixed(4)+")"; n.style.opacity=o.toFixed(3); }',
      '    document.getElementById("bar").style.width=(dur?Math.min(100,time/dur*100):0)+"%";',
      '  }',
      '  function build(i){ var s=deck.slides[i]; stage.style.background=s.bg||"#161616"; stage.innerHTML=""; nodes=[]; var arr=s.elements||[]; for(var k=0;k<arr.length;k++){ var n=mk(arr[k]); stage.appendChild(n); nodes.push({el:arr[k],node:n}); } apply(t); }',
      '  function fit(){ var w=deck.width||1920,h=deck.height||1080; stage.style.width=w+"px"; stage.style.height=h+"px"; var s=Math.min(window.innerWidth/w,window.innerHeight/h); stage.style.transform="translate(-50%,-50%) scale("+s+")"; }',
      '  function go(i){ idx=(i+deck.slides.length)%deck.slides.length; t=0; playing=true; dur=Math.max(.5,deck.slides[idx].duration||5); last=performance.now(); build(idx); document.getElementById("count").textContent=(idx+1)+" / "+deck.slides.length; }',
      '  function next(){ go(idx+1); }',
      '  function prev(){ go(idx-1); }',
      '  window.addEventListener("keydown",function(e){',
      '    if(e.key==="ArrowRight"||e.key==="PageDown"){ e.preventDefault(); next(); }',
      '    else if(e.key==="ArrowLeft"||e.key==="PageUp"){ e.preventDefault(); prev(); }',
      '    else if(e.key===" "){ e.preventDefault(); if(t>=dur-.01){next();}else{playing=!playing;last=performance.now();} }',
      '    else if(e.key==="Escape"){ if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen(); }',
      '  });',
      '  document.getElementById("viewport").addEventListener("click",function(){ if(t>=dur-.01)next(); else { t=dur; playing=false; apply(t); } });',
      '  function loop(now){ if(playing){ var dt=Math.min(.1,(now-last)/1000); last=now; t+=dt; if(t>=dur){t=dur;playing=false;} apply(t); } requestAnimationFrame(loop); }',
      '  window.addEventListener("resize",fit);',
      '  fit(); go(0); requestAnimationFrame(loop);',
      '})();'
    ].join('\n');

    return '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + titleText + ' · AniWays</title>\n<style>\n' + fontCss + css + '\n</style>\n</head>\n<body>\n<div id="viewport"><div id="stage"></div></div>\n<div id="brand"><b>AniWays</b> · HTML presentation · MiSans</div>\n<div id="hint">← → 翻页 · 空格 暂停 / 继续 · 点击 下一页</div>\n<div id="count"></div>\n<div id="hud"><div id="bar"></div></div>\n<script>window.__ANIWAYS_DECK__ = ' + json + ';\n' + player + '\n</script>\n</body>\n</html>\n';
  }

  let fontDataPromise = null;
  function loadFontData() {
    if (window.__MISANS_WOFF2_B64__) return Promise.resolve(window.__MISANS_WOFF2_B64__);
    if (fontDataPromise) return fontDataPromise;
    fontDataPromise = new Promise(function(resolve) {
      const s = document.createElement('script');
      s.src = 'fonts/misans-b64.js';
      s.onload = function() { resolve(window.__MISANS_WOFF2_B64__ || null); };
      s.onerror = function() { resolve(null); };
      document.head.appendChild(s);
    });
    return fontDataPromise;
  }
  function exportHTMLFile() {
    function finish() {
      const html = buildExportHTML();
      downloadFile(projectBaseName() + '.html', html, 'text/html;charset=utf-8');
      const mb = html.length / 1048576;
      const embedded = html.indexOf('data:font/woff2;base64,') >= 0;
      toast('已导出 HTML 演示 · ' + (mb >= 1 ? mb.toFixed(1) + ' MB' : Math.round(html.length / 1024) + ' KB') + (embedded ? ' · 已内嵌 MiSans' : ' · 未内嵌字体'));
    }
    if (window.__MISANS_WOFF2_B64__) { finish(); return; }
    toast('正在打包 HTML 与 MiSans 字体…');
    loadFontData().then(finish);
  }

  /* ============ 12. in-app presentation overlay ============ */
  let presentRaf = 0, presentEls = new Map();

  function presentFit() {
    const shell = $('#presentShell'), st = $('#presentStage');
    if (!shell || !st) return;
    const s = Math.min(window.innerWidth / project.width, window.innerHeight / project.height);
    shell.style.width = Math.round(project.width * s) + 'px';
    shell.style.height = Math.round(project.height * s) + 'px';
    st.style.transform = 'scale(' + s + ')';
  }
  function presentBuild() {
    const P = ui.present, sl = project.slides[P.idx];
    const st = $('#presentStage'); st.style.background = sl.bg || '#161616';
    st.innerHTML = ''; presentEls = new Map();
    sl.elements.forEach(function(el) { const n = buildElementNode(el); n.classList.remove('selected'); st.appendChild(n); presentEls.set(el.id, n); });
    presentApply();
  }
  function presentApply() {
    const P = ui.present, sl = project.slides[P.idx];
    if (!sl) return;
    sl.elements.forEach(function(el) { const n = presentEls.get(el.id); if (n) applyElementAt(n, el, P.time); });
    $('#presentProgressBar').style.width = (((P.idx + Math.min(1, P.time / Math.max(.5, sl.duration))) / project.slides.length) * 100).toFixed(1) + '%';
  }
  function presentUpdateHud() {
    const P = ui.present;
    $('#presentCount').textContent = (P.idx + 1) + ' / ' + project.slides.length + (P.playing ? '' : '  ·  暂停');
  }
  function presentGo(i) {
    const P = ui.present;
    P.idx = (i + project.slides.length) % project.slides.length;
    P.time = 0; P.playing = true; P.last = performance.now();
    presentBuild(); presentUpdateHud();
  }
  function presentTick(now) {
    const P = ui.present; if (!P.on) return;
    const sl = project.slides[P.idx]; const dur = Math.max(.5, sl.duration);
    if (P.playing) {
      P.time += Math.min(.1, (now - P.last) / 1000); P.last = now;
      if (P.time >= dur) { P.time = dur; P.playing = false; presentUpdateHud(); }
      presentApply();
    }
    presentRaf = requestAnimationFrame(presentTick);
  }
  function startPresent(fromFirst) {
    if (ui.present.on) return;
    if (ui.playing) stopPlay();
    ui.playing = false;
    const P = ui.present; P.on = true; P.idx = fromFirst === false ? slideIndexAt(ui.time) : 0; P.time = 0; P.playing = true; P.last = performance.now();
    $('#presentOverlay').classList.remove('hidden');
    presentFit(); presentBuild(); presentUpdateHud();
    cancelAnimationFrame(presentRaf);
    presentRaf = requestAnimationFrame(presentTick);
  }
  function exitPresent() {
    const P = ui.present; if (!P.on) return;
    P.on = false; P.playing = false; cancelAnimationFrame(presentRaf);
    $('#presentOverlay').classList.add('hidden');
    if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) {} }
  }

  /* ============ 13. events / init ============ */
  function hideMenu() { $('#menuPopover').classList.add('hidden'); }
  function toggleMenu() { $('#menuPopover').classList.toggle('hidden'); }

  document.addEventListener('click', function(e) {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    const act = a.dataset.action;
    if (a.closest('#menuPopover') && act !== 'menu') hideMenu();
    switch (act) {
      case 'home-new': homeNew(); break;
      case 'home-open': openProjectFile(); break;
      case 'home-recent': homeRecent(); break;
      case 'home-demo': homeDemo(); break;
      case 'home-forget': homeForget(); break;
      case 'go-home': goHome(); break;
      case 'menu': toggleMenu(); break;
      case 'left-tab': ui.leftTab = a.dataset.tab; renderRail(); renderLeftPanel(); break;
      case 'import-asset': pickAssetFile(); break;
      case 'insert-asset': insertAsset(a.dataset.id); break;
      case 'add-text': addText(a.dataset.variant); break;
      case 'add-shape': addShape(a.dataset.shape); break;
      case 'apply-preset': applyPreset(a.dataset.preset); break;
      case 'clear-anim': clearAnimation(); break;
      case 'set-bg': setBackgroundFromPanel(a.dataset.i); break;
      case 'bg-apply-all': { pushUndo(); const bg = getSlide().bg; project.slides.forEach(function(s) { s.bg = bg; }); renderAll(); scheduleSave(); toast('已应用到所有页'); break; }
      case 'set-align': { const el = getSelected(); if (el) { pushUndo(); el.align = a.dataset.v; renderAll(); scheduleSave(); } break; }
      case 'set-valign': { const el = getSelected(); if (el) { pushUndo(); el.valign = a.dataset.v; renderAll(); scheduleSave(); } break; }
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'add-slide': addSlide(); break;
      case 'delete-slide': deleteCurrentSlide(); break;
      case 'play': togglePlay(); break;
      case 'prev': stepSlide(-1); break;
      case 'next': stepSlide(1); break;
      case 'present': startPresent(true); break;
      case 'export-html': exportHTMLFile(); break;
      case 'export-project': exportProjectFile(); break;
      case 'import-project': openProjectFile(); break;
      case 'new-project': newBlankProject(); break;
      case 'reset-demo': resetDemo(); break;
      case 'show-shortcuts': $('#shortcutsModal').classList.remove('hidden'); break;
      case 'close-shortcuts': $('#shortcutsModal').classList.add('hidden'); break;
      case 'open-settings': openSettings(); break;
      case 'close-settings': closeSettings(); break;
      case 'check-update': checkForUpdate(true); break;
      case 'zoom-fit': ui.zoom = 1; $('#zoomSlider').value = '1'; renderTimeline(); break;
      case 'toggle-keyframe': toggleKeyframe(a.dataset.prop); break;
      case 'jump-keyframe': {
        if (kfClickGuard) { kfClickGuard = false; break; }
        const kkid = a.dataset.el, kkt = +a.dataset.t, kkp = a.dataset.prop;
        if (e.ctrlKey || e.metaKey) {
          const at = kfSelIndex(kkid, kkp, kkt);
          if (at >= 0) ui.kfSel.splice(at, 1); else ui.kfSel.push({ elId: kkid, prop: kkp, t: kkt });
          ui.selectedKey = ui.kfSel.length ? ui.kfSel[ui.kfSel.length - 1] : null;
          if (ui.kfSel.length) ui.selectedId = ui.kfSel.some(function(s) { return s.elId === kkid; }) ? kkid : ui.kfSel[0].elId;
          deriveKfRange();
          if (ui.kfRange) ui.selectedId = ui.kfRange.elId;
          renderRight(); applyStageTime(); renderTimeline();
          let msg = ui.kfSel.length ? ('已选 ' + ui.kfSel.length + ' 个关键帧') : '已取消关键帧选择';
          if (ui.kfRange) msg += ' · 范围 ' + ui.kfRange.t0.toFixed(2) + '–' + ui.kfRange.t1.toFixed(2) + 's';
          else if (ui.kfSel.length > 1) msg += ' · 需要同一个元素';
          toast(msg);
        } else {
          ui.kfRange = null; ui.kfSel = [];
          jumpKeyframe(kkid, kkt, kkp);
        }
        break;
      }
      case 'make-loop': createAnimationLoop(); break;
      case 'remove-loop': removeAnimationLoop(a.dataset.loop); break;
      case 'select-clip': selectClip(a.dataset.slide); break;
      case 'duplicate-element': duplicateElement(); break;
      case 'delete-element': deleteElement(); break;
      default: break;
    }
  });
  document.addEventListener('pointerdown', function(e) {
    if (!e.target.closest('#menuPopover') && !e.target.closest('#btnMenu')) hideMenu();
  });
  document.addEventListener('change', function(e) {
    const t = e.target;
    if (t.closest('#rightPanel')) { onRightChange(e); return; }
    if (t.id === 'autoUpdate') { updatePrefs.auto = t.checked; try { localStorage.setItem(UPDATE_PREF_KEY, JSON.stringify(updatePrefs)); } catch (e) {} if (t.checked) maybeAutoCheckUpdate(); return; }
    if (t.id === 'projectName') { pushUndo(); project.name = t.value.trim() || '未命名草稿'; t.value = project.name; renderRight(); scheduleSave(); return; }
    if (t.id === 'bgColor') { pushUndo(); getSlide().bg = t.value; renderAll(); scheduleSave(); return; }
    if (t.id === 'assetFile') { onAssetFiles(e); return; }
    if (t.id === 'projectFile') { onProjectFile(e); return; }
  });
  document.addEventListener('input', function(e) {
    const t = e.target;
    if (t.closest('#rightPanel')) { onRightInput(e); return; }
    if (t.id === 'zoomSlider') { ui.zoom = +t.value; renderTimeline(); return; }
  });
  document.addEventListener('focusin', function(e) {
    if (e.target && e.target.id === 'rp-text') ui.editBefore = snapshot();
  });
  document.addEventListener('focusout', function(e) {
    if (e.target && e.target.id === 'rp-text') { ui.editBefore = null; scheduleSave(); }
  });

  // modal backdrop click
  $('#shortcutsModal').addEventListener('click', function(e) { if (e.target === this) this.classList.add('hidden'); });
  $('#settingsModal').addEventListener('click', function(e) { if (e.target === this) closeSettings(); });
  // asset drag/drop
  const dz = $('#leftPanel');
  dz.addEventListener('dragover', function(e) { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); });
  dz.addEventListener('drop', function(e) { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) { e.preventDefault(); onAssetFiles({ target: { files: e.dataTransfer.files, value: '' } }); } });

  // ---- stage pointer: select & drag ----
  let drag = null;
  stage.addEventListener('pointerdown', function(e) {
    if (ui.playing || e.button !== 0) return;
    const node = e.target.closest('.canvas-el');
    if (!node) { if (ui.selectedId) { ui.selectedId = null; ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null; renderRight(); applyStageTime(); renderTimeline(); } return; }
    const el = getSlide().elements.find(function(x) { return x.id === node.dataset.id; });
    if (!el) return;
    if (ui.selectedId !== el.id) { ui.selectedId = el.id; ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null; renderRight(); applyStageTime(); renderTimeline(); }
    const rect = stage.getBoundingClientRect();
    const k = rect.width / project.width || stageScale;
    drag = { id: el.id, sx: e.clientX, sy: e.clientY, ox: evalProp(el, 'x', getLocalTime()), oy: evalProp(el, 'y', getLocalTime()), k: k, pushed: false };
    e.preventDefault();
  });
  window.addEventListener('pointermove', function(e) {
    if (!drag) return;
    const el = getSlide().elements.find(function(x) { return x.id === drag.id; });
    if (!el) { drag = null; return; }
    const dx = (e.clientX - drag.sx) / drag.k, dy = (e.clientY - drag.sy) / drag.k;
    if (!drag.pushed) { if (Math.abs(dx) > 1 || Math.abs(dy) > 1) { pushUndo(); drag.pushed = true; } else return; }
    setPropAtTime(el, 'x', drag.ox + dx);
    setPropAtTime(el, 'y', drag.oy + dy);
    applyStageTime(); syncRightTime();
  });
  window.addEventListener('pointerup', function() {
    if (!drag) return;
    const was = drag.pushed; drag = null;
    if (was) { renderTimeline(); renderRight(); scheduleSave(); }
  });
  stage.addEventListener('dblclick', function(e) {
    const node = e.target.closest('.canvas-el'); if (!node) return;
    const el = getSlide().elements.find(function(x) { return x.id === node.dataset.id; });
    if (!el || el.type !== 'text') return;
    if (ui.selectedId !== el.id) { ui.selectedId = el.id; renderRight(); applyStageTime(); }
    const ta = $('#rp-text'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
  });

  // ---- timeline scrub ----
  let scrubbing = false;
  function timeFromClientX(clientX) {
    const cr = $('#tlContent').getBoundingClientRect();
    return clamp((clientX - cr.left - LAB_W) / ui.pxPerSec, 0, totalDuration());
  }
  let kfDrag = null, kfClickGuard = false;

  function showSnapGuide(localT) {
    const g = $('#tlSnapGuide'); if (!g) return;
    if (localT == null) { g.classList.add('hidden'); g.innerHTML = ''; return; }
    const idx = slideIndexAt(ui.time); const start = slideStarts()[idx];
    g.classList.remove('hidden');
    g.style.left = (LAB_W + (start + localT) * ui.pxPerSec).toFixed(2) + 'px';
    g.innerHTML = '<span class="snap-tag">吸附 ' + localT.toFixed(2) + 's</span>';
  }
  function beginKfDrag(e, node) {
    if (node.dataset.loop) return; // loop-generated keys: click to jump; edit them on the loop block
    const el = getSlide().elements.find(function(x) { return x.id === node.dataset.el; });
    if (!el) return;
    const prop = node.dataset.prop;
    const tr = el.tracks && el.tracks[prop]; if (!tr) return;
    const ot = +node.dataset.t;
    const k = tr.find(function(x) { return Math.abs(x.t - ot) < .001; });
    if (!k) return;
    e.preventDefault(); e.stopPropagation();
    const idx = slideIndexAt(ui.time);
    kfDrag = { el: el, prop: prop, k: k, startX: e.clientX, startY: e.clientY, origT: k.t,
      slideStart: slideStarts()[idx], dur: project.slides[idx].duration, started: false, snapT: null };
  }
  function kfDragMove(e) {
    if (!kfDrag) return;
    if (!kfDrag.started) {
      if (Math.abs(e.clientX - kfDrag.startX) < 3) return;
      kfDrag.started = true; pushUndo();
      ui.selectedId = kfDrag.el.id;
      ui.selectedKey = { elId: kfDrag.el.id, prop: kfDrag.prop, t: kfDrag.k.t };
      ui.kfSel = [{ elId: kfDrag.el.id, prop: kfDrag.prop, t: kfDrag.k.t }]; deriveKfRange();
      renderRight(); applyStageTime();
    }
    const idx = slideIndexAt(ui.time);
    const cr = $('#tlContent').getBoundingClientRect();
    let local = (e.clientX - cr.left - LAB_W) / ui.pxPerSec - kfDrag.slideStart;
    local = clamp(local, 0, kfDrag.dur);
    let target = null;
    if (!e.altKey) {
      const thr = 8 / ui.pxPerSec;
      let bestD = thr;
      const cands = [0, kfDrag.dur, getLocalTime()];
      Object.keys(KPROPS).forEach(function(p) {
        (kfDrag.el.tracks[p] || []).forEach(function(k) {
          if (k === kfDrag.k) return;
          if (p === kfDrag.prop) return; // same-track targets would create duplicate times
          cands.push(k.t);
        });
      });
      for (let i = 0; i < cands.length; i++) {
        const d = Math.abs(cands[i] - local);
        if (d < bestD) { bestD = d; target = cands[i]; }
      }
    }
    let nt = target != null ? target : Math.round(local * FPS) / FPS;
    // refuse to stack two keys of the same property on exactly the same time
    const dup = (kfDrag.el.tracks[kfDrag.prop] || []).some(function(o) { return o !== kfDrag.k && Math.abs(o.t - nt) < .0005; });
    if (dup) { showSnapGuide(null); return; }
    if (Math.abs(nt - kfDrag.k.t) > 1e-6) {
      kfDrag.k.t = nt;
      sortTrack(kfDrag.el.tracks[kfDrag.prop]);
      ui.selectedKey = { elId: kfDrag.el.id, prop: kfDrag.prop, t: nt };
      ui.kfSel = [{ elId: kfDrag.el.id, prop: kfDrag.prop, t: nt }]; deriveKfRange();
      kfDrag.snapT = target;
      renderTimeline();
    }
    kfDrag.snapT = target;
    showSnapGuide(target);
    e.preventDefault();
  }
  window.addEventListener('pointermove', kfDragMove);
  window.addEventListener('pointerup', function() {
    if (!kfDrag) return;
    const d = kfDrag; kfDrag = null;
    showSnapGuide(null);
    if (!d.started) return; // plain click is handled by the click handler (jumpKeyframe)
    kfClickGuard = true; setTimeout(function() { kfClickGuard = false; }, 250);
    const moved = Math.abs(d.k.t - d.origT) > 1e-6;
    if (moved) {
      ui.selectedId = d.el.id;
      ui.selectedKey = { elId: d.el.id, prop: d.prop, t: d.k.t };
      ui.kfSel = [{ elId: d.el.id, prop: d.prop, t: d.k.t }]; deriveKfRange();
      setTime(d.slideStart + d.k.t);
      toast('关键帧移到 ' + d.k.t.toFixed(2) + 's' + (d.snapT != null ? ' · 已吸附' : ''));
      renderRight(); renderTimeline(); applyStageTime(); scheduleSave();
    } else {
      renderTimeline();
    }
  });

  let marquee = null;
  function startMarquee(e) {
    marquee = { sx: e.clientX, sy: e.clientY, moved: false, add: !!(e.ctrlKey || e.metaKey), base: (ui.kfSel || []).slice() };
    e.preventDefault();
  }
  function marqueeHits(rect) {
    const hits = [];
    $$('.kf-node').forEach(function(n) {
      const r = n.getBoundingClientRect();
      const hit = r.right >= rect.left && r.left <= rect.right && r.bottom >= rect.top && r.top <= rect.bottom;
      n.classList.toggle('in-marquee', hit);
      if (hit) hits.push({ elId: n.dataset.el, prop: n.dataset.prop, t: +n.dataset.t });
    });
    return hits;
  }
  window.addEventListener('pointermove', function(e) {
    if (!marquee) return;
    if (!marquee.moved && Math.abs(e.clientX - marquee.sx) + Math.abs(e.clientY - marquee.sy) < 5) return;
    marquee.moved = true;
    const cr = $('#tlContent').getBoundingClientRect();
    const left = Math.min(marquee.sx, e.clientX), top = Math.min(marquee.sy, e.clientY);
    const w = Math.abs(e.clientX - marquee.sx), h = Math.abs(e.clientY - marquee.sy);
    const g = $('#tlMarquee');
    if (g) { g.classList.remove('hidden'); g.style.left = (left - cr.left) + 'px'; g.style.top = (top - cr.top) + 'px'; g.style.width = w + 'px'; g.style.height = h + 'px'; }
    marqueeHits({ left: left, right: left + w, top: top, bottom: top + h });
  });
  window.addEventListener('pointerup', function(e) {
    if (!marquee) return;
    const m = marquee; marquee = null;
    const g = $('#tlMarquee'); if (g) g.classList.add('hidden');
    if (!m.moved) {
      $$('.kf-node.in-marquee').forEach(function(n) { n.classList.remove('in-marquee'); });
      if (ui.playing) stopPlay();
      setTime(timeFromClientX(e.clientX));
      if ((ui.kfSel || []).length) {
        ui.kfSel = []; ui.selectedKey = null; deriveKfRange();
        renderRight(); applyStageTime(); renderTimeline();
      }
      return;
    }
    const rect = { left: Math.min(m.sx, e.clientX), right: Math.max(m.sx, e.clientX), top: Math.min(m.sy, e.clientY), bottom: Math.max(m.sy, e.clientY) };
    const hits = marqueeHits(rect);
    $$('.kf-node.in-marquee').forEach(function(n) { n.classList.remove('in-marquee'); });
    const sel = m.add ? m.base.slice() : [];
    const seen = new Set(sel.map(function(s) { return s.elId + '|' + s.prop + '|' + Math.round(s.t * 10000); }));
    hits.forEach(function(k) { const id = k.elId + '|' + k.prop + '|' + Math.round(k.t * 10000); if (!seen.has(id)) { sel.push(k); seen.add(id); } });
    ui.kfSel = sel; ui.selectedKey = sel.length ? sel[sel.length - 1] : null;
    if (sel.length) {
      const firstEl = sel[0].elId;
      ui.selectedId = sel.every(function(s) { return s.elId === firstEl; }) ? firstEl : sel[sel.length - 1].elId;
    }
    deriveKfRange();
    if (ui.kfRange) ui.selectedId = ui.kfRange.elId;
    renderRight(); applyStageTime(); renderTimeline();
    toast(sel.length ? ('框选了 ' + sel.length + ' 个关键帧' + (ui.kfRange ? ' · 范围 ' + ui.kfRange.t0.toFixed(2) + '–' + ui.kfRange.t1.toFixed(2) + 's' : '')) : '没有选到关键帧');
  });

  let loopDrag = null;
  function hideLoopGhost() { const g = $('#tlLoopGhost'); if (g) { g.classList.add('hidden'); g.innerHTML = ''; g.style.left = ''; g.style.width = ''; } }
  function updateLoopGhost(lp, start, len, snap, mode) {
    const g = $('#tlLoopGhost'); if (!g) return;
    g.classList.remove('hidden'); g.classList.toggle('snapping', !!snap);
    g.style.left = (start * ui.pxPerSec).toFixed(2) + 'px';
    g.style.width = Math.max(18, len * ui.pxPerSec).toFixed(2) + 'px';
    let txt;
    if (snap === 'page') txt = '页尾 · 吸附';
    else if (snap != null) txt = '吸附 ' + snap + '× · ' + len.toFixed(2) + 's';
    else if (mode === 'move') txt = '移动 → ' + start.toFixed(2) + 's · 长 ' + len.toFixed(2) + 's';
    else txt = '循环 ' + (len / lp.period).toFixed(2) + '× · ' + len.toFixed(2) + 's';
    g.innerHTML = '<span class="loop-ghost-title">候选</span><span>' + txt + '</span>';
  }
  function loopDragEnsureStarted(d) {
    if (d.started) return;
    d.started = true;
    pushUndo();
    if (ui.playing) stopPlay();
    const sl = getSlide(); const lp = (sl.loops || []).find(function(x) { return x.id === d.id; });
    if (!lp) { loopDrag = null; return; }
    ui.selectedLoopId = lp.id; ui.selectedKey = null; ui.kfSel = []; ui.kfRange = null;
    rebuildLoop(sl, lp, false); // hide the auto endpoint key while dragging
    renderTimeline(); applyStageTime();
    const b = document.querySelector('.loop-block[data-loop="' + d.id + '"]'); if (b) b.classList.add('dragging');
  }
  function beginLoopDrag(e, mode, id) {
    const sl = getSlide(); const lp = (sl.loops || []).find(function(x) { return x.id === id; }); if (!lp) return;
    e.preventDefault(); e.stopPropagation();
    ui.selectedLoopId = id;
    loopDrag = { id: id, mode: mode, sx: e.clientX, origStart: lp.start, origLength: lp.length, started: false,
      candStart: lp.start, candLen: lp.length, snap: null };
  }
  window.addEventListener('pointermove', function(e) {
    if (!loopDrag) return;
    const sl = getSlide(); const lp = (sl.loops || []).find(function(x) { return x.id === loopDrag.id; });
    if (!lp) { loopDrag = null; return; }
    if (!loopDrag.started) {
      if (Math.abs(e.clientX - loopDrag.sx) < 2) return;
      loopDragEnsureStarted(loopDrag);
    }
    const pps = ui.pxPerSec; const dx = (e.clientX - loopDrag.sx) / pps;
    let s = loopDrag.origStart, l = loopDrag.origLength, snap = null;
    if (loopDrag.mode === 'resize') {
      const minEnd = loopDrag.origStart + lp.period;
      let endT = clamp(loopDrag.origStart + loopDrag.origLength + dx, minEnd, sl.duration);
      const th = 8 / pps; let best = null;
      let near = Math.abs(endT - sl.duration) <= th ? sl.duration : null;
      const maxN = Math.floor((sl.duration - loopDrag.origStart) / lp.period + 1e-6);
      for (let n = 1; n <= maxN; n++) {
        const c = loopDrag.origStart + n * lp.period;
        if (Math.abs(endT - c) <= th && (best == null || Math.abs(endT - c) < Math.abs(endT - best))) best = c;
      }
      if (near != null && (best == null || Math.abs(endT - near) <= Math.abs(endT - best))) best = near;
      if (best != null) {
        endT = best;
        snap = Math.abs(best - sl.duration) < 1e-6 ? 'page' : Math.round((best - loopDrag.origStart) / lp.period);
      }
      s = loopDrag.origStart; l = Math.max(lp.period, endT - loopDrag.origStart);
    } else {
      s = clamp(loopDrag.origStart + dx, lp.originStart, sl.duration - lp.length);
      const th = 8 / pps;
      if (Math.abs(s + lp.length - sl.duration) <= th) { s = sl.duration - lp.length; snap = 'page'; }
      l = lp.length;
    }
    loopDrag.candStart = s; loopDrag.candLen = l; loopDrag.snap = snap;
    updateLoopGhost(lp, s, l, snap, loopDrag.mode);
  });
  window.addEventListener('pointerup', function() {
    if (!loopDrag) return;
    const d = loopDrag; loopDrag = null;
    hideLoopGhost();
    if (!d.started) return;
    const sl = getSlide(); const lp = (sl.loops || []).find(function(x) { return x.id === d.id; }); if (!lp) return;
    lp.start = d.candStart; lp.length = d.candLen;
    rebuildLoop(sl, lp, true);
    ui.selectedLoopId = lp.id;
    const b = document.querySelector('.loop-block.dragging'); if (b) b.classList.remove('dragging');
    renderTimeline(); scheduleSave();
    toast('动画组合 ' + (lp.length / lp.period).toFixed(2) + '× · 长度 ' + lp.length.toFixed(2) + 's' + (d.snap ? ' · 已吸附' : ''));
  });

  $('#tlScroll').addEventListener('pointerdown', function(e) {
    if (e.button !== 0) return;
    const kn = e.target.closest('.kf-node');
    if (kn) { beginKfDrag(e, kn); return; }
    if (e.target.closest('.loop-del')) return;
    const lh = e.target.closest('.loop-handle');
    const lb = e.target.closest('.loop-block');
    if (lh || lb) { beginLoopDrag(e, lh ? 'resize' : 'move', (lh || lb).dataset.loop); return; }
    if (e.target.closest('.tl-clip') || e.target.closest('.tl-add') || e.target.closest('.tl-lab')) return;
    if (e.target.closest('.tl-ruler')) {
      if (ui.playing) stopPlay();
      scrubbing = true;
      setTime(timeFromClientX(e.clientX));
      e.preventDefault();
      return;
    }
    if (!e.target.closest('.tl-lane') && !e.target.closest('.tl-content')) return;
    startMarquee(e);
  });
  window.addEventListener('pointermove', function(e) {
    if (!scrubbing) return;
    setTime(timeFromClientX(e.clientX));
  });
  window.addEventListener('pointerup', function() { scrubbing = false; });

  // ---- keyboard ----
  function isTyping(e) {
    const t = e.target; if (!t || !t.tagName) return false;
    return /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
  }
  document.addEventListener('keydown', function(e) {
    if ($('#settingsModal') && !$('#settingsModal').classList.contains('hidden')) { if (e.key === 'Escape') { e.preventDefault(); closeSettings(); } return; }
    if ($('#app').classList.contains('hidden')) return;
    const P = ui.present;
    if (P.on) {
      if (e.key === 'Escape') { e.preventDefault(); exitPresent(); }
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); presentGo(P.idx + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); presentGo(P.idx - 1); }
      else if (e.key === ' ') { e.preventDefault(); const sl = project.slides[P.idx]; if (P.time >= Math.max(.5, sl.duration) - .01) presentGo(P.idx); else { P.playing = !P.playing; P.last = performance.now(); presentUpdateHud(); } }
      else if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function() {}); } else if (document.exitFullscreen) document.exitFullscreen(); }
      return;
    }
    if (!$('#shortcutsModal').classList.contains('hidden')) { if (e.key === 'Escape') $('#shortcutsModal').classList.add('hidden'); return; }
    if (isTyping(e)) { if (e.key === 'Escape') e.target.blur(); return; }
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (ctrl && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (ctrl && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); toast('已保存到本机'); return; }
    if (ctrl && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateElement(); return; }
    if (e.key === 'F5') { e.preventDefault(); startPresent(true); return; }
    if (e.key === ' ') { e.preventDefault(); togglePlay(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { if (getSelected()) { e.preventDefault(); deleteElement(); } return; }
    if (e.key === 'Escape') { if (getSelected()) { ui.selectedId = null; renderRight(); applyStageTime(); } else hideMenu(); $('#shortcutsModal').classList.add('hidden'); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      if (getSelected()) {
        if (e.key === 'ArrowLeft') nudgeSelected(-step, 0);
        else if (e.key === 'ArrowRight') nudgeSelected(step, 0);
        else if (e.key === 'ArrowUp') nudgeSelected(0, -step);
        else nudgeSelected(0, step);
      } else if (e.key === 'ArrowLeft') stepFrame(-1);
      else if (e.key === 'ArrowRight') stepFrame(1);
      return;
    }
  });

  window.addEventListener('resize', function() { fitStage(); if (ui.present.on) presentFit(); });

  /* ============ 12. settings + GitHub update checker ============ */
  const APP_VERSION = '0.01';
  const UPDATE_REPO = 'NoterdayYQ97/AniWays';
  const UPDATE_PREF_KEY = 'aniways.v0.01.updatePrefs';
  const UPDATE_LAST_KEY = 'aniways.v0.01.updateLast';
  const UPDATE_INTERVAL = 6 * 60 * 60 * 1000;
  let updatePrefs = { auto: true };
  try { const up = JSON.parse(localStorage.getItem(UPDATE_PREF_KEY) || 'null'); if (up && typeof up.auto === 'boolean') updatePrefs.auto = up.auto; } catch (e) {}
  let updateState = { status: 'idle', latest: null, url: '', notes: '', error: '', checkedAt: 0, updateAvailable: false };
  let updateCheckPromise = null;
  function parseVersion(v) { return String(v || '').replace(/^v/i, '').split(/[^0-9]+/).filter(Boolean).map(function(n) { return +n; }); }
  function versionGreater(a, b) {
    const A = parseVersion(a), B = parseVersion(b), n = Math.max(A.length, B.length);
    for (let i = 0; i < n; i++) { const x = A[i] || 0, y = B[i] || 0; if (x !== y) return x > y; }
    return false;
  }
  async function fetchLatestRelease() {
    let apiErr = '';
    try {
      const r = await fetch('https://api.github.com/repos/' + UPDATE_REPO + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
      if (r.ok) {
        const j = await r.json();
        if (j.tag_name) return { version: j.tag_name, url: j.html_url || ('https://github.com/' + UPDATE_REPO + '/releases'), notes: j.body || '', name: j.name || '' };
        apiErr = 'GitHub 没有可用的发布标签';
      } else apiErr = 'GitHub API ' + r.status;
    } catch (e) { apiErr = e && e.message ? e.message : 'GitHub API 连接失败'; }
    try {
      const r2 = await fetch('https://raw.githubusercontent.com/' + UPDATE_REPO + '/main/version.json?ts=' + Date.now(), { cache: 'no-store' });
      if (r2.ok) { const v = await r2.json(); if (v.version) return { version: v.version, url: v.url || ('https://github.com/' + UPDATE_REPO + '/releases'), notes: v.notes || '', name: v.name || '' }; }
    } catch (e) { apiErr = apiErr || (e && e.message ? e.message : '网络错误'); }
    throw new Error(apiErr || '连不上 GitHub');
  }
  function syncUpdateUI() {
    const st = $('#updateStatus'), link = $('#updateLink'), btn = $('#btnCheckUpdate'), auto = $('#autoUpdate');
    if (auto) auto.checked = updatePrefs.auto;
    if (btn) btn.disabled = updateState.status === 'checking';
    if (!st) return;
    st.classList.remove('ok', 'new', 'err');
    if (updateState.status === 'checking') { st.textContent = '正在连接 GitHub 检查更新…'; return; }
    if (updateState.status === 'error') {
      st.classList.add('err'); st.textContent = '检查失败：' + (updateState.error || '连不上 GitHub') + '。离线时不影响使用。';
    } else if (updateState.status === 'done') {
      if (updateState.updateAvailable) {
        st.classList.add('new'); st.innerHTML = '发现新版本 <b>' + esc(updateState.latest) + '</b>（当前 v' + APP_VERSION + '）';
      } else {
        st.classList.add('ok'); st.textContent = '已是最新版本 v' + APP_VERSION + '（GitHub 上最新为 ' + String(updateState.latest || '').replace(/^v/i, 'v') + '）';
      }
    } else { st.textContent = '尚未检查。当前版本 v' + APP_VERSION + '。'; }
    const showLink = updateState.status === 'done' && !!updateState.url;
    if (link) { link.classList.toggle('hidden', !showLink); if (showLink) link.href = updateState.url; }
  }
  function checkForUpdate(manual) {
    if (updateCheckPromise) return updateCheckPromise;
    updateState = Object.assign({}, updateState, { status: 'checking' });
    syncUpdateUI();
    updateCheckPromise = (async function() {
      try {
        const latest = await fetchLatestRelease();
        const has = versionGreater(latest.version, APP_VERSION);
        updateState = { status: 'done', latest: latest.version, url: latest.url || '', notes: latest.notes || '', error: '', checkedAt: Date.now(), updateAvailable: has };
        try { localStorage.setItem(UPDATE_LAST_KEY, JSON.stringify({ at: Date.now(), latest: latest.version, updateAvailable: has })); } catch (e) {}
        syncUpdateUI();
        if (has) toast('发现新版本 ' + latest.version + ' · 打开「设置」查看');
        else if (manual) toast('已是最新版本');
        return updateState;
      } catch (err) {
        updateState = Object.assign({}, updateState, { status: 'error', error: err && err.message ? err.message : '网络错误' });
        syncUpdateUI();
        if (manual) toast('检查更新失败：连不上 GitHub');
        return updateState;
      } finally { updateCheckPromise = null; syncUpdateUI(); }
    })();
    return updateCheckPromise;
  }
  function maybeAutoCheckUpdate() {
    if (!updatePrefs.auto) return;
    let last = 0; try { last = JSON.parse(localStorage.getItem(UPDATE_LAST_KEY) || '{}').at || 0; } catch (e) {}
    if (Date.now() - last < UPDATE_INTERVAL) return;
    setTimeout(function() { checkForUpdate(false); }, 1400);
  }
  function openSettings() { const m = $('#settingsModal'); if (m) m.classList.remove('hidden'); syncUpdateUI(); }
  function closeSettings() { const m = $('#settingsModal'); if (m) m.classList.add('hidden'); }

  // ---- boot ----
  function boot() {
    try { stage.style.userSelect = 'none'; } catch (e) {}
    // v0.01: 默认打开首页，不自动进入任何草稿。已有本地草稿只显示为「最近草稿」卡片。
    ui.time = 0; ui.lastSlideIdx = 0; ui.selectedId = null;
    applySavedLayout();
    renderHome();
    syncUpdateUI();
    maybeAutoCheckUpdate();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() { if (!$('#app').classList.contains('hidden')) fitStage(); });
  }
  // Small public hook for debugging / automated checks (v0.01).
  window.AniWays = {
    version: '0.01',
    getProject: function() { return clone(project); },
    getTime: function() { return ui.time; },
    getLocalTime: function() { return getLocalTime(); },
    getSelectedId: function() { return ui.selectedId; },
    getSlideIndex: function() { return slideIndexAt(ui.time); },
    seek: function(t) { ui.playing = false; setTime(t); },
    select: function(id) { ui.selectedId = id; renderRight(); applyStageTime(); },
    buildExportHTML: buildExportHTML,
    loadFontData: loadFontData,
    exportHTML: exportHTMLFile,
    checkUpdate: checkForUpdate,
    getUpdateState: function() { return clone(updateState); },
    openSettings: openSettings,
    getUi: function() { return { time: ui.time, selectedId: ui.selectedId, leftTab: ui.leftTab, zoom: ui.zoom }; }
  };
  boot();
})();
