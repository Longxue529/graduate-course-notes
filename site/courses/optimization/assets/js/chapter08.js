(() => {
  'use strict';
  const svg = document.getElementById('kkt-svg');
  if (!svg) return;

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const slA = document.getElementById('kkt-a');
  const slB = document.getElementById('kkt-b');
  const outA = document.getElementById('kkt-a-out');
  const outB = document.getElementById('kkt-b-out');
  const readout = document.getElementById('kkt-readout');
  const statusBox = document.getElementById('kkt-status');
  const presetBtns = [...document.querySelectorAll('.kkt-presets button')];
  const sliderBox = document.getElementById('kkt-sliders');

  let mode = 'convex'; // 'convex' (Slide P30 Ex1 domain) | 'cusp' (LICQ fails)

  // Solve min (x1-a)^2 + (x2-b)^2 s.t. x1^2+x2^2<=5, x1+2*x2<=4, x1>=0, x2>=0
  // Exact Euclidean projection onto convex feasible set S (compact & exact via candidates)
  function solveConvex(a, b) {
    const cands = [];
    const feasible = (x, y) =>
      x >= -1e-9 && y >= -1e-9 && x * x + y * y <= 5 + 1e-8 && x + 2 * y <= 4 + 1e-8;
    const dist2 = (x, y) => (x - a) * (x - a) + (y - b) * (y - b);

    // 1. Unconstrained interior
    if (feasible(a, b)) cands.push([a, b]);
    // 2. Circle arc x^2+y^2=5
    const r = Math.hypot(a, b);
    if (r > 1e-9) {
      const x = (Math.sqrt(5) * a) / r, y = (Math.sqrt(5) * b) / r;
      if (feasible(x, y)) cands.push([x, y]);
    }
    // 3. Line x + 2y = 4
    const tL = (4 - a - 2 * b) / 5;
    const xl = a + tL, yl = b + 2 * tL;
    if (feasible(xl, yl)) cands.push([xl, yl]);
    // 4. Axes x=0 (0<=y<=2) and y=0 (0<=x<=sqrt(5))
    const yc = Math.max(0, Math.min(2, b));
    if (feasible(0, yc)) cands.push([0, yc]);
    const xc = Math.max(0, Math.min(Math.sqrt(5), a));
    if (feasible(xc, 0)) cands.push([xc, 0]);
    // 5. Vertices of S: (0,0), (sqrt(5),0), (2,1), (0,2)
    for (const v of [[0, 0], [Math.sqrt(5), 0], [2, 1], [0, 2]]) cands.push(v);

    let best = cands[0], bestD = dist2(best[0], best[1]);
    for (const c of cands) {
      const d = dist2(c[0], c[1]);
      if (d < bestD) { best = c; bestD = d; }
    }
    const [x, y] = best;
    const g1 = 5 - x * x - y * y;     // >= 0
    const g2 = 4 - x - 2 * y;         // >= 0
    const g3 = x;                     // >= 0
    const g4 = y;                     // >= 0
    const act1 = g1 < 1e-4;
    const act2 = g2 < 1e-4;
    const act3 = g3 < 1e-4;
    const act4 = g4 < 1e-4;

    // Outward normals of g_i >= 0 are -grad g_i:
    // n1 = (2x, 2y), n2 = (1, 2), n3 = (-1, 0), n4 = (0, -1)
    // -grad f = (2(a-x), 2(b-y)) = sum w_i n_i
    const nfx = 2 * (a - x), nfy = 2 * (b - y);
    let w1 = 0, w2 = 0, w3 = 0, w4 = 0;
    const activeNormals = [];
    if (act1) activeNormals.push({ idx: 1, nx: 2 * x, ny: 2 * y });
    if (act2) activeNormals.push({ idx: 2, nx: 1, ny: 2 });
    if (act3) activeNormals.push({ idx: 3, nx: -1, ny: 0 });
    if (act4) activeNormals.push({ idx: 4, nx: 0, ny: -1 });

    if (activeNormals.length === 1) {
      const n = activeNormals[0];
      const w = (nfx * n.nx + nfy * n.ny) / (n.nx * n.nx + n.ny * n.ny);
      if (n.idx === 1) w1 = w;
      if (n.idx === 2) w2 = w;
      if (n.idx === 3) w3 = w;
      if (n.idx === 4) w4 = w;
    } else if (activeNormals.length === 2) {
      const [p, q] = activeNormals;
      const det = p.nx * q.ny - p.ny * q.nx;
      if (Math.abs(det) > 1e-8) {
        const wp = (nfx * q.ny - nfy * q.nx) / det;
        const wq = (p.nx * nfy - p.ny * nfx) / det;
        const setW = (i, v) => { if (i === 1) w1 = v; if (i === 2) w2 = v; if (i === 3) w3 = v; if (i === 4) w4 = v; };
        setW(p.idx, wp); setW(q.idx, wq);
      }
    }
    return { x, y, g1, g2, g3, g4, act1, act2, act3, act4, w1, w2, w3, w4, nfx, nfy, activeNormals };
  }

  function arrowDef(id, color) {
    const m = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' });
    m.appendChild(el('path', { d: 'M0 1 L9 5 L0 9 Z', fill: color }));
    return m;
  }

  function drawArrow(parent, x1, y1, x2, y2, color, markerId, width = 2.6, dash = '') {
    const attrs = { x1, y1, x2, y2, stroke: color, 'stroke-width': width, 'marker-end': `url(#${markerId})` };
    if (dash) attrs['stroke-dasharray'] = dash;
    parent.appendChild(el('line', attrs));
  }

  function renderConvex() {
    const a = Number(slA.value), b = Number(slB.value);
    outA.textContent = a.toFixed(2);
    outB.textContent = b.toFixed(2);
    const s = solveConvex(a, b);

    // Coordinate transform: x in [-0.6, 4.4], y in [-0.5, 3.5] -> 460 x 360
    const X = x => 52 + ((x + 0.6) / 5.0) * 390;
    const Y = y => 318 - ((y + 0.5) / 4.0) * 290;
    const scaleX = 390 / 5.0, scaleY = 290 / 4.0;

    svg.innerHTML = '';
    const defs = el('defs');
    defs.appendChild(arrowDef('arr-negf', 'var(--accent)'));
    defs.appendChild(arrowDef('arr-norm', 'var(--warm)'));
    svg.appendChild(defs);

    // Grid & axes
    for (let gx = 0; gx <= 4; gx++) {
      svg.appendChild(el('line', { x1: X(gx), y1: Y(-0.4), x2: X(gx), y2: Y(3.4), stroke: 'var(--line)', 'stroke-width': 1 }));
      svg.appendChild(el('text', { x: X(gx), y: Y(-0.22), 'text-anchor': 'middle', style: 'font-size:11px;fill:var(--muted)' }, String(gx)));
    }
    for (let gy = 0; gy <= 3; gy++) {
      svg.appendChild(el('line', { x1: X(-0.5), y1: Y(gy), x2: X(4.3), y2: Y(gy), stroke: 'var(--line)', 'stroke-width': 1 }));
      svg.appendChild(el('text', { x: X(-0.28), y: Y(gy) + 4, 'text-anchor': 'end', style: 'font-size:11px;fill:var(--muted)' }, String(gy)));
    }
    svg.appendChild(el('line', { x1: X(-0.5), y1: Y(0), x2: X(4.3), y2: Y(0), stroke: 'var(--ink)', 'stroke-width': 1.3 }));
    svg.appendChild(el('line', { x1: X(0), y1: Y(-0.4), x2: X(0), y2: Y(3.4), stroke: 'var(--ink)', 'stroke-width': 1.3 }));

    // Feasible region S: (0,0)->(sqrt(5),0) -> arc to (2,1) -> line to (0,2) -> (0,0)
    const pts = [`M ${X(0).toFixed(1)} ${Y(0).toFixed(1)}`, `L ${X(Math.sqrt(5)).toFixed(1)} ${Y(0).toFixed(1)}`];
    const thEnd = Math.atan2(1, 2);
    for (let k = 1; k <= 30; k++) {
      const th = (k / 30) * thEnd;
      pts.push(`L ${X(Math.sqrt(5) * Math.cos(th)).toFixed(1)} ${Y(Math.sqrt(5) * Math.sin(th)).toFixed(1)}`);
    }
    pts.push(`L ${X(0).toFixed(1)} ${Y(2).toFixed(1)} Z`);
    svg.appendChild(el('path', { d: pts.join(' '), fill: 'rgba(29, 91, 138, 0.14)', stroke: 'var(--accent)', 'stroke-width': 1.6 }));
    svg.appendChild(el('text', { x: X(0.28), y: Y(0.32), style: 'font-size:13px;font-weight:700;fill:var(--accent)' }, '可行域 S'));

    // Full constraint boundaries: g1 circle arc & g2 line
    const arc = [];
    for (let k = 0; k <= 60; k++) {
      const th = (k / 60) * (Math.PI / 2);
      arc.push(`${k ? 'L' : 'M'} ${X(Math.sqrt(5) * Math.cos(th)).toFixed(1)} ${Y(Math.sqrt(5) * Math.sin(th)).toFixed(1)}`);
    }
    svg.appendChild(el('path', { d: arc.join(' '), fill: 'none', stroke: s.act1 ? 'var(--warm)' : 'var(--muted)', 'stroke-width': s.act1 ? 2.6 : 1.4, 'stroke-dasharray': s.act1 ? '' : '5 4' }));
    svg.appendChild(el('line', { x1: X(-0.2), y1: Y(2.1), x2: X(4.1), y2: Y(-0.05), stroke: s.act2 ? 'var(--warm)' : 'var(--muted)', 'stroke-width': s.act2 ? 2.6 : 1.4, 'stroke-dasharray': s.act2 ? '' : '5 4' }));

    // Objective contour circles around (a, b)
    const dist = Math.hypot(s.x - a, s.y - b);
    for (const mult of [0.5, 1.0, 1.45]) {
      const rad = Math.max(0.18, dist * mult);
      if (rad < 3.6) {
        svg.appendChild(el('ellipse', {
          cx: X(a), cy: Y(b), rx: rad * scaleX, ry: rad * scaleY,
          fill: 'none', stroke: 'var(--accent)', 'stroke-width': mult === 1.0 ? 1.8 : 1.0,
          'stroke-dasharray': mult === 1.0 ? '6 4' : '2 4', opacity: mult === 1.0 ? 0.85 : 0.4
        }));
      }
    }

    // Normal cone wedge if 2 active constraints
    if (s.activeNormals.length === 2) {
      const [p, q] = s.activeNormals;
      const lp = Math.hypot(p.nx, p.ny), lq = Math.hypot(q.nx, q.ny);
      const R = 1.25;
      const p1x = X(s.x + (p.nx / lp) * R), p1y = Y(s.y + (p.ny / lp) * R);
      const p2x = X(s.x + (q.nx / lq) * R), p2y = Y(s.y + (q.ny / lq) * R);
      svg.appendChild(el('path', {
        d: `M ${X(s.x)} ${Y(s.y)} L ${p1x} ${p1y} L ${p2x} ${p2y} Z`,
        fill: 'rgba(180, 83, 9, 0.16)', stroke: 'none'
      }));
    }

    // Draw outward normals of active constraints (-grad g_i)
    for (const n of s.activeNormals) {
      const ln = Math.hypot(n.nx, n.ny) || 1;
      const L = 0.95;
      const ex = X(s.x + (n.nx / ln) * L), ey = Y(s.y + (n.ny / ln) * L);
      drawArrow(svg, X(s.x), Y(s.y), ex, ey, 'var(--warm)', 'arr-norm', 2.4);
      svg.appendChild(el('text', {
        x: ex + (n.nx >= 0 ? 8 : -10), y: ey + (n.idx === 1 ? 14 : (n.ny >= 0 ? -5 : 14)),
        style: 'font-size:11.5px;font-weight:700;fill:var(--warm)'
      }, `-∇g${n.idx}`));
    }

    // Draw -grad f at x*
    const lnf = Math.hypot(s.nfx, s.nfy);
    if (lnf > 1e-4) {
      const Lf = Math.min(1.15, Math.max(0.55, lnf * 0.25));
      const fx = X(s.x + (s.nfx / lnf) * Lf), fy = Y(s.y + (s.nfy / lnf) * Lf);
      drawArrow(svg, X(s.x), Y(s.y), fx, fy, 'var(--accent)', 'arr-negf', 2.8);
      svg.appendChild(el('text', {
        x: fx + (s.nfx >= 0 ? 7 : -38), y: fy - 6,
        style: 'font-size:12px;font-weight:700;fill:var(--accent)'
      }, '-∇f(x*)'));
    }

    // Unconstrained target center (a,b) and optimal point x*
    svg.appendChild(el('circle', { cx: X(a), cy: Y(b), r: 4.5, fill: 'var(--paper)', stroke: 'var(--accent)', 'stroke-width': 2 }));
    svg.appendChild(el('text', { x: X(a) + 7, y: Y(b) - 7, style: 'font-size:11.5px;fill:var(--accent)' }, `中心(${a.toFixed(1)},${b.toFixed(1)})`));
    svg.appendChild(el('circle', { cx: X(s.x), cy: Y(s.y), r: 6, fill: 'var(--warm)', stroke: 'var(--paper)', 'stroke-width': 2 }));
    svg.appendChild(el('text', { x: X(s.x) - 10, y: Y(s.y) + 20, 'text-anchor': 'end', style: 'font-size:12px;font-weight:700;fill:var(--ink)' }, `x*=(${s.x.toFixed(2)},${s.y.toFixed(2)})`));

    const actNames = [s.act1 && 'g₁', s.act2 && 'g₂', s.act3 && 'x₁≥0', s.act4 && 'x₂≥0'].filter(Boolean);
    readout.innerHTML =
      `<div class="kkt-metric ok">当前最优点 x*<b>(${s.x.toFixed(2)}, ${s.y.toFixed(2)})</b></div>` +
      `<div class="kkt-metric">起作用约束集 I(x*)<b>${actNames.length ? actNames.join(', ') : '∅（内点）'}</b></div>` +
      `<div class="kkt-metric ${s.w1 > 1e-4 ? 'ok' : ''}">圆约束乘子 w₁<b>${s.w1.toFixed(3)}</b></div>` +
      `<div class="kkt-metric ${s.w2 > 1e-4 ? 'ok' : ''}">直线约束乘子 w₂<b>${s.w2.toFixed(3)}</b></div>`;

    statusBox.className = 'kkt-status';
    if (!actNames.length) {
      statusBox.textContent = '目标中心落入可行域内部：所有约束均不起作用，互补松弛强制 w₁=w₂=w₃=w₄=0，退化为无约束条件 ∇f(x*)=0。';
    } else if (s.act1 && s.act2) {
      statusBox.textContent = '双起作用约束顶点 (2, 1)：−∇f(x*) 严格落在外法向量 −∇g₁ 与 −∇g₂ 张成的橙色非负法锥内，故 w₁ > 0、w₂ > 0，满足 K-T 条件且为全局最优！';
    } else {
      statusBox.textContent = `单边界起作用（${actNames.join(', ')}）：−∇f(x*) 与该边界的外法向量精确同向，其余非积极约束对应乘子均为 0，完美体现互补松弛 wᵢgᵢ(x*)=0。`;
    }
  }

  function renderCusp() {
    // Cusp counterexample: min x1 s.t. g1=(1-x1)^3 - x2 >= 0, g2=x2 >= 0, optimum at (1,0)
    const X = x => 58 + ((x + 0.2) / 1.8) * 370;
    const Y = y => 260 - ((y + 0.3) / 1.6) * 220;
    svg.innerHTML = '';
    const defs = el('defs');
    defs.appendChild(arrowDef('arr-negf', 'var(--accent)'));
    defs.appendChild(arrowDef('arr-norm', 'var(--warm)'));
    svg.appendChild(defs);

    svg.appendChild(el('line', { x1: X(-0.15), y1: Y(0), x2: X(1.55), y2: Y(0), stroke: 'var(--ink)', 'stroke-width': 1.3 }));
    svg.appendChild(el('line', { x1: X(0), y1: Y(-0.25), x2: X(0), y2: Y(1.2), stroke: 'var(--ink)', 'stroke-width': 1.3 }));

    // Feasible cusp region for x in [0, 1]: 0 <= y <= (1-x)^3
    const d = [`M ${X(0).toFixed(1)} ${Y(0).toFixed(1)}`, `L ${X(1).toFixed(1)} ${Y(0).toFixed(1)}`];
    for (let k = 40; k >= 0; k--) {
      const x = k / 40;
      d.push(`L ${X(x).toFixed(1)} ${Y(Math.pow(1 - x, 3)).toFixed(1)}`);
    }
    d.push('Z');
    svg.appendChild(el('path', { d: d.join(' '), fill: 'rgba(29, 91, 138, 0.15)', stroke: 'var(--warm)', 'stroke-width': 2.2 }));
    svg.appendChild(el('text', { x: X(0.24), y: Y(0.25), style: 'font-size:13px;font-weight:700;fill:var(--accent)' }, '可行域 S（尖角）'));
    svg.appendChild(el('text', { x: X(0.32), y: Y(0.68), style: 'font-size:12px;fill:var(--warm)' }, 'g₁=(1−x₁)³−x₂=0'));
    svg.appendChild(el('text', { x: X(0.22), y: Y(-0.15), style: 'font-size:12px;fill:var(--warm)' }, 'g₂=x₂=0'));

    drawArrow(svg, X(1), Y(0), X(1), Y(0.55), 'var(--warm)', 'arr-norm', 2.5);
    drawArrow(svg, X(1), Y(0), X(1), Y(-0.35), 'var(--warm)', 'arr-norm', 2.5);
    drawArrow(svg, X(1), Y(0), X(1.42), Y(0), 'var(--accent)', 'arr-negf', 2.8);
    svg.appendChild(el('text', { x: X(1) + 8, y: Y(0.52), style: 'font-size:12px;font-weight:700;fill:var(--warm)' }, '−∇g₁=(0,1)'));
    svg.appendChild(el('text', { x: X(1) + 8, y: Y(-0.28), style: 'font-size:12px;font-weight:700;fill:var(--warm)' }, '−∇g₂=(0,−1)'));
    svg.appendChild(el('text', { x: X(1.22), y: Y(0.08), style: 'font-size:12px;font-weight:700;fill:var(--accent)' }, '−∇f=(1,0)'));
    svg.appendChild(el('circle', { cx: X(1), cy: Y(0), r: 6, fill: 'var(--warm)', stroke: 'var(--paper)', 'stroke-width': 2 }));
    svg.appendChild(el('text', { x: X(0.95), y: Y(-0.22), 'text-anchor': 'end', style: 'font-size:12px;font-weight:700;fill:var(--ink)' }, '最优点 (1,0)'));

    readout.innerHTML =
      `<div class="kkt-metric ok">全局最优点 x*<b>(1, 0)（尖点）</b></div>` +
      `<div class="kkt-metric warn">约束规范 LICQ<b>不满足（梯度共线）</b></div>` +
      `<div class="kkt-metric ok">Fritz John 条件<b>成立（w₀=0, w₁=w₂=1）</b></div>` +
      `<div class="kkt-metric warn">K-T 条件<b>无解！（不是 K-T 点）</b></div>`;

    statusBox.className = 'kkt-status degen';
    statusBox.textContent = '反例 min (−x₁) s.t. (1−x₁)³−x₂≥0, x₂≥0：在全局最优点 (1,0) 处两条起作用约束的外法向量 (0,1) 与 (0,−1) 线性相关，只能张成竖直线，永远凑不出水平向量 −∇f=(1,0)！因此它是 F-J 点（w₀=0），但不是 K-T 点。';
  }

  function setPreset(name) {
    presetBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.preset === name)));
    if (name === 'cusp') {
      mode = 'cusp';
      sliderBox.style.display = 'none';
      renderCusp();
      return;
    }
    mode = 'convex';
    sliderBox.style.display = '';
    if (name === 'slide30') { slA.value = '3.0'; slB.value = '2.0'; }
    if (name === 'single')  { slA.value = '1.2'; slB.value = '2.6'; }
    if (name === 'interior'){ slA.value = '1.0'; slB.value = '0.9'; }
    renderConvex();
  }

  presetBtns.forEach(b => b.addEventListener('click', () => setPreset(b.dataset.preset)));
  slA.addEventListener('input', () => { if (mode === 'convex') renderConvex(); });
  slB.addEventListener('input', () => { if (mode === 'convex') renderConvex(); });
  setPreset('slide30');
})();
