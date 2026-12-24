/* Chapter 09: Interactive Exterior Penalty & Interior Barrier Trajectory Lab */
(() => {
  'use strict';
  const svg = document.getElementById('pen-lab-svg');
  if (!svg) return;

  const NS = 'http://www.w3.org/2000/svg';
  const tabs = [...document.querySelectorAll('.pen-tab')];
  const slider = document.getElementById('pen-param-slider');
  const paramName = document.getElementById('pen-param-name');
  const paramVal = document.getElementById('pen-param-val');
  const mPoint = document.getElementById('pen-m-point');
  const mGap = document.getElementById('pen-m-gap');
  const mF = document.getElementById('pen-m-f');
  const mCond = document.getElementById('pen-m-cond');
  const explain = document.getElementById('pen-explain');

  let mode = 'ext'; // 'ext' | 'log' | 'inv'

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function sliderToParam(t) {
    // t in [0, 100]
    if (mode === 'ext') {
      // sigma from 0.25 to 200 (log scale)
      return 0.25 * Math.pow(800, t / 100);
    }
    // barrier r from 2.0 down to 0.004 (log scale as slider goes left -> right)
    return 2.0 * Math.pow(0.002, t / 100);
  }

  function draw() {
    const t = Number(slider.value);
    const param = sliderToParam(t);
    svg.innerHTML = '';

    const W = 500, H = 340;
    const padL = 48, padR = 20, padT = 20, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    let xMin = -0.3, xMax = 2.6, yMin = -0.35, yMax = 2.35;
    if (mode === 'inv') {
      xMin = 0.4; xMax = 3.2; yMin = -0.3; yMax = 2.1;
    }
    const X = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const Y = (y) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

    // Background
    svg.appendChild(el('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' }));

    // Feasible region shading
    if (mode === 'ext' || mode === 'log') {
      // Feasible: x2 >= 1
      const y1 = Y(1);
      svg.appendChild(el('rect', {
        x: padL, y: padT, width: plotW, height: Math.max(0, y1 - padT),
        fill: 'var(--accent)', opacity: '0.11'
      }));
      svg.appendChild(el('line', {
        x1: padL, y1: y1, x2: padL + plotW, y2: y1,
        stroke: 'var(--accent)', 'stroke-width': 2.2
      }));
      svg.appendChild(el('text', {
        x: padL + plotW - 6, y: y1 - 7, 'text-anchor': 'end',
        fill: 'var(--accent)', 'font-size': 12, 'font-weight': 700
      }, '可行域 S：x₂ ≥ 1'));
      svg.appendChild(el('text', {
        x: padL + plotW - 6, y: y1 + 15, 'text-anchor': 'end',
        fill: 'var(--muted)', 'font-size': 11.5
      }, '不可行区：x₂ < 1'));
    } else {
      // Example 8.3 feasible: x1 >= 1, x2 >= 0
      const x1Line = X(1), y0Line = Y(0);
      svg.appendChild(el('rect', {
        x: x1Line, y: padT, width: Math.max(0, padL + plotW - x1Line), height: Math.max(0, y0Line - padT),
        fill: 'var(--accent)', opacity: '0.11'
      }));
      svg.appendChild(el('line', { x1: x1Line, y1: padT, x2: x1Line, y2: y0Line, stroke: 'var(--accent)', 'stroke-width': 2.2 }));
      svg.appendChild(el('line', { x1: x1Line, y1: y0Line, x2: padL + plotW, y2: y0Line, stroke: 'var(--accent)', 'stroke-width': 2.2 }));
      svg.appendChild(el('text', {
        x: x1Line + 8, y: padT + 16, fill: 'var(--accent)', 'font-size': 12, 'font-weight': 700
      }, '可行域 S：x₁ ≥ 1, x₂ ≥ 0'));
    }

    // Coordinate axes
    const x0px = X(0), y0px = Y(0);
    if (x0px >= padL && x0px <= padL + plotW) {
      svg.appendChild(el('line', { x1: x0px, y1: padT, x2: x0px, y2: padT + plotH, stroke: 'var(--muted)', opacity: 0.45, 'stroke-dasharray': '4 3' }));
    }
    if (y0px >= padT && y0px <= padT + plotH) {
      svg.appendChild(el('line', { x1: padL, y1: y0px, x2: padL + plotW, y2: y0px, stroke: 'var(--muted)', opacity: 0.45, 'stroke-dasharray': '4 3' }));
    }
    svg.appendChild(el('rect', { x: padL, y: padT, width: plotW, height: plotH, fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.2 }));

    // Ticks
    const xTicks = mode === 'inv' ? [0.5, 1, 1.5, 2, 2.5, 3] : [0, 0.5, 1, 1.5, 2, 2.5];
    xTicks.forEach(v => {
      const px = X(v);
      svg.appendChild(el('line', { x1: px, y1: padT + plotH, x2: px, y2: padT + plotH + 5, stroke: 'var(--muted)' }));
      svg.appendChild(el('text', { x: px, y: padT + plotH + 18, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 11 }, v.toFixed(1)));
    });
    const yTicks = mode === 'inv' ? [0, 0.5, 1, 1.5, 2] : [0, 0.5, 1, 1.5, 2];
    yTicks.forEach(v => {
      const py = Y(v);
      svg.appendChild(el('line', { x1: padL - 5, y1: py, x2: padL, y2: py, stroke: 'var(--muted)' }));
      svg.appendChild(el('text', { x: padL - 8, y: py + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 }, v.toFixed(1)));
    });
    svg.appendChild(el('text', { x: padL + plotW / 2, y: H - 4, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12.5, 'font-weight': 600 }, 'x₁'));
    svg.appendChild(el('text', { x: 14, y: padT + plotH / 2, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12.5, 'font-weight': 600 }, 'x₂'));

    if (mode === 'ext') {
      // Example 8.2: f = (x1-1)^2 + x2^2, g = x2 - 1 >= 0
      // Unconstrained min of f: (1, 0); Constrained min: (1, 1)
      // F(x, sigma) = (x1-1)^2 + x2^2 + sigma*(x2-1)^2 for x2 < 1
      const sigma = param;
      const x1s = 1;
      const x2s = sigma / (1 + sigma);
      const fVal = x2s * x2s;
      const Fmin = fVal + sigma * Math.pow(x2s - 1, 2);
      const cond = 1 + sigma;

      // Original f contours (dashed gray circles around (1,0))
      [0.25, 0.6, 1.0, 1.5].forEach(c => {
        const radX = Math.sqrt(c) / (xMax - xMin) * plotW;
        const radY = Math.sqrt(c) / (yMax - yMin) * plotH;
        svg.appendChild(el('ellipse', {
          cx: X(1), cy: Y(0), rx: radX, ry: radY,
          fill: 'none', stroke: 'var(--muted)', opacity: 0.35, 'stroke-dasharray': '3 3', 'stroke-width': 1.1
        }));
      });

      // Penalty function F(x, sigma) contours in x2 < 1 (ellipses compressed vertically by sqrt(1+sigma)!)
      [0.06, 0.22, 0.55].forEach(dc => {
        const rx = Math.sqrt(dc) / (xMax - xMin) * plotW;
        const ry = Math.sqrt(dc / (1 + sigma)) / (yMax - yMin) * plotH;
        svg.appendChild(el('ellipse', {
          cx: X(x1s), cy: Y(x2s), rx: rx, ry: Math.max(1.2, ry),
          fill: 'none', stroke: 'var(--warm)', opacity: 0.85, 'stroke-width': 1.5
        }));
      });

      // Trajectory from (1,0) to (1,1)
      svg.appendChild(el('line', {
        x1: X(1), y1: Y(0), x2: X(1), y2: Y(1),
        stroke: 'var(--warm)', 'stroke-width': 2.5, 'stroke-dasharray': '5 3'
      }));
      // Unconstrained min (1,0)
      svg.appendChild(el('circle', { cx: X(1), cy: Y(0), r: 4.5, fill: 'var(--muted)' }));
      svg.appendChild(el('text', { x: X(1) + 9, y: Y(0) + 4, fill: 'var(--muted)', 'font-size': 11.5 }, '无约束极小点 (1, 0)'));

      // True optimal (1,1)
      svg.appendChild(el('circle', { cx: X(1), cy: Y(1), r: 6, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 1.6 }));
      svg.appendChild(el('text', { x: X(1) + 10, y: Y(1) - 8, fill: 'var(--accent)', 'font-size': 12, 'font-weight': 700 }, '真最优解 x* = (1, 1)'));

      // Current x_sigma
      svg.appendChild(el('circle', { cx: X(x1s), cy: Y(x2s), r: 6.5, fill: 'var(--warm)', stroke: '#fff', 'stroke-width': 1.8 }));
      svg.appendChild(el('text', { x: X(x1s) - 12, y: Y(x2s) + 22, 'text-anchor': 'end', fill: 'var(--warm)', 'font-size': 12, 'font-weight': 700 }, `x(σ) = (1, ${x2s.toFixed(3)})`));

      paramName.textContent = '外点罚因子 σ（越大越贴近边界）';
      paramVal.textContent = `σ = ${sigma.toFixed(2)}`;
      mPoint.textContent = `(1.000, ${x2s.toFixed(4)})`;
      mGap.textContent = `违背量 ${(1 - x2s).toFixed(4)}（外部）`;
      mF.textContent = `f = ${fVal.toFixed(4)} ≤ f* = 1`;
      mCond.textContent = `κ = ${cond.toFixed(1)}`;
      mCond.parentElement.classList.toggle('warn', cond > 30);
      explain.innerHTML = `<strong>外点法观察（例 8.2）：</strong>迭代点 <b>x(σ) = (1, σ/(1+σ))ᵀ</b> 始终停在可行域<b>外部</b>（x₂ &lt; 1），且目标值 <b>f(x(σ)) &lt; f(x*)=1</b> 从下方逼近最优值（印证引理 8.2）。向右拉大 σ 时，橙色等高线被纵向急剧压扁，Hessian 矩阵 diag(2, 2+2σ) 的条件数 <b>κ = 1 + σ = ${cond.toFixed(1)}</b> 同步恶化，这就是外点法的“病态根源”。`;
    } else if (mode === 'log') {
      // Log barrier on Example 8.2: G(x, r) = (x1-1)^2 + x2^2 - r*ln(x2-1), x2 > 1
      // dG/dx2 = 2*x2 - r/(x2-1) = 0 => 2x2^2 - 2x2 - r = 0 => x2 = (1 + sqrt(1 + 2r))/2
      const r = param;
      const x1s = 1;
      const x2s = (1 + Math.sqrt(1 + 2 * r)) / 2;
      const fVal = x2s * x2s;
      // Hessian: diag(2, 2 + r/(x2-1)^2)
      const h22 = 2 + r / Math.pow(x2s - 1, 2);
      const cond = h22 / 2;

      // Trajectory curve inside x2 > 1
      svg.appendChild(el('line', {
        x1: X(1), y1: Y(2.2), x2: X(1), y2: Y(1),
        stroke: '#16a34a', 'stroke-width': 2.5, 'stroke-dasharray': '5 3'
      }));

      // Barrier contour approximation around (x1s, x2s)
      [0.05, 0.2, 0.5].forEach(dc => {
        const rx = Math.sqrt(dc) / (xMax - xMin) * plotW;
        const ry = Math.sqrt(dc / (h22 / 2)) / (yMax - yMin) * plotH;
        const cy = Y(x2s);
        const maxRy = Math.max(1.2, Math.min(ry, Y(1) - cy - 1));
        svg.appendChild(el('ellipse', {
          cx: X(x1s), cy: cy, rx: rx, ry: maxRy,
          fill: 'none', stroke: '#16a34a', opacity: 0.78, 'stroke-width': 1.5
        }));
      });

      svg.appendChild(el('circle', { cx: X(1), cy: Y(1), r: 6, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 1.6 }));
      svg.appendChild(el('text', { x: X(1) + 10, y: Y(1) + 16, fill: 'var(--accent)', 'font-size': 12, 'font-weight': 700 }, '真最优解 x* = (1, 1)'));

      svg.appendChild(el('circle', { cx: X(x1s), cy: Y(x2s), r: 6.5, fill: '#16a34a', stroke: '#fff', 'stroke-width': 1.8 }));
      svg.appendChild(el('text', { x: X(x1s) + 10, y: Y(x2s) + 4, fill: '#15803d', 'font-size': 12, 'font-weight': 700 }, `x(r) = (1, ${x2s.toFixed(3)})`));

      paramName.textContent = '对数障碍因子 r（向右减小 r → 0⁺）';
      paramVal.textContent = `r = ${r.toFixed(4)}`;
      mPoint.textContent = `(1.000, ${x2s.toFixed(4)})`;
      mGap.textContent = `严格内点余量 ${(x2s - 1).toFixed(4)}`;
      mF.textContent = `f = ${fVal.toFixed(4)} ≥ f* = 1`;
      mCond.textContent = `κ = ${cond.toFixed(1)}`;
      mCond.parentElement.classList.toggle('warn', cond > 30);
      explain.innerHTML = `<strong>对数障碍内点法观察（真题高频模型）：</strong>迭代点 <b>x(r) = (1, (1+√(1+2r))/2)ᵀ</b> 始终被 −r ln(x₂−1) 的“势垒墙”挡在可行域<b>内部</b>（x₂ &gt; 1），每一步都是严格可行解，且 <b>f(x(r)) ≥ f*=1</b> 从上方单调下降逼近最优值（印证引理 8.4）。随着 r→0⁺，Hessian 条件数 <b>κ = 1 + r/[2(x₂−1)²] ≈ ${cond.toFixed(1)}</b> 同样趋向无穷。`;
    } else {
      // Example 8.3: f = (x1+1)^3 / 12 + x2, s.t. x1 >= 1, x2 >= 0, inverse barrier
      // x(r) = (sqrt(1 + 2*sqrt(r)), sqrt(r))
      const r = param;
      const x1s = Math.sqrt(1 + 2 * Math.sqrt(r));
      const x2s = Math.sqrt(r);
      const fVal = Math.pow(x1s + 1, 3) / 12 + x2s;
      const h11 = 0.5 * (x1s + 1) + 2 * r / Math.pow(x1s - 1, 3);
      const h22 = 2 * r / Math.pow(x2s, 3);
      const cond = Math.max(h11, h22) / Math.min(h11, h22);

      // Draw central path for r from 2.2 down to 0.001
      let dPath = '';
      for (let i = 0; i <= 80; i++) {
        const rr = 2.2 * Math.pow(0.0004, i / 80);
        const px = X(Math.sqrt(1 + 2 * Math.sqrt(rr)));
        const py = Y(Math.sqrt(rr));
        dPath += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1) + ' ';
      }
      svg.appendChild(el('path', { d: dPath, fill: 'none', stroke: '#16a34a', 'stroke-width': 2.4, 'stroke-dasharray': '5 3' }));

      svg.appendChild(el('circle', { cx: X(1), cy: Y(0), r: 6, fill: 'var(--accent)', stroke: '#fff', 'stroke-width': 1.6 }));
      svg.appendChild(el('text', { x: X(1) + 9, y: Y(0) + 18, fill: 'var(--accent)', 'font-size': 12, 'font-weight': 700 }, '最优解 x* = (1, 0)'));

      svg.appendChild(el('circle', { cx: X(x1s), cy: Y(x2s), r: 6.5, fill: '#16a34a', stroke: '#fff', 'stroke-width': 1.8 }));
      svg.appendChild(el('text', { x: X(x1s) + 10, y: Y(x2s) - 6, fill: '#15803d', 'font-size': 12, 'font-weight': 700 }, `x(r) = (${x1s.toFixed(2)}, ${x2s.toFixed(2)})`));

      paramName.textContent = '倒数障碍因子 r（向右减小 r → 0⁺）';
      paramVal.textContent = `r = ${r.toFixed(4)}`;
      mPoint.textContent = `(${x1s.toFixed(3)}, ${x2s.toFixed(3)})`;
      mGap.textContent = `g₁=${(x1s - 1).toFixed(3)}, g₂=${x2s.toFixed(3)}`;
      mF.textContent = `f = ${fVal.toFixed(4)} ≥ 2/3`;
      mCond.textContent = `h₁₁=${h11.toFixed(1)}, h₂₂=${h22.toFixed(1)}`;
      mCond.parentElement.classList.toggle('warn', Math.max(h11, h22) > 80);
      explain.innerHTML = `<strong>倒数障碍内点法观察（课件原例 8.3）：</strong>绿色虚线就是著名的“中心路径” <b>(√(1+2√r), √r)ᵀ</b>。当 r 从 2 逐步缩小到 0.004 时，迭代点沿着严格内点区域平滑滑向边界角点 <b>(1, 0)ᵀ</b>，函数值从上方逼近 <b>f* = 2/3 ≈ 0.6667</b>。`;
    }
  }

  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      tabs.forEach(b => b.classList.toggle('active', b === btn));
      slider.value = mode === 'ext' ? '38' : '32';
      draw();
    });
  });
  slider.addEventListener('input', draw);
  draw();
})();
