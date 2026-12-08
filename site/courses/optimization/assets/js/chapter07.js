(() => {
  "use strict";

  const root = document.getElementById("dual-simplex-lab");
  if (!root) return;

  // Verified exact rational tableaux for Slide Dual Simplex Ex 1 (PDF P201-206) & Ex 2 (PDF P207-212)
  const EXAMPLES = {
    ex1: {
      name: "原例 1（PDF 第 201—206 页）：min 3x₁ + 9x₂",
      cols: ["x₁", "x₂", "x₃", "x₄", "x₅"],
      slackCols: [2, 3, 4],
      steps: [
        {
          title: "初始表（迭代 0）：乘 −1 凑出单位基 (x₃, x₄, x₅)",
          f: "0",
          primalOk: false,
          dualOk: true,
          basis: ["x₃", "x₄", "x₅"],
          newRow: -1,
          leaveRow: 1, // x4 (rhs = -3, tied with x5; slide picks x4)
          enterCol: 1, // x2 (piv = -4)
          rows: [
            ["-1", "-1", "1", "0", "0", "-2"],
            ["-1", "-4", "0", "1", "0", "-3"],
            ["-1", "-7", "0", "0", "1", "-3"]
          ],
          sigma: ["-3", "-9", "0", "0", "0", "0"],
          ratioText: "离基行 x₄（最负右端 −3，与 x₅ 平局时课件取 x₄）。只看该行负元素 y₂ⱼ < 0：min{ (−3)/(−1), (−9)/(−4) } = min{ 3, 9/4 } = 9/4 → 选 x₂ 进基，负主元为 −4。",
          summary: "所有检验数 σⱼ ≤ 0（已对偶可行），但右端全为负（原始不可行），启动对偶单纯形法。",
          detail: "先选最负右端对应的基变量出基，再用最小比值确定进基列，确保旋转后全部检验数依然保持 ≤ 0。"
        },
        {
          title: "第 1 次旋转后（迭代 1）：以 −4 为主元，x₂ 顶替 x₄",
          f: "27/4",
          primalOk: false,
          dualOk: true,
          basis: ["x₃", "x₂", "x₅"],
          newRow: 1,
          leaveRow: 0, // x3 (rhs = -5/4)
          enterCol: 0, // x1 (piv = -3/4)
          rows: [
            ["-3/4", "0", "1", "-1/4", "0", "-5/4"],
            ["1/4", "1", "0", "-1/4", "0", "3/4"],
            ["3/4", "0", "0", "-7/4", "1", "9/4"]
          ],
          sigma: ["-3/4", "0", "0", "-9/4", "0", "27/4"],
          ratioText: "离基行 x₃（唯一负右端 −5/4）。看该行负元素 y₁ⱼ < 0：min{ (−3/4)/(−3/4), (−9/4)/(−1/4) } = min{ 1, 9 } = 1 → 选 x₁ 进基，负主元为 −3/4。",
          summary: "目标值 f 从 0 严格上升到 27/4（逼近最优下界），检验数继续全部 ≤ 0，右端仅剩 x₃ = −5/4 < 0。",
          detail: "注意对偶单纯形法中，极小化目标值 f 是单调不减（往上爬）的，因为当前点尚不可行，目标值低于真正最优值。"
        },
        {
          title: "第 2 次旋转后（终表）：以 −3/4 为主元，原始与对偶双可行！",
          f: "8",
          primalOk: true,
          dualOk: true,
          basis: ["x₁", "x₂", "x₅"],
          newRow: 0,
          leaveRow: -1,
          enterCol: -1,
          rows: [
            ["1", "0", "-4/3", "1/3", "0", "5/3"],
            ["0", "1", "1/3", "-1/3", "0", "1/3"],
            ["0", "0", "1", "-2", "1", "1"]
          ],
          sigma: ["0", "0", "-1", "-2", "0", "8"],
          ratioText: "右端列全部 ≥ 0 且检验数全部 ≤ 0 → 停止！直接从剩余变量列 (x₃, x₄, x₅) 检验数的相反数读出对偶最优解 w* = (1, 2, 0)ᵀ。",
          summary: "原始最优解 x* = (5/3, 1/3, 0, 0, 1)ᵀ，最小值 f* = 8；对偶最优解 w* = (1, 2, 0)ᵀ，最大值 2(1)+3(2)+3(0) = 8。",
          detail: "精确勘误提醒：课件第 205 页终表中 x₂ 行的 x₃、x₄ 列误印为 −1/4、−1/12（精确值为 1/3、−1/3），x₅ 行的 x₃ 列误印为 −3/4（精确值为 1）；上表已展示精确分数。"
        }
      ]
    },
    ex2: {
      name: "原例 2（PDF 第 207—212 页）：min 12x₁ + 8x₂ + 16x₃ + 12x₄",
      cols: ["x₁", "x₂", "x₃", "x₄", "x₅", "x₆"],
      slackCols: [4, 5],
      steps: [
        {
          title: "初始表（迭代 0）：乘 −1 凑出单位基 (x₅, x₆)",
          f: "0",
          primalOk: false,
          dualOk: true,
          basis: ["x₅", "x₆"],
          newRow: -1,
          leaveRow: 1, // x6 (rhs = -3)
          enterCol: 3, // x4 (piv = -4)
          rows: [
            ["-2", "-1", "-4", "0", "1", "0", "-2"],
            ["-2", "-2", "0", "-4", "0", "1", "-3"]
          ],
          sigma: ["-12", "-8", "-16", "-12", "0", "0", "0"],
          ratioText: "离基行 x₆（最负右端 −3）。看该行负元素 y₂ⱼ < 0：min{ (−12)/(−2), (−8)/(−2), (−12)/(−4) } = min{ 6, 4, 3 } = 3 → 选 x₄ 进基，负主元为 −4。",
          summary: "检验数全 ≤ 0（对偶可行），右端 (−2, −3)ᵀ < 0（原始不可行），先消最负的 x₆。",
          detail: "注意 x₃ 列在 x₆ 行的系数是 0，不参与比值测试。"
        },
        {
          title: "第 1 次旋转后（迭代 1）：以 −4 为主元，x₄ 顶替 x₆",
          f: "9",
          primalOk: false,
          dualOk: true,
          basis: ["x₅", "x₄"],
          newRow: 1,
          leaveRow: 0, // x5 (rhs = -2)
          enterCol: 1, // x2 (piv = -1)
          rows: [
            ["-2", "-1", "-4", "0", "1", "0", "-2"],
            ["1/2", "1/2", "0", "1", "0", "-1/4", "3/4"]
          ],
          sigma: ["-6", "-2", "-16", "0", "0", "-3", "9"],
          ratioText: "离基行 x₅（唯一负右端 −2）。看该行负元素：min{ (−6)/(−2), (−2)/(−1), (−16)/(−4) } = min{ 3, 2, 4 } = 2 → 选 x₂ 进基，负主元为 −1。",
          summary: "目标值 f 从 0 升至 9；x₄ 已翻正为 3/4，仅剩 x₅ = −2 < 0。",
          detail: "行变换：新检验行 = 旧检验行 − (−12)×新行 2，因此右下角由 0 升为 0 − (−12)(3/4) = 9。"
        },
        {
          title: "第 2 次旋转后（迭代 2）：以 −1 为主元，x₂ 顶替 x₅",
          f: "13",
          primalOk: false,
          dualOk: true,
          basis: ["x₂", "x₄"],
          newRow: 0,
          leaveRow: 1, // x4 (rhs = -1/4)
          enterCol: 0, // x1 (piv = -1/2, tied with x3 ratio=4)
          rows: [
            ["2", "1", "4", "0", "-1", "0", "2"],
            ["-1/2", "0", "-2", "1", "1/2", "-1/4", "-1/4"]
          ],
          sigma: ["-2", "0", "-8", "0", "-2", "-3", "13"],
          ratioText: "离基行 x₄（唯一负右端 −1/4）。看该行负元素：min{ (−2)/(−1/2), (−8)/(−2), (−3)/(−1/4) } = min{ 4, 4, 12 } = 4（x₁ 与 x₃ 平局，课件选下标更小的 x₁ 进基，负主元 −1/2）。",
          summary: "目标值升至 13；刚才为正的 x₄ 被拉成了 −1/4，继续消去它。",
          detail: "出现比值平局（x₁ 与 x₃ 同为 4）意味着旋转后另一列 x₃ 的检验数将恰好归零——预示着原问题存在无穷多最优解！"
        },
        {
          title: "第 3 次旋转后（终表）：以 −1/2 为主元，原始与对偶双可行！",
          f: "14",
          primalOk: true,
          dualOk: true,
          basis: ["x₂", "x₁"],
          newRow: 1,
          leaveRow: -1,
          enterCol: -1,
          rows: [
            ["0", "1", "-4", "4", "1", "-1", "1"],
            ["1", "0", "4", "-2", "-1", "1/2", "1/2"]
          ],
          sigma: ["0", "0", "0", "-4", "-4", "-2", "14"],
          ratioText: "右端 (1, 1/2)ᵀ ≥ 0 且检验数全 ≤ 0 → 停止！从剩余变量列 (x₅, x₆) 检验数相反数直接读出对偶最优解 w* = (4, 2)ᵀ。",
          summary: "最优解 x* = (1/2, 1, 0, 0)ᵀ，f* = 14；对偶最优解 w* = (4, 2)ᵀ，2(4)+3(2) = 14（非基 σ₃ = 0 说明还有另一最优顶点 (0, 3/2, 1/8, 0)ᵀ）。",
          detail: "精确勘误提醒：课件第 211 页终表将 x₂ 行右端误印为 2（实际 2 − 2×(1/2) = 1），而第 212 页结论 x* = (1/2, 1, 0, 0)ᵀ 与 f* = 14 是正确的。"
        }
      ]
    }
  };

  const state = { ex: "ex1", step: 0 };

  const btnPrev = document.getElementById("ds-prev");
  const btnNext = document.getElementById("ds-next");
  const btnReset = document.getElementById("ds-reset");
  const btnEx1 = document.getElementById("ds-ex1");
  const btnEx2 = document.getElementById("ds-ex2");
  const stepTitle = document.getElementById("ds-step-title");
  const theadRow = document.getElementById("ds-thead-row");
  const tbody = document.getElementById("ds-tbody");
  const statusEl = document.getElementById("ds-status");
  const ratioEl = document.getElementById("ds-ratio");
  const metricStep = document.getElementById("ds-metric-step");
  const metricF = document.getElementById("ds-metric-f");
  const pillPrimal = document.getElementById("ds-pill-primal");
  const pillDual = document.getElementById("ds-pill-dual");

  function render() {
    const exObj = EXAMPLES[state.ex];
    const total = exObj.steps.length - 1;
    const d = exObj.steps[state.step];
    const isFinal = state.step === total;

    stepTitle.textContent = d.title;
    metricStep.textContent = `${state.step} / ${total}`;
    metricF.textContent = d.f;

    pillPrimal.textContent = d.primalOk ? "原始可行（右端全 ≥ 0）✓" : "原始不可行（右端有负数）✗";
    pillPrimal.className = "feas-pill " + (d.primalOk ? "ok" : "no");
    pillDual.textContent = d.dualOk ? "对偶可行（检验数全 ≤ 0）✓" : "对偶不可行 ✗";
    pillDual.className = "feas-pill " + (d.dualOk ? "ok" : "no");

    btnPrev.disabled = state.step === 0;
    btnNext.disabled = isFinal;
    btnEx1.setAttribute("aria-pressed", state.ex === "ex1" ? "true" : "false");
    btnEx2.setAttribute("aria-pressed", state.ex === "ex2" ? "true" : "false");

    // Header row
    theadRow.textContent = "";
    const thB = document.createElement("th");
    thB.textContent = "基 x_B";
    theadRow.appendChild(thB);
    exObj.cols.forEach((c, idx) => {
      const th = document.createElement("th");
      th.textContent = c;
      if (idx === d.enterCol) th.classList.add("enter-col");
      theadRow.appendChild(th);
    });
    const thR = document.createElement("th");
    thR.textContent = "右端 b̄";
    thR.classList.add("rhs-col");
    theadRow.appendChild(thR);

    // Body rows
    tbody.textContent = "";
    const rhsIdx = exObj.cols.length;
    d.rows.forEach((row, rIdx) => {
      const tr = document.createElement("tr");
      if (rIdx === d.leaveRow) tr.classList.add("leave-row");

      const th = document.createElement("th");
      th.textContent = d.basis[rIdx];
      if (rIdx === d.newRow) th.classList.add("basis-new");
      tr.appendChild(th);

      row.forEach((val, cIdx) => {
        const td = document.createElement("td");
        td.textContent = val;
        if (cIdx === rhsIdx) {
          td.classList.add("rhs-col");
          if (val.startsWith("-")) td.classList.add("neg-rhs");
        }
        if (cIdx === d.enterCol) td.classList.add("enter-col");
        if (rIdx === d.leaveRow && cIdx === d.enterCol) td.classList.add("pivot-cell");
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    // Reduced cost row
    const trSig = document.createElement("tr");
    trSig.className = "sigma-row";
    const thSig = document.createElement("th");
    thSig.textContent = "σⱼ = zⱼ−cⱼ";
    trSig.appendChild(thSig);
    d.sigma.forEach((val, cIdx) => {
      const td = document.createElement("td");
      td.textContent = val;
      if (cIdx === rhsIdx) td.classList.add("rhs-col");
      if (cIdx === d.enterCol) td.classList.add("enter-col");
      if (isFinal && exObj.slackCols.includes(cIdx)) td.classList.add("dual-read");
      trSig.appendChild(td);
    });
    tbody.appendChild(trSig);

    ratioEl.textContent = d.ratioText;
    statusEl.textContent = "";
    const p1 = document.createElement("p");
    const st = document.createElement("strong");
    st.textContent = d.summary;
    p1.appendChild(st);
    const p2 = document.createElement("p");
    p2.textContent = d.detail;
    statusEl.append(p1, p2);
  }

  btnPrev.addEventListener("click", () => {
    if (state.step > 0) {
      state.step -= 1;
      render();
    }
  });
  btnNext.addEventListener("click", () => {
    if (state.step < EXAMPLES[state.ex].steps.length - 1) {
      state.step += 1;
      render();
    }
  });
  btnReset.addEventListener("click", () => {
    state.step = 0;
    render();
  });
  btnEx1.addEventListener("click", () => {
    state.ex = "ex1";
    state.step = 0;
    render();
  });
  btnEx2.addEventListener("click", () => {
    state.ex = "ex2";
    state.step = 0;
    render();
  });

  render();
})();
