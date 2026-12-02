(() => {
  "use strict";

  const root = document.getElementById("simplex-lab");
  if (!root) return;

  // Exact rational data for Slide Example 2 (PDF P93-103):
  // min f = -2x1 - 3x2
  // 2x1 + 2x2 + x3 = 12
  //  x1 + 2x2 + x4 = 8
  // 4x1       + x5 = 16
  //       4x2 + x6 = 12
  const STEPS_COMMON = [
    {
      stepIndex: 0,
      label: "初始单纯形表（迭代 0）",
      vertex: [0, 0],
      path: [[0, 0]],
      f: 0,
      basis: ["x₃", "x₄", "x₅", "x₆"],
      newRow: -1,
      enterCol: 1, // x2
      leaveRow: 3, // x6
      pivotText: "4",
      rows: [
        ["2", "2", "1", "0", "0", "0", "12"],
        ["1", "2", "0", "1", "0", "0", "8"],
        ["4", "0", "0", "0", "1", "0", "16"],
        ["0", "4", "0", "0", "0", "1", "12"]
      ],
      sigma: ["2", "3", "0", "0", "0", "0", "0"],
      ratios: ["12/2 = 6", "8/2 = 4", "y₃₂ = 0（跳过）", "12/4 = 3（最小）"],
      summary: "当前顶点 (x₁, x₂) = (0, 0)，目标值 f = 0。最大正检验数为 σ₂ = 3，选 x₂ 进基。",
      detail: "最小比值 θ = min{12/2, 8/2, 12/4} = 3，对应 x₆ 行（注意第 3 行 y₃₂ = 0 不参与比值）。以第 4 行第 2 列的 4 为主元作行变换，x₂ 顶替 x₆ 进基。"
    },
    {
      stepIndex: 1,
      label: "第 1 次旋转后（迭代 1）",
      vertex: [0, 3],
      path: [[0, 0], [0, 3]],
      f: -9,
      basis: ["x₃", "x₄", "x₅", "x₂"],
      newRow: 3,
      enterCol: 0, // x1
      leaveRow: 1, // x4
      pivotText: "1",
      rows: [
        ["2", "0", "1", "0", "0", "-1/2", "6"],
        ["1", "0", "0", "1", "0", "-1/2", "2"],
        ["4", "0", "0", "0", "1", "0", "16"],
        ["0", "1", "0", "0", "0", "1/4", "3"]
      ],
      sigma: ["2", "0", "0", "0", "0", "-3/4", "-9"],
      ratios: ["6/2 = 3", "2/1 = 2（最小）", "16/4 = 4", "y₄₁ = 0（跳过）"],
      summary: "沿 x₂ 轴跳至顶点 (0, 3)，f 由 0 降至 −9（下降量 σ₂·θ = 3×3 = 9）。",
      detail: "此时唯一正检验数为 σ₁ = 2，选 x₁ 进基。比值 θ = min{6/2, 2/1, 16/4} = 2，对应 x₄ 行，以 1 为主元，x₁ 顶替 x₄ 进基。"
    },
    {
      stepIndex: 2,
      label: "第 2 次旋转后（出现平局 θ = 4）",
      vertex: [2, 3],
      path: [[0, 0], [0, 3], [2, 3]],
      f: -13,
      basis: ["x₃", "x₁", "x₅", "x₂"],
      newRow: 1,
      enterCol: 5, // x6
      leaveRowA: 0, // x3 (Bland)
      leaveRowB: 2, // x5 (alt)
      pivotTextA: "1/2",
      pivotTextB: "2",
      rows: [
        ["0", "0", "1", "-2", "0", "1/2", "2"],
        ["1", "0", "0", "1", "0", "-1/2", "2"],
        ["0", "0", "0", "-4", "1", "2", "8"],
        ["0", "1", "0", "0", "0", "1/4", "3"]
      ],
      sigma: ["0", "0", "0", "-2", "0", "1/4", "-13"],
      ratios: ["2/(1/2) = 4（平局）", "y₂₆ = -1/2 < 0（跳过）", "8/2 = 4（平局）", "3/(1/4) = 12"],
      summary: "跳至顶点 (2, 3)，f = −13。唯一正检验数 σ₆ = 1/4，选松弛变量 x₆ 重新进基（即离开边界 4x₂ = 12）。",
      detailA: "分支 A（课件第 98—100 页，Bland 下标最小规则）：x₃ 与 x₅ 同时取最小比值 θ = 4，选下标更小的 x₃ 出基，主元为 1/2。下一步顶点 (4, 2) 同时落在三条边界上，因此是退化最优解。",
      detailB: "分支 B（课件第 101—103 页，另一常规选法）：同样在平局 θ = 4 中改选 x₅ 出基，主元为 2。这会得到不同的最优基，但几何上到达同一个最优顶点 (4, 2)。"
    }
  ];

  const FINAL_A = {
    stepIndex: 3,
    label: "分支 A 终表：换出 x₃，已达最优",
    vertex: [4, 2],
    path: [[0, 0], [0, 3], [2, 3], [4, 2]],
    f: -14,
    basis: ["x₆", "x₁", "x₅", "x₂"],
    newRow: 0,
    enterCol: -1,
    leaveRow: -1,
    rows: [
      ["0", "0", "2", "-4", "0", "1", "4"],
      ["1", "0", "1", "-1", "0", "0", "4"],
      ["0", "0", "-4", "4", "1", "0", "0"],
      ["0", "1", "-1/2", "1", "0", "0", "2"]
    ],
    sigma: ["0", "0", "-1/2", "-1", "0", "0", "-14"],
    ratios: ["—", "—", "x₅ = 0（退化基变量）", "—"],
    summary: "所有检验数 σⱼ ≤ 0，停止计算！最优解 x* = (4, 2, 0, 0, 0, 4)ᵀ，最小值 f* = −14（对应原最大化 z* = 14）。",
    detail: "注意基变量 x₅ = 0，说明 (4, 2) 是退化基本可行解：几何上 2x₁+2x₂=12、x₁+2x₂=8、4x₁=16 三条直线恰好共点于 (4, 2)。"
  };

  const FINAL_B = {
    stepIndex: 3,
    label: "分支 B 终表：换出 x₅，同样最优",
    vertex: [4, 2],
    path: [[0, 0], [0, 3], [2, 3], [4, 2]],
    f: -14,
    basis: ["x₃", "x₁", "x₆", "x₂"],
    newRow: 2,
    enterCol: -1,
    leaveRow: -1,
    rows: [
      ["0", "0", "1", "-1", "-1/4", "0", "0"],
      ["1", "0", "0", "0", "1/4", "0", "4"],
      ["0", "0", "0", "-2", "1/2", "1", "4"],
      ["0", "1", "0", "1/2", "-1/8", "0", "2"]
    ],
    sigma: ["0", "0", "0", "-3/2", "-1/8", "0", "-14"],
    ratios: ["x₃ = 0（退化基变量）", "—", "—", "—"],
    summary: "所有检验数 σⱼ ≤ 0，停止计算！换基不同但仍给出同一最优解 x* = (4, 2, 0, 0, 0, 4)ᵀ，f* = −14。",
    detail: "此时退化基变量换成 x₃ = 0。两组不同的可行基 {x₆, x₁, x₅, x₂} 与 {x₃, x₁, x₆, x₂} 对应同一个几何顶点 (4, 2)。"
  };

  const state = { step: 0, branch: "A" };

  // Coordinate mapping matching chapter05 style (origin at (44, 240), scale 44px/unit)
  const ox = 44;
  const oy = 240;
  const scale = 44;
  const px = (x) => ox + x * scale;
  const py = (y) => oy - y * scale;

  const btnPrev = document.getElementById("sx-prev");
  const btnNext = document.getElementById("sx-next");
  const btnReset = document.getElementById("sx-reset");
  const btnBranchA = document.getElementById("sx-branch-a");
  const btnBranchB = document.getElementById("sx-branch-b");
  const stepTitle = document.getElementById("sx-step-title");
  const tbody = document.getElementById("sx-tbody");
  const statusEl = document.getElementById("sx-status");
  const pathEl = document.getElementById("sx-path");
  const curDot = document.getElementById("sx-current");
  const curLabel = document.getElementById("sx-current-label");
  const levelLine = document.getElementById("sx-level");
  const metricStep = document.getElementById("sx-metric-step");
  const metricPt = document.getElementById("sx-metric-pt");
  const metricF = document.getElementById("sx-metric-f");

  function currentData() {
    if (state.step < 3) return STEPS_COMMON[state.step];
    return state.branch === "A" ? FINAL_A : FINAL_B;
  }

  function render() {
    const d = currentData();
    const leaveRow =
      state.step === 2
        ? state.branch === "A"
          ? d.leaveRowA
          : d.leaveRowB
        : d.leaveRow;
    const enterCol = d.enterCol;

    stepTitle.textContent = d.label;
    metricStep.textContent = `${state.step} / 3`;
    metricPt.textContent = `(${d.vertex[0]}, ${d.vertex[1]})`;
    metricF.textContent = String(d.f);

    btnPrev.disabled = state.step === 0;
    btnNext.disabled = state.step === 3;
    btnBranchA.setAttribute("aria-pressed", state.branch === "A" ? "true" : "false");
    btnBranchB.setAttribute("aria-pressed", state.branch === "B" ? "true" : "false");

    // Update SVG path and current vertex
    const pts = d.path.map(([x, y]) => `${px(x)},${py(y)}`).join(" ");
    pathEl.setAttribute("points", pts);
    curDot.setAttribute("cx", String(px(d.vertex[0])));
    curDot.setAttribute("cy", String(py(d.vertex[1])));
    curLabel.setAttribute("x", String(px(d.vertex[0]) + 10));
    curLabel.setAttribute("y", String(py(d.vertex[1]) - 10));
    curLabel.textContent = `(${d.vertex[0]}, ${d.vertex[1]})`;

    // Update objective level line: -2x1 - 3x2 = f  =>  2x1 + 3x2 = -f
    const z = -d.f;
    const xLeft = 0;
    const yLeft = z / 3;
    const xRight = 6.2;
    const yRight = (z - 2 * xRight) / 3;
    levelLine.setAttribute(
      "d",
      `M${px(xLeft).toFixed(1)} ${py(yLeft).toFixed(1)} L${px(xRight).toFixed(1)} ${py(yRight).toFixed(1)}`
    );

    // Update tableau rows
    tbody.textContent = "";
    d.rows.forEach((row, rIdx) => {
      const tr = document.createElement("tr");
      if (rIdx === leaveRow) tr.classList.add("leave-row");

      const th = document.createElement("th");
      th.textContent = d.basis[rIdx];
      if (rIdx === d.newRow) th.classList.add("basis-new");
      tr.appendChild(th);

      row.forEach((val, cIdx) => {
        const td = document.createElement("td");
        td.textContent = val;
        if (cIdx === 6) td.classList.add("rhs-col");
        if (cIdx === enterCol) td.classList.add("enter-col");
        if (rIdx === leaveRow && cIdx === enterCol) td.classList.add("pivot-cell");
        tr.appendChild(td);
      });

      const tdRatio = document.createElement("td");
      tdRatio.className = "simplex-ratio-note";
      tdRatio.textContent = d.ratios[rIdx];
      tr.appendChild(tdRatio);

      tbody.appendChild(tr);
    });

    // Reduced cost (sigma) row
    const trSig = document.createElement("tr");
    trSig.className = "sigma-row";
    const thSig = document.createElement("th");
    thSig.textContent = "σⱼ = zⱼ−cⱼ";
    trSig.appendChild(thSig);
    d.sigma.forEach((val, cIdx) => {
      const td = document.createElement("td");
      td.textContent = val;
      if (cIdx === 6) td.classList.add("rhs-col");
      if (cIdx === enterCol) td.classList.add("enter-col");
      trSig.appendChild(td);
    });
    const tdNote = document.createElement("td");
    tdNote.className = "simplex-ratio-note";
    tdNote.textContent = state.step === 3 ? "全部 ≤ 0（最优）" : "选最大正数进基";
    trSig.appendChild(tdNote);
    tbody.appendChild(trSig);

    // Status explanation
    const detailText =
      state.step === 2 ? (state.branch === "A" ? d.detailA : d.detailB) : d.detail;
    statusEl.textContent = "";
    const p1 = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = d.summary;
    p1.appendChild(strong);
    const p2 = document.createElement("p");
    p2.textContent = detailText;
    statusEl.append(p1, p2);
  }

  btnPrev.addEventListener("click", () => {
    if (state.step > 0) {
      state.step -= 1;
      render();
    }
  });
  btnNext.addEventListener("click", () => {
    if (state.step < 3) {
      state.step += 1;
      render();
    }
  });
  btnReset.addEventListener("click", () => {
    state.step = 0;
    render();
  });
  btnBranchA.addEventListener("click", () => {
    state.branch = "A";
    render();
  });
  btnBranchB.addEventListener("click", () => {
    state.branch = "B";
    render();
  });

  render();
})();
