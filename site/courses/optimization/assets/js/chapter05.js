(() => {
  "use strict";

  const slider = document.getElementById("lp-value");
  const line = document.getElementById("lp-level");
  const status = document.getElementById("lp-status");
  const optimumButton = document.getElementById("lp-show-optimum");
  const optimum = 14;
  const horizontalOrigin = 48;
  const verticalOrigin = 257;
  const pixelsPerUnit = 50;
  const visibleWidth = 7;

  function updateLevel() {
    const level = Number(slider.value);
    // Draw the level line from x₁ = 0 to the right edge of the plot.
    // The SVG clip path retains only its visible part, where x₂ is nonnegative.
    const leftY = verticalOrigin - pixelsPerUnit * level / 3;
    const rightY = verticalOrigin - pixelsPerUnit * (level - 2 * visibleWidth) / 3;
    line.setAttribute("d", "M" + horizontalOrigin + " " + leftY
      + "L" + (horizontalOrigin + pixelsPerUnit * visibleWidth) + " " + rightY);

    let intersection = "等值线与可行域相交。";
    if (level === 0) intersection = "等值线只在原点 (0, 0) 处接触可行域。";
    if (level === optimum) intersection = "等值线只在最优点 (4, 2) 处接触可行域。";
    if (level > optimum) intersection = "等值线与可行域没有公共点。";
    status.textContent = "z = " + level + "。" + intersection;
  }

  slider.addEventListener("input", updateLevel);
  optimumButton.addEventListener("click", () => {
    slider.value = String(optimum);
    updateLevel();
  });
  updateLevel();
})();
