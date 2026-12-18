(function (root) {
  'use strict';

  const quizQuestions = [
    {
      id: 'q1',
      badge: 'Question 1 &bull; Philosophical Boundaries & One-Time Events',
      prompt: 'You want to estimate the probability that a brand-new hardware architecture launching next month completes its pilot without a critical rollback. Why can\'t Classical or strict Frequentist probability directly assign this number, and which interpretation fits best?',
      options: [
        { text: 'Classical probability fits best because there are two possible outcomes (pilot success or critical rollback), giving a baseline 50% probability.', correct: false },
        { text: 'Bayesian probability fits best: Classical fails due to asymmetric outcomes, and strict Frequentist fails because a first-of-its-kind launch cannot be repeated infinitely in advance.', correct: true },
        { text: 'Strict Frequentist fits best because you can compute an exact p-value from zero launches without making any prior assumptions.', correct: false },
        { text: 'Kolmogorov\'s axioms forbid assigning probabilities to hardware launches.', correct: false }
      ],
      explanation: '<strong>Correct Reasoning:</strong> "Success vs. rollback" are not symmetric equally likely outcomes (ruling out Laplacian), and next month\'s unique launch cannot be repeated infinitely ahead of time (ruling out strict Frequentist). A <strong>Bayesian</strong> combines historical NPI baselines (prior) with pre-launch QA test results (likelihood).'
    },
    {
      id: 'q2',
      badge: 'Question 2 &bull; Exact Bayes\' Theorem Calculation',
      prompt: 'A spam filter knows 20% of all incoming emails are spam (P(S) = 0.20). The phrase "urgent wire" appears in 50% of spam (P(W | S) = 0.50) and 2% of legitimate emails (P(W | ¬S) = 0.02). If an email contains "urgent wire", what is the posterior probability P(S | W) that it is spam?',
      options: [
        { text: '50.0% — Equal to the sensitivity P(W | S) of the spam phrase.', correct: false },
        { text: '70.0% — Sum of the 20% spam prior and 50% keyword match.', correct: false },
        { text: '86.2% — Computed via true spam path (0.10) divided by total marginal phrase rate (0.116).', correct: true },
        { text: '98.0% — One minus the 2% false-positive rate.', correct: false }
      ],
      explanation: '<strong>Step-by-step Math:</strong> True spam path = <code>0.50 &times; 0.20 = 0.100</code>. Legitimate false-positive path = <code>0.02 &times; 0.80 = 0.016</code>. Total marginal evidence <code>P(W) = 0.100 + 0.016 = 0.116</code>. Posterior <code>P(S | W) = 0.100 / 0.116 &approx; 86.21%</code>.'
    },
    {
      id: 'q3',
      badge: 'Question 3 &bull; Prior Washing & Big-Data Convergence',
      prompt: 'Two data scientists analyze a coin using a Bayesian Beta prior. Scientist A starts with a weak flat prior Beta(1, 1) and Scientist B starts with a strong fair-coin prior Beta(50, 50). After 10,000 flips yielding 7,000 Heads, how will their posteriors compare?',
      options: [
        { text: 'Both converge tightly around ~70% (69.996% vs. 69.80%) because 10,000 observations overwhelm both priors.', correct: true },
        { text: 'Scientist B stays near 50% because a Beta(50, 50) prior permanently anchors the posterior mean.', correct: false },
        { text: 'Scientist A reaches 100% while Scientist B reaches 60%.', correct: false },
        { text: 'Neither can update without first running MCMC integration.', correct: false }
      ],
      explanation: '<strong>Step-by-step Math:</strong> With conjugate Beta-Binomial updating, Scientist A gets <code>(1 + 7000) / (2 + 10000) = 69.996%</code>, while Scientist B gets <code>(50 + 7000) / (100 + 10000) = 69.80%</code>. High data volume washes out initial prior differences.'
    },
    {
      id: 'q4',
      badge: 'Question 4 &bull; Frequentist Confidence Interval vs. Bayesian Credible Interval',
      prompt: 'A colleague computes a 95% Frequentist Confidence Interval of [42 ms, 48 ms] for network latency and claims: "There is a 95% probability the true mean latency is between 42 ms and 48 ms." What is technically wrong with their statement?',
      options: [
        { text: 'Nothing is wrong; Frequentist Confidence Intervals and Bayesian Credible Intervals have the exact same philosophical meaning.', correct: false },
        { text: 'Under Frequentist rules, the true mean parameter is a fixed constant—so it is either inside [42, 48] (100%) or outside it (0%). Their phrasing actually describes a Bayesian Credible Interval.', correct: true },
        { text: 'Frequentist Confidence Intervals can only be computed when sample size exceeds N = 10,000.', correct: false },
        { text: 'A 95% Confidence Interval means 95% of individual packets had latencies between 42 ms and 48 ms.', correct: false }
      ],
      explanation: '<strong>Conceptual Distinction:</strong> Frequentists treat parameters as fixed constants and data/intervals as random across repeated trials ("95% of intervals computed this way trap the fixed truth"). Assigning a 95% probability directly to the parameter\'s location requires treating the parameter as a random distribution—a <strong>Bayesian Credible Interval</strong>.'
    }
  ];

  function initQuiz(store) {
    const quizContainer = document.getElementById('quiz-container');
    const scoreBanner = document.getElementById('quiz-score-banner');
    const scoreText = document.getElementById('quiz-score-text');
    const scoreSub = document.getElementById('quiz-score-sub');

    function computeStats() {
      const answers = store.getQuizAnswers();
      let answered = 0;
      let correct = 0;
      quizQuestions.forEach(q => {
        const idx = answers[q.id];
        if (typeof idx === 'number' && q.options[idx]) {
          answered += 1;
          if (q.options[idx].correct) correct += 1;
        }
      });
      return { answered, correct, total: quizQuestions.length };
    }

    function updateBanner() {
      const { answered, correct, total } = computeStats();
      scoreText.textContent = `Score: ${correct} / ${total} correct (${answered} of ${total} answered)`;
      if (answered === 0) {
        scoreSub.textContent = 'Select an option on each question below to check your understanding.';
        scoreBanner.classList.remove('quiz-complete');
      } else if (answered < total) {
        scoreSub.textContent = `${total - answered} question${total - answered === 1 ? '' : 's'} remaining — your progress is saved locally.`;
        scoreBanner.classList.remove('quiz-complete');
      } else if (correct === total) {
        scoreSub.textContent = 'All 4 problems mastered!';
        scoreBanner.classList.add('quiz-complete');
      } else {
        scoreSub.textContent = 'Assessment complete — review the highlighted derivations or reset to retry.';
        scoreBanner.classList.remove('quiz-complete');
      }
      store.onQuizChange(correct, answered, total);
    }

    function applySelection(group, qObj, selectedIdx) {
      const buttons = group.querySelectorAll('.quiz-option');
      const fb = document.getElementById('fb-' + qObj.id);
      const selectedBtn = buttons[selectedIdx];
      if (!selectedBtn) return;

      buttons.forEach(b => {
        b.classList.remove('selected-correct', 'selected-wrong');
      });

      const isCorrect = selectedBtn.dataset.correct === 'true';
      selectedBtn.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
      if (!isCorrect) {
        buttons.forEach(b => {
          if (b.dataset.correct === 'true') b.classList.add('selected-correct');
        });
      }

      fb.innerHTML = (isCorrect
        ? '<strong class="quiz-feedback-ok">Correct!</strong> '
        : '<strong class="quiz-feedback-err">Not quite &mdash; review the highlighted answer above.</strong> ') + qObj.explanation;
      fb.classList.add('visible');
    }

    function buildQuiz() {
      const saved = store.getQuizAnswers();

      quizContainer.innerHTML = quizQuestions.map(q => `
        <div class="card" id="card-${q.id}">
          <div class="quiz-badge">${q.badge}</div>
          <h3 class="quiz-prompt">${q.prompt}</h3>
          <div class="quiz-options" data-qid="${q.id}">
            ${q.options.map((opt, idx) => `
              <button type="button" class="quiz-option" data-idx="${idx}" data-correct="${opt.correct}">
                ${opt.text}
              </button>
            `).join('')}
          </div>
          <div class="quiz-feedback" id="fb-${q.id}"></div>
        </div>
      `).join('');

      quizContainer.querySelectorAll('.quiz-options').forEach(group => {
        const qid = group.dataset.qid;
        const qObj = quizQuestions.find(x => x.id === qid);
        const buttons = group.querySelectorAll('.quiz-option');

        if (typeof saved[qid] === 'number') {
          applySelection(group, qObj, saved[qid]);
        }

        buttons.forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx, 10);
            store.setQuizAnswer(qid, idx);
            applySelection(group, qObj, idx);
            updateBanner();
          });
        });
      });

      updateBanner();
    }

    document.getElementById('btn-reset-quiz').addEventListener('click', () => {
      store.clearQuizAnswers();
      buildQuiz();
    });

    buildQuiz();
  }

  root.ProbCourse = root.ProbCourse || {};
  root.ProbCourse.initQuiz = initQuiz;
})(window);
