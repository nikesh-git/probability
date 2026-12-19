(function (root) {
  'use strict';

  const THEME_STORAGE_KEY = 'prob-course-theme';

  const UNIT_CONFIG = {
    unit1: {
      storageKey: 'prob-course-unit1-v1',
      navId: 'nav-unit1',
      defaultPanel: 'overview',
      panels: ['overview', 'mod1', 'mod2', 'mod3', 'mod4', 'mod5'],
      trackedPanels: ['mod1', 'mod2', 'mod3', 'mod4', 'mod5'],
      visitLabel: 'Modules visited',
      totalQuestions: 4
    },
    unit2: {
      storageKey: 'prob-course-unit2-v1',
      navId: 'nav-unit2',
      defaultPanel: 'u2-overview',
      panels: ['u2-overview', 'u2-tier1', 'u2-tier2', 'u2-tier3', 'u2-tier4', 'u2-assess'],
      trackedPanels: ['u2-tier1', 'u2-tier2', 'u2-tier3', 'u2-tier4', 'u2-assess'],
      visitLabel: 'Sections visited',
      totalQuestions: 8
    }
  };

  const MOON_ICON =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';
  const SUN_ICON =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';

  function getStoredTheme() {
    try {
      const saved = root.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch (_err) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      root.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const iconEl = document.getElementById('theme-toggle-icon');
    const labelEl = document.getElementById('theme-toggle-label');
    if (!toggleBtn || !iconEl || !labelEl) return;

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      toggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      iconEl.innerHTML = isDark ? SUN_ICON : MOON_ICON;
      labelEl.textContent = isDark ? 'Light' : 'Dark';
    }

    const attrTheme = document.documentElement.getAttribute('data-theme');
    const prefersDark = root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = attrTheme === 'dark' || attrTheme === 'light'
      ? attrTheme
      : (getStoredTheme() || (prefersDark ? 'dark' : 'light'));

    applyTheme(initialTheme);

    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      applyTheme(next);
    });

    if (root.matchMedia) {
      const media = root.matchMedia('(prefers-color-scheme: dark)');
      const onMediaChange = event => {
        if (!getStoredTheme()) {
          applyTheme(event.matches ? 'dark' : 'light');
        }
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onMediaChange);
      }
    }
  }

  function loadUnitState(cfg) {
    const fallback = { visited: [], quizAnswers: {} };
    try {
      const raw = root.localStorage.getItem(cfg.storageKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        visited: Array.isArray(parsed.visited)
          ? parsed.visited.filter(m => cfg.trackedPanels.includes(m))
          : [],
        quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object'
          ? parsed.quizAnswers
          : {}
      };
    } catch (_err) {
      return fallback;
    }
  }

  function saveUnitState(cfg, state) {
    try {
      root.localStorage.setItem(cfg.storageKey, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function findUnitForPanel(panelId) {
    if (UNIT_CONFIG.unit2.panels.includes(panelId)) return 'unit2';
    if (UNIT_CONFIG.unit1.panels.includes(panelId)) return 'unit1';
    return null;
  }

  function initApp() {
    initTheme();

    const unitStates = {
      unit1: loadUnitState(UNIT_CONFIG.unit1),
      unit2: loadUnitState(UNIT_CONFIG.unit2)
    };
    const quizScores = {
      unit1: 0,
      unit2: 0
    };
    const lastPanels = {
      unit1: UNIT_CONFIG.unit1.defaultPanel,
      unit2: UNIT_CONFIG.unit2.defaultPanel
    };

    let activeUnit = 'unit1';

    const unitButtons = Array.from(document.querySelectorAll('.unit-btn'));
    const allNavContainers = {
      unit1: document.getElementById(UNIT_CONFIG.unit1.navId),
      unit2: document.getElementById(UNIT_CONFIG.unit2.navId)
    };
    const navButtons = Array.from(document.querySelectorAll('.nav-btn'));
    const allPanels = Array.from(document.querySelectorAll('.module-panel'));
    const progressText = document.getElementById('study-progress-text');
    const progressFill = document.getElementById('study-progress-fill');

    function updateProgressBar() {
      const cfg = UNIT_CONFIG[activeUnit];
      const st = unitStates[activeUnit];
      const correctCount = quizScores[activeUnit];
      const visitedCount = st.visited.length;
      const totalUnits = cfg.trackedPanels.length + cfg.totalQuestions;
      const completedUnits = visitedCount + correctCount;
      const pct = Math.round((completedUnits / totalUnits) * 100);

      progressText.innerHTML =
        `<span>${cfg.visitLabel}: <strong>${visitedCount}/${cfg.trackedPanels.length}</strong></span>` +
        `<span class="progress-sep" aria-hidden="true">&middot;</span>` +
        `<span>Assessment: <strong>${correctCount}/${cfg.totalQuestions}</strong></span>`;
      progressFill.style.width = pct + '%';
    }

    function activateUnitUi(unitId) {
      activeUnit = unitId;
      unitButtons.forEach(btn => {
        const isCurrent = btn.dataset.unit === unitId;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });

      Object.keys(allNavContainers).forEach(uKey => {
        const navEl = allNavContainers[uKey];
        if (navEl) navEl.hidden = uKey !== unitId;
      });
    }

    function switchPanel(panelId, options) {
      const opts = options || {};
      const inferredUnit = findUnitForPanel(panelId);
      const targetUnit = inferredUnit || activeUnit;
      const cfg = UNIT_CONFIG[targetUnit];
      const targetPanel = cfg.panels.includes(panelId) ? panelId : cfg.defaultPanel;

      if (targetUnit !== activeUnit) {
        activateUnitUi(targetUnit);
      }
      lastPanels[targetUnit] = targetPanel;

      const unitNavBtns = Array.from(allNavContainers[targetUnit].querySelectorAll('.nav-btn'));
      unitNavBtns.forEach(btn => {
        const isActive = btn.dataset.module === targetPanel;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.tabIndex = isActive ? 0 : -1;
      });

      allPanels.forEach(panel => {
        const isActive = panel.id === 'panel-' + targetPanel;
        panel.classList.toggle('active', isActive);
        panel.hidden = !isActive;
      });

      const st = unitStates[targetUnit];
      if (cfg.trackedPanels.includes(targetPanel) && !st.visited.includes(targetPanel)) {
        st.visited.push(targetPanel);
        saveUnitState(cfg, st);
      }

      if (opts.updateHash !== false) {
        const nextHash = '#' + targetPanel;
        if (root.location.hash !== nextHash) {
          try {
            root.history.replaceState(null, '', nextHash);
          } catch (_err) {
            root.location.hash = nextHash;
          }
        }
      }

      updateProgressBar();

      if (opts.scroll !== false) {
        root.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function switchUnit(unitId) {
      if (!UNIT_CONFIG[unitId]) return;
      activateUnitUi(unitId);
      switchPanel(lastPanels[unitId]);
    }

    unitButtons.forEach(btn => {
      btn.addEventListener('click', () => switchUnit(btn.dataset.unit));
    });

    navButtons.forEach(btn => {
      btn.addEventListener('click', () => switchPanel(btn.dataset.module));
      btn.addEventListener('keydown', event => {
        const parentNav = btn.closest('.nav-tabs');
        const groupBtns = parentNav ? Array.from(parentNav.querySelectorAll('.nav-btn')) : [];
        const index = groupBtns.indexOf(btn);
        if (index === -1) return;

        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % groupBtns.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + groupBtns.length) % groupBtns.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = groupBtns.length - 1;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const targetBtn = groupBtns[nextIndex];
          targetBtn.focus();
          switchPanel(targetBtn.dataset.module);
        }
      });
    });

    document.querySelectorAll('[data-goto]').forEach(btn => {
      btn.addEventListener('click', () => switchPanel(btn.dataset.goto));
    });

    root.addEventListener('hashchange', () => {
      const hashMod = root.location.hash.replace(/^#/, '');
      if (findUnitForPanel(hashMod)) {
        switchPanel(hashMod, { updateHash: false });
      }
    });

    root.ProbCourse.initModules();
    if (typeof root.ProbCourse.initUnit2 === 'function') {
      root.ProbCourse.initUnit2();
    }

    function createStoreFor(unitKey) {
      const cfg = UNIT_CONFIG[unitKey];
      const st = unitStates[unitKey];
      return {
        getQuizAnswers() {
          return Object.assign({}, st.quizAnswers);
        },
        setQuizAnswer(qid, idx) {
          st.quizAnswers[qid] = idx;
          saveUnitState(cfg, st);
        },
        clearQuizAnswers() {
          st.quizAnswers = {};
          saveUnitState(cfg, st);
        },
        onQuizChange(correct) {
          quizScores[unitKey] = correct;
          if (activeUnit === unitKey) {
            updateProgressBar();
          }
        }
      };
    }

    root.ProbCourse.initQuiz({
      containerId: 'quiz-container',
      bannerId: 'quiz-score-banner',
      scoreTextId: 'quiz-score-text',
      scoreSubId: 'quiz-score-sub',
      resetBtnId: 'btn-reset-quiz',
      questions: root.ProbCourse.unit1Questions,
      store: createStoreFor('unit1')
    });

    root.ProbCourse.initQuiz({
      containerId: 'u2-quiz-container',
      bannerId: 'u2-quiz-score-banner',
      scoreTextId: 'u2-quiz-score-text',
      scoreSubId: 'u2-quiz-score-sub',
      resetBtnId: 'btn-u2-reset-quiz',
      questions: root.ProbCourse.unit2Questions,
      store: createStoreFor('unit2')
    });

    const initialHash = root.location.hash.replace(/^#/, '');
    const initialUnit = findUnitForPanel(initialHash) || 'unit1';
    activateUnitUi(initialUnit);
    switchPanel(initialHash || UNIT_CONFIG[initialUnit].defaultPanel, {
      updateHash: Boolean(initialHash && findUnitForPanel(initialHash)),
      scroll: false
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);
