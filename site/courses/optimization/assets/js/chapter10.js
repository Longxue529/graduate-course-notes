/* Chapter 10: Interactive Zoutendijk vs. Frank-Wolfe 2D Stepper on Example 1 */
(() => {
  'use strict';
  const svg = document.getElementById('fd-lab-svg');
  if (!svg) return;

  const NS = 'http://www.w3.org/2000/svg';
  const tabs = [...document.querySelectorAll('.fd-tab')];
  const btnPrev = document.getElementById('fd-prev');
  const btnNext = document.getElementById('fd-next');
  const btnReset = document.getElementById('fd-reset');
  const mStep = document.getElementById('fd-m-step');
  const mPt = document.getElementById('fd-m-pt');
  const mDir = document.getElementById('fd-m-dir');
  const mVal = document.getElementById('fd-m-val');
  const note = document.getElementById('fd-note');

  // Exact verified trajectories for Example 1:
  // min f(x) = (x1-1)^2 + (x2-2)^2 + 1  (equiv x1^2 + x2^2 - 2x1 - 4x2 + 6)
  // s.t. -2x1 + x2 >= -1, -x1 - x2 >= -2, x1 >= 0, x2 >= 0
  // Polygon vertices: (0,0), (0.5,0), (1,1), (0,2); Unconstrained min: (1,2)
  const DATA = {
    zout: [
      {
        label: '第 1 轮 · 在 x⁽¹⁾=(0,0) 求解 LP1',
        x: [0, 0], f: 6.0, grad: [-2, -4],
        d: [1, 1], target: [1, 1], lamMax: 1, lam: 1, next: [1, 1],
        active: '起作用约束：x₁=0, x₂=0（A₁=I₂）',
        html: '<strong>Zoutendijk 第 1 步：</strong>∇f(0,0)=(−2,−4)ᵀ。在约束 d₁≥0, d₂≥0, |dⱼ|≤1 下极小化 −2d₁−4d₂，最优方向 <b>d⁽¹⁾=(1, 1)ᵀ</b>（目标值 −6 &lt; 0）。算得步长上限 λ_max=1，而一维函数 2λ²−6λ+6 的无约束极小在 3/2 &gt; 1，受边界截断取 <b>λ₁=1</b>，到达 <b>x⁽²⁾=(1, 1)ᵀ</b>。'
      },
      {
        label: '第 2 轮 · 在 x⁽²⁾=(1,1) 沿边界斜行',
        x: [1, 1], f: 2.0, grad: [0, -2],
        d: [-1, 1], target: [0, 2], lamMax: 1, lam: 0.5, next: [0.5, 1.5],
        active: '起作用约束：−2x₁+x₂=−1 与 −x₁−x₂=−2',
        html: '<strong>Zoutendijk 第 2 步：</strong>∇f(1,1)=(0,−2)ᵀ。两条斜边同时起作用：−2d₁+d₂≥0 且 −d₁−d₂≥0（要求 d₁≤0 且 d₂≤−d₁）。在盒约束 |dⱼ|≤1 下极小化 −2d₂ 得 <b>d⁽²⁾=(−1, 1)ᵀ</b>（目标值 −2 &lt; 0）。步长上限 λ_max=1，一维搜索 2λ²−2λ+2 在 <b>λ₂=1/2</b> 处取极小，落于 <b>x⁽³⁾=(0.5, 1.5)ᵀ</b>。'
      },
      {
        label: '第 3 轮 · 在 x⁽³⁾=(0.5,1.5) 检验 K-T 停止',
        x: [0.5, 1.5], f: 1.5, grad: [-1, -1],
        d: [0, 0], target: null, lamMax: 0, lam: 0, next: [0.5, 1.5],
        active: '唯一积极约束：−x₁−x₂=−2',
        html: '<strong>Zoutendijk 终止（到达 K-T 点）：</strong>在 x⁽³⁾=(0.5,1.5)ᵀ 处，∇f=(−1,−1)ᵀ。LP1 要求在 −d₁−d₂≥0 下极小化 −d₁−d₂，显然最小值为 <b>0</b>！由定理 9.2，x⁽³⁾ 是 K-T 点；又因 Hessian ∇²f=2I₂ 正定（严格凸规划），故 <b>x*=(0.5, 1.5)ᵀ, f*=1.5</b> 为唯一全局最优解！'
      }
    ],
    fw: [
      {
        label: '第 1 轮 · 线性化选顶点 y⁽⁰⁾=(0,2)',
        x: [0, 0], f: 6.0, grad: [-2, -4],
        d: [0, 2], target: [0, 2], lamMax: 1, lam: 1, next: [0, 2],
        active: '全可行域解 LP：min (−2x₁−4x₂)',
        html: '<strong>Frank–Wolfe 第 1 步：</strong>不拆 A₁/A₂，直接用一阶近似 ∇f(0,0)ᵀx = −2x₁−4x₂ 在整个可行多边形上解 LP，最优顶点是 <b>y⁽⁰⁾=(0, 2)ᵀ</b>！搜索方向 d = y⁽⁰⁾−x⁽⁰⁾ = (0, 2)ᵀ，因凸集连线恒可行，直接搜 λ∈[0,1] 得 <b>λ₁=1</b>，一步跳到顶点 <b>x⁽¹⁾=(0, 2)ᵀ</b>（f=2）。'
      },
      {
        label: '第 2 轮 · 线性化选顶点 y⁽¹⁾=(1,1)',
        x: [0, 2], f: 2.0, grad: [-2, 0],
        d: [1, -1], target: [1, 1], lamMax: 1, lam: 0.5, next: [0.5, 1.5],
        active: '全可行域解 LP：min (−2x₁)',
        html: '<strong>Frank–Wolfe 第 2 步：</strong>∇f(0,2)=(−2,0)ᵀ，在可行多边形上极小化 −2x₁ 得最右端顶点 <b>y⁽¹⁾=(1, 1)ᵀ</b>！沿边线方向 d=(1,−1)ᵀ 在 [0,1] 上搜索 2λ²−2λ+2，得 <b>λ₂=1/2</b>，落于 <b>x⁽²⁾=(0.5, 1.5)ᵀ</b>（f=1.5）。'
      },
      {
        label: '第 3 轮 · 检验 ∇fᵀ(y−x)=0 终止',
        x: [0.5, 1.5], f: 1.5, grad: [-1, -1],
        d: [0, 0], target: null, lamMax: 0, lam: 0, next: [0.5, 1.5],
        active: '全可行域解 LP：min (−x₁−x₂) ≥ −2',
        html: '<strong>Frank–Wolfe 终止（定理 9.3）：</strong>在 x⁽²⁾=(0.5,1.5)ᵀ 处，∇f=(−1,−1)ᵀ。全多边形上 −x₁−x₂ 最小值为 −2（在整条斜边 x₁+x₂=2 上取得），故 <b>∇f(x⁽²⁾)ᵀ(y⁽²⁾−x⁽²⁾) = 0</b>！由定理 9.3，已达 K-T 点与凸规划全局最优解 <b>x*=(0.5, 1.5)ᵀ</b>！'
      }
    ]
  };

  let algo = 'zout';
  let idx = 0;

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render() {
    const steps = DATA[algo];
    const st = steps[idx];
    svg.innerHTML = '';

    const W = 500, H = 350;
    const padL = 48, padR = 24, padT = 22, padB = 38;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const xMin = -0.25, xMax = 1.65, yMin = -0.25, yMax = 2.45;
    const X = x => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const Y = y => padT + ((yMax - y) / (yMax - yMin)) * plotH;

    // Arrowhead markers
    const defs = el('defs');
    const mk = (id, color) => {
      const m = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' });
      m.appendChild(el('path', { d: 'M0 1 L9 5 L0 9 Z', fill: color }));
      return m;
    };
    defs.appendChild(mk('fd-arr-dir', '#c96420'));
    defs.appendChild(mk('fd-arr-ng', '#16a34a'));
    svg.appendChild(defs);

    // Axes & border
    svg.appendChild(el('rect', { x: padL, y: padT, width: plotW, height: plotH, fill: 'none', stroke: 'var(--line)' }));
    svg.appendChild(el('line', { x1: X(0), y1: padT, x2: X(0), y2: padT + plotH, stroke: 'var(--muted)', opacity: 0.45, 'stroke-dasharray': '4 3' }));
    svg.appendChild(el('line', { x1: padL, y1: Y(0), x2: padL + plotW, y2: Y(0), stroke: 'var(--muted)', opacity: 0.45, 'stroke-dasharray': '4 3' }));

    // Ticks
    [0, 0.5, 1.0, 1.5].forEach(v => {
      svg.appendChild(el('text', { x: X(v), y: padT + plotH + 17, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 11 }, v.toFixed(1)));
    });
    [0, 0.5, 1.0, 1.5, 2.0].forEach(v => {
      svg.appendChild(el('text', { x: padL - 8, y: Y(v) + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 }, v.toFixed(1)));
    });
    svg.appendChild(el('text', { x: padL + plotW / 2, y: H - 4, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12.5, 'font-weight': 600 }, 'x₁'));
    svg.appendChild(el('text', { x: 14, y: padT + plotH / 2, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12.5, 'font-weight': 600 }, 'x₂'));

    // Contour circles of f(x) = (x1-1)^2 + (x2-2)^2 + 1 centered at (1, 2)
    [0.5, 1.0, 2.0, 3.5, 5.0].forEach(r2 => {
      const r = Math.sqrt(r2);
      const rx = r / (xMax - xMin) * plotW;
      const ry = r / (yMax - yMin) * plotH;
      svg.appendChild(el('ellipse', {
        cx: X(1), cy: Y(2), rx, ry,
        fill: 'none', stroke: 'var(--muted)', opacity: 0.32, 'stroke-dasharray': '3 3', 'stroke-width': 1.1
      }));
    });
    svg.appendChild(el('circle', { cx: X(1), cy: Y(2), r: 3.5, fill: 'var(--muted)' }));
    svg.appendChild(el('text', { x: X(1) + 7, y: Y(2) + 4, fill: 'var(--muted)', 'font-size': 11 }, '无约束极小 (1,2)'));

    // Feasible polygon: (0,0) -> (0.5,0) -> (1,1) -> (0,2)
    const polyPts = [[0, 0], [0.5, 0], [1, 1], [0, 2]].map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
    svg.appendChild(el('polygon', {
      points: polyPts, fill: 'var(--accent)', 'fill-opacity': 0.13,
      stroke: 'var(--accent)', 'stroke-width': 2.2
    }));

    // Constraint labels
    svg.appendChild(el('text', { x: X(0.92), y: Y(0.45), fill: 'var(--accent)', 'font-size': 11 }, '−2x₁+x₂=−1'));
    svg.appendChild(el('text', { x: X(0.84), y: Y(1.58), fill: 'var(--accent)', 'font-size': 11 }, '−x₁−x₂=−2'));
    svg.appendChild(el('text', { x: X(0.32), y: Y(0.78), fill: 'var(--accent)', 'font-size': 12.5, 'font-weight': 700, opacity: 0.85 }, '可行域 S'));

    // Past trajectory up to idx
    for (let i = 0; i < idx; i++) {
      const a = steps[i].x, b = steps[i].next;
      svg.appendChild(el('line', {
        x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]),
        stroke: '#c96420', 'stroke-width': 2.4, opacity: 0.55
      }));
      svg.appendChild(el('circle', { cx: X(a[0]), cy: Y(a[1]), r: 4, fill: '#c96420', opacity: 0.65 }));
    }

    // Negative gradient vector (scaled nicely) from current x
    const gNorm = Math.hypot(st.grad[0], st.grad[1]) || 1;
    const ngScale = 0.36;
    const ngX = st.x[0] - (st.grad[0] / gNorm) * ngScale;
    const ngY = st.x[1] - (st.grad[1] / gNorm) * ngScale;
    svg.appendChild(el('line', {
      x1: X(st.x[0]), y1: Y(st.x[1]), x2: X(ngX), y2: Y(ngY),
      stroke: '#16a34a', 'stroke-width': 2.2, 'marker-end': 'url(#fd-arr-ng)'
    }));
    svg.appendChild(el('text', { x: X(ngX) + 6, y: Y(ngY) - 5, fill: '#15803d', 'font-size': 11.5, 'font-weight': 700 }, '−∇f'));

    // Search direction ray & next point
    if (st.target) {
      svg.appendChild(el('line', {
        x1: X(st.x[0]), y1: Y(st.x[1]), x2: X(st.target[0]), y2: Y(st.target[1]),
        stroke: '#c96420', 'stroke-width': 2.2, 'stroke-dasharray': '5 3', 'marker-end': 'url(#fd-arr-dir)'
      }));
      // Next point highlight
      svg.appendChild(el('circle', {
        cx: X(st.next[0]), cy: Y(st.next[1]), r: 5.5,
        fill: '#ffffff', stroke: '#c96420', 'stroke-width': 2.4
      }));
      svg.appendChild(el('text', {
        x: X(st.next[0]) + 9, y: Y(st.next[1]) + 15, fill: '#c96420', 'font-size': 11.5, 'font-weight': 700
      }, `下一步 (${st.next[0]}, ${st.next[1]})`));
    }

    // Optimal point star marker
    svg.appendChild(el('circle', { cx: X(0.5), cy: Y(1.5), r: 5, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 1.4 }));
    svg.appendChild(el('text', { x: X(0.5) - 10, y: Y(1.5) - 15, 'text-anchor': 'end', fill: 'var(--accent)', 'font-size': 11.5, 'font-weight': 700 }, 'x*=(0.5, 1.5)'));

    // Current point
    svg.appendChild(el('circle', { cx: X(st.x[0]), cy: Y(st.x[1]), r: 6.5, fill: '#c96420', stroke: '#fff', 'stroke-width': 1.8 }));

    mStep.textContent = st.label;
    mPt.textContent = `(${st.x[0]}, ${st.x[1]})ᵀ · f = ${st.f.toFixed(2)}`;
    mDir.textContent = st.target ? `d = (${st.d[0]}, ${st.d[1]})ᵀ · λ = ${st.lam}` : '已达 K-T 点（停止）';
    mVal.textContent = st.active;
    note.innerHTML = st.html;

    btnPrev.disabled = idx === 0;
    btnNext.disabled = idx === steps.length - 1;
  }

  tabs.forEach(t => t.addEventListener('click', () => {
    algo = t.dataset.algo;
    idx = 0;
    tabs.forEach(b => b.classList.toggle('active', b === t));
    render();
  }));
  btnPrev.addEventListener('click', () => { if (idx > 0) { idx--; render(); } });
  btnNext.addEventListener('click', () => { if (idx < DATA[algo].length - 1) { idx++; render(); } });
  btnReset.addEventListener('click', () => { idx = 0; render(); });
  render();
})();
