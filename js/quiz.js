(function (root) {
  'use strict';

  const unit1Questions = [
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

  const unit2Questions = [
    {
      id: 'u2q1',
      badge: 'Tier 1 &bull; Hierarchical Conditional Probability',
      prompt: 'A hierarchical triage classifier outputs P(Hardware Fault) = 0.40 and conditional failure-mode probability P(Optic Transceiver | Hardware Fault) = 0.65. What is the joint probability P(Hardware Fault, Optic Transceiver), and why does hierarchical decomposition beat independent flat binary heads?',
      options: [
        { text: '0.26 — Computed via P(class) × P(mode | class); it guarantees P(mode) ≤ P(class) and prevents contradictory class/mode predictions.', correct: true },
        { text: '1.05 — Sum of the class and conditional probabilities.', correct: false },
        { text: '0.65 — Conditional mode probability does not depend on the parent class probability.', correct: false },
        { text: '0.25 — Independent flat heads always preserve Kolmogorov coherence automatically.', correct: false }
      ],
      explanation: '<strong>Chain Rule of Probability:</strong> <code>P(class, mode) = P(class) &times; P(mode | class) = 0.40 &times; 0.65 = 0.26</code>. Because <code>P(mode | class) &le; 1</code>, a hierarchical head enforces <code>P(mode) &le; P(class)</code> by construction, eliminating contradictions that arise when independent flat models score each label separately.'
    },
    {
      id: 'u2q2',
      badge: 'Tier 1 &bull; Temperature Scaling vs. ROC-AUC',
      prompt: 'After fitting Temperature Scaling (dividing out-of-fold logits by T = 2.0 > 1.0) on an overconfident GBDT classifier, how do ROC-AUC and Expected Calibration Error (ECE) behave?',
      options: [
        { text: 'ROC-AUC drops sharply while ECE stays fixed.', correct: false },
        { text: 'ROC-AUC stays unchanged (strictly monotone transformation preserves rank order), while ECE and NLL improve as overconfident probabilities soften.', correct: true },
        { text: 'Both ROC-AUC and ECE stay unchanged because logits are invariant to division.', correct: false },
        { text: 'Temperature Scaling with T > 1 makes predictions sharper and more extreme toward 0 and 1.', correct: false }
      ],
      explanation: '<strong>Rank vs. Calibration:</strong> Dividing logits by a positive constant <code>T &gt; 0</code> is strictly monotonic, so every pair keeps the exact same rank order and <strong>ROC-AUC is invariant</strong>. Meanwhile, <code>T &gt; 1</code> softens overconfident logits toward 0.5, reducing ECE and log-loss (NLL) on out-of-fold validation data.'
    },
    {
      id: 'u2q3',
      badge: 'Tier 2 &bull; Design Effect (DEFF) & Kish Effective Sample Size',
      prompt: 'A switch fleet dataset has N = 10,000 incident rows grouped into outage clusters of average size m = 25 with intraclass correlation ICC = 0.40. Approximately what are the Design Effect (DEFF) and Kish effective sample size n_eff?',
      options: [
        { text: 'DEFF = 1.40 and n_eff ≈ 7,143 rows.', correct: false },
        { text: 'DEFF = 10.60 and n_eff ≈ 943 independent-equivalent observations (naive SEs underestimate uncertainty by √10.60 ≈ 3.26×).', correct: true },
        { text: 'DEFF = 25.0 and n_eff = 400 regardless of ICC.', correct: false },
        { text: 'DEFF = 0.40 and n_eff = 25,000 rows.', correct: false }
      ],
      explanation: '<strong>Clustered Fleet Math:</strong> <code>DEFF = 1 + (m - 1) &times; ICC = 1 + 24 &times; 0.40 = 10.60</code>. Effective sample size is <code>n_eff = 10,000 / 10.60 &approx; 943</code>, meaning naive IID standard errors shrink artificially by <code>&radic;10.60 &approx; 3.26&times;</code>.'
    },
    {
      id: 'u2q4',
      badge: 'Tier 2 &bull; Zero-Failure Binomial Upper Bound',
      prompt: 'You auto-exonerate n_eff = 100 effective fleet incidents and observe k = 0 hardware replacements. Why is a percentile bootstrap upper confidence bound of 0.0% dangerous, and what does the one-sided 95% Wilson upper bound (or Rule of Three) warn?',
      options: [
        { text: 'Bootstrap resamples only observed zeros, producing a fake 0.0% upper bound; Wilson UCB95 (~2.63%) and Rule of Three (3/100 = 3.0%) show a 2.0% safety cap is NOT yet proven.', correct: true },
        { text: 'Observing k = 0 guarantees true failure rate is strictly below 0.1%.', correct: false },
        { text: 'Percentile bootstrap overestimates rare failure rates when k = 0.', correct: false },
        { text: 'Wilson score intervals collapse to 0 whenever k = 0.', correct: false }
      ],
      explanation: '<strong>Zero-Numerator Trap:</strong> When <code>k = 0</code>, every bootstrap resample contains only zeros so percentile bootstrap outputs <code>UCB95 = 0.0%</code>. Using <strong>Wilson UCB95</strong> with effective sample size (<code>~2.63%</code> at <code>n_eff = 100</code>, <code>z = 1.645</code>) or the <strong>Rule of Three</strong> (<code>3 / 100 = 3.0%</code>) prevents premature safety sign-off.'
    },
    {
      id: 'u2q5',
      badge: 'Tier 2 &bull; Stratified Survey Sampling & Hájek Estimation',
      prompt: 'A daily reliability audit inspects all 14 high-risk adversarial alerts (40% precision) plus a random sample of 6 alerts out of 600 routine alerts (80% precision). Why does the unweighted audit average (52%) misrepresent the fleet, and what does the Hájek population estimator give?',
      options: [
        { text: 'The unweighted average over-represents the 14 adversarial alerts; inverse-probability weighting gives a population precision near 79.1%.', correct: true },
        { text: 'Hájek estimation drops the random sample and reports 40.0%.', correct: false },
        { text: 'Adversarial audits are always biased upward, so true population precision is lower than 40%.', correct: false },
        { text: 'Stratified sampling requires equal sample sizes from every stratum to remain unbiased.', correct: false }
      ],
      explanation: '<strong>Inverse-Probability Weighting:</strong> The adversarial stratum has inclusion weight <code>14/14 = 1</code>, while each routine sample represents <code>600/6 = 100</code> alerts. Hájek weights by stratum size: <code>(14 &times; 0.40 + 600 &times; 0.80) / 614 = 485.6 / 614 &approx; 79.09%</code>.'
    },
    {
      id: 'u2q6',
      badge: 'Tier 3 &bull; Missingness (MNAR) & Distribution Drift (JSD vs. KL)',
      prompt: 'During a telemetry collector outage, alert counts drop to zero on affected racks; separately, a new firmware rollout creates an unseen failure category (Q(c) = 0 in baseline or vice versa). Which statements hold?',
      options: [
        { text: 'Zero counts during a collector outage are MCAR and prove the racks are healthy.', correct: false },
        { text: 'Collector blackout missingness is MNAR ("absence of evidence is not evidence of absence"), and symmetric JSD stays bounded in [0, 1] bits whereas KL divergence can blow up to ∞ under zero support.', correct: true },
        { text: 'KL divergence is always symmetric and bounded in [0, 1] bits.', correct: false },
        { text: 'Prior shift means P(Y|X) changes while P(Y) stays constant.', correct: false }
      ],
      explanation: '<strong>MNAR & Bounded Drift:</strong> Telemetry blackouts depend on pipeline health rather than hardware health (MNAR), so treating missing feeds as healthy biases predictions. Meanwhile, <code>JSD(P || Q)</code> averages divergences to the mixture <code>M = 0.5(P + Q)</code>, keeping it finite, symmetric, and bounded in <code>[0, 1]</code> bits.'
    },
    {
      id: 'u2q7',
      badge: 'Tier 3 &bull; Right-Censoring & Maturity Embargoes',
      prompt: 'You train a 14-day hardware replacement predictor using yesterday\'s incidents (age = 1–2 days) where no replacement has occurred yet, coding swap = 0 as confirmed negatives. What bias does this introduce?',
      options: [
        { text: 'Right-censoring bias: recent incidents have not completed their 14-day observation window, so future replacements are falsely labeled negative, underestimating true risk.', correct: true },
        { text: 'Left-truncation bias that inflates predicted replacement rates toward 100%.', correct: false },
        { text: 'Zero bias as long as the classifier uses L2 leaf regularization.', correct: false },
        { text: 'Markov chains solve right-censoring automatically without an embargo window.', correct: false }
      ],
      explanation: '<strong>Survival & Maturity Embargoes:</strong> An incident that is only 2 days old with <code>swap = 0</code> is <em>unobserved / right-censored</em> for days 3–14, not a confirmed negative. Enforcing a 14-day maturity embargo before assigning negative labels removes artificial risk suppression.'
    },
    {
      id: 'u2q8',
      badge: 'Tier 4 &bull; Causal Leakage & Selective Abstention',
      prompt: 'Which combination properly prevents target leakage and out-of-distribution (OOD) overreach when deploying an automated fleet triage model?',
      options: [
        { text: 'Include post-onset technician swap tickets as features because they correlate strongly with hardware faults.', correct: false },
        { text: 'Join mutable "past 30 days" host counters at export time rather than point-in-time at incident onset.', correct: false },
        { text: 'Restrict features strictly to pre-onset/onset point-in-time telemetry, enforce 1:1 train/serve parity, and route empty-timeline or emerging-SKU OOD cases to human abstention.', correct: true },
        { text: 'Allow the model to peek at the untouched lockbox test set repeatedly while tuning hyperparameters.', correct: false }
      ],
      explanation: '<strong>Causal Integrity & Selective Prediction:</strong> Post-onset remediation flags and mutable live joins inject future outcomes backward into training (leakage & train/serve skew). Point-in-time joins, strict lockbox discipline, and selective abstention on OOD/empty-timeline incidents keep production routing reliable.'
    }
  ];

  function initQuiz(config) {
    const {
      containerId,
      bannerId,
      scoreTextId,
      scoreSubId,
      resetBtnId,
      questions,
      store
    } = config;

    const quizContainer = document.getElementById(containerId);
    const scoreBanner = document.getElementById(bannerId);
    const scoreText = document.getElementById(scoreTextId);
    const scoreSub = document.getElementById(scoreSubId);
    const resetBtn = document.getElementById(resetBtnId);

    if (!quizContainer || !scoreBanner || !scoreText || !scoreSub || !resetBtn) return;

    function computeStats() {
      const answers = store.getQuizAnswers();
      let answered = 0;
      let correct = 0;
      questions.forEach(q => {
        const idx = answers[q.id];
        if (typeof idx === 'number' && q.options[idx]) {
          answered += 1;
          if (q.options[idx].correct) correct += 1;
        }
      });
      return { answered, correct, total: questions.length };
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
        scoreSub.textContent = `All ${total} problems mastered!`;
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
      if (!selectedBtn || !fb) return;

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

      quizContainer.innerHTML = questions.map(q => `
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
        const qObj = questions.find(x => x.id === qid);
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

    resetBtn.addEventListener('click', () => {
      store.clearQuizAnswers();
      buildQuiz();
    });

    buildQuiz();
  }

  root.ProbCourse = root.ProbCourse || {};
  root.ProbCourse.unit1Questions = unit1Questions;
  root.ProbCourse.unit2Questions = unit2Questions;
  root.ProbCourse.initQuiz = initQuiz;
})(window);
