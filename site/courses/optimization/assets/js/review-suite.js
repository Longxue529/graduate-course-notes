(() => {
  'use strict';

  const STORAGE_KEY = 'eo-review-mastery-v1';

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  // 1. Mastery checklist tracker (persisted in localStorage)
  const checkboxes = Array.from(document.querySelectorAll('input[data-mastery]'));
  const progressText = document.getElementById('mastery-count');
  const progressFill = document.getElementById('mastery-fill');
  const resetBtn = document.getElementById('reset-mastery');

  function syncProgress() {
    if (!checkboxes.length) return;
    const state = loadState();
    let done = 0;
    checkboxes.forEach((cb) => {
      const id = cb.dataset.mastery;
      cb.checked = Boolean(state[id]);
      if (cb.checked) done += 1;
      const label = cb.closest('.check-label');
      if (label) label.classList.toggle('done', cb.checked);
    });
    const pct = Math.round((done / checkboxes.length) * 100);
    if (progressText) {
      progressText.textContent = `已打卡 ${done} / ${checkboxes.length} 项（${pct}%）`;
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', () => {
      const state = loadState();
      state[cb.dataset.mastery] = cb.checked;
      saveState(state);
      syncProgress();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const state = loadState();
      checkboxes.forEach((cb) => {
        delete state[cb.dataset.mastery];
      });
      saveState(state);
      syncProgress();
    });
  }
  syncProgress();

  // 2. Filter chips & keyword search (works for both summary cards and proof cards)
  document.querySelectorAll('[data-filter-group]').forEach((bar) => {
    const group = bar.dataset.filterGroup;
    const items = Array.from(document.querySelectorAll(`[data-filter-item="${group}"]`));
    const chips = Array.from(bar.querySelectorAll('.chip[data-tag]'));
    const search = bar.querySelector('input[type="search"]');
    const counter = document.getElementById(`filter-count-${group}`);
    let activeTag = 'all';

    function applyFilter() {
      const kw = (search ? search.value : '').trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const tags = (item.dataset.tags || '').split(/\s+/);
        const matchTag = activeTag === 'all' || tags.includes(activeTag);
        const matchText = !kw || item.textContent.toLowerCase().includes(kw);
        const show = matchTag && matchText;
        item.classList.toggle('hidden-item', !show);
        if (show) visible += 1;
      });
      if (counter) {
        counter.textContent = `当前显示 ${visible} / ${items.length} 项`;
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        activeTag = chip.dataset.tag || 'all';
        chips.forEach((c) => c.classList.toggle('active', c === chip));
        applyFilter();
      });
    });

    if (search) {
      search.addEventListener('input', applyFilter);
    }
    applyFilter();
  });

  // 3. Algorithm switcher tabs (plus "展开全部算法" toggle for printing/scanning)
  const algoTabs = Array.from(document.querySelectorAll('.algo-tab[data-algo]'));
  const algoPanes = Array.from(document.querySelectorAll('.algo-pane[data-algo]'));
  const showAllAlgoBtn = document.getElementById('toggle-all-algos');
  let showingAllAlgos = false;

  function selectAlgo(key) {
    showingAllAlgos = false;
    if (showAllAlgoBtn) showAllAlgoBtn.textContent = '展开全部 7 个算法';
    algoTabs.forEach((t) => t.classList.toggle('active', t.dataset.algo === key));
    algoPanes.forEach((p) => {
      p.classList.remove('show-all');
      p.classList.toggle('active', p.dataset.algo === key);
    });
  }

  algoTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectAlgo(tab.dataset.algo));
  });

  if (showAllAlgoBtn && algoPanes.length) {
    showAllAlgoBtn.addEventListener('click', () => {
      showingAllAlgos = !showingAllAlgos;
      algoPanes.forEach((p) => p.classList.toggle('show-all', showingAllAlgos));
      showAllAlgoBtn.textContent = showingAllAlgos ? '切回单算法标签模式' : '展开全部 7 个算法';
    });
  }

  // 4. Proof column: Expand / Collapse all detailed proofs ("骨架自测模式" vs "完整板书模式")
  const expandAllBtn = document.getElementById('expand-all-proofs');
  const collapseAllBtn = document.getElementById('collapse-all-proofs');

  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => {
      document.querySelectorAll('.proof-card details').forEach((d) => {
        d.open = true;
      });
    });
  }

  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', () => {
      document.querySelectorAll('.proof-card details').forEach((d) => {
        d.open = false;
      });
    });
  }
})();
