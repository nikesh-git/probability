(function (root) {
  'use strict';

  const STORAGE_KEY = 'prob-course-unit1-v1';
  const THEME_STORAGE_KEY = 'prob-course-theme';
  const MODULE_IDS = ['overview', 'mod1', 'mod2', 'mod3', 'mod4', 'mod5'];
  const COURSE_MODULES = ['mod1', 'mod2', 'mod3', 'mod4', 'mod5'];
  const TOTAL_QUIZ_QUESTIONS = 4;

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

  function loadState() {
    const fallback = { visited: [], quizAnswers: {} };
    try {
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        visited: Array.isArray(parsed.visited) ? parsed.visited.filter(m => COURSE_MODULES.includes(m)) : [],
        quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {}
      };
    } catch (_err) {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage errors (e.g., private browsing restrictions)
    }
  }

  function initApp() {
    initTheme();
    const state = loadState();
    const navButtons = Array.from(document.querySelectorAll('.nav-btn'));
    const panels = Array.from(document.querySelectorAll('.module-panel'));
    const progressText = document.getElementById('study-progress-text');
    const progressFill = document.getElementById('study-progress-fill');

    let quizCorrectCount = 0;

    function updateProgressBar() {
      const visitedCount = state.visited.length;
      const totalUnits = COURSE_MODULES.length + TOTAL_QUIZ_QUESTIONS;
      const completedUnits = visitedCount + quizCorrectCount;
      const pct = Math.round((completedUnits / totalUnits) * 100);

      progressText.innerHTML =
        `<span>Modules visited: <strong>${visitedCount}/${COURSE_MODULES.length}</strong></span>` +
        `<span class="progress-sep" aria-hidden="true">&middot;</span>` +
        `<span>Assessment: <strong>${quizCorrectCount}/${TOTAL_QUIZ_QUESTIONS}</strong></span>`;
      progressFill.style.width = pct + '%';
    }

    function switchModule(modId, options) {
      const opts = options || {};
      const target = MODULE_IDS.includes(modId) ? modId : 'overview';

      navButtons.forEach(btn => {
        const isActive = btn.dataset.module === target;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.tabIndex = isActive ? 0 : -1;
      });

      panels.forEach(panel => {
        const isActive = panel.id === 'panel-' + target;
        panel.classList.toggle('active', isActive);
        panel.hidden = !isActive;
      });

      if (COURSE_MODULES.includes(target) && !state.visited.includes(target)) {
        state.visited.push(target);
        saveState(state);
      }

      if (opts.updateHash !== false) {
        const nextHash = '#' + target;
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

    navButtons.forEach((btn, index) => {
      btn.addEventListener('click', () => switchModule(btn.dataset.module));
      btn.addEventListener('keydown', event => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % navButtons.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + navButtons.length) % navButtons.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = navButtons.length - 1;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const targetBtn = navButtons[nextIndex];
          targetBtn.focus();
          switchModule(targetBtn.dataset.module);
        }
      });
    });

    document.querySelectorAll('[data-goto]').forEach(btn => {
      btn.addEventListener('click', () => switchModule(btn.dataset.goto));
    });

    root.addEventListener('hashchange', () => {
      const hashMod = root.location.hash.replace(/^#/, '');
      if (MODULE_IDS.includes(hashMod)) {
        switchModule(hashMod, { updateHash: false });
      }
    });

    root.ProbCourse.initModules();

    root.ProbCourse.initQuiz({
      getQuizAnswers() {
        return Object.assign({}, state.quizAnswers);
      },
      setQuizAnswer(qid, idx) {
        state.quizAnswers[qid] = idx;
        saveState(state);
      },
      clearQuizAnswers() {
        state.quizAnswers = {};
        saveState(state);
      },
      onQuizChange(correct) {
        quizCorrectCount = correct;
        updateProgressBar();
      }
    });

    const initialHash = root.location.hash.replace(/^#/, '');
    const initialMod = MODULE_IDS.includes(initialHash) ? initialHash : 'overview';
    switchModule(initialMod, {
      updateHash: Boolean(initialHash && MODULE_IDS.includes(initialHash)),
      scroll: false
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);
