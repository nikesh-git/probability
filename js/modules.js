(function (root) {
  'use strict';

  function formatProb(val) {
    const rounded2 = Math.round(val * 100) / 100;
    if (Math.abs(val - rounded2) < 1e-6) {
      return rounded2.toFixed(2);
    }
    return parseFloat(val.toFixed(4)).toString();
  }

  function initModules() {
    const { betaPdf, betaCredibleInterval95, twoSidedBinomPValue, unnormTarget } = root.ProbCourse.math;

    /* ==================== MODULE 1: AXIOM EXPLORER ==================== */
    const axPa = document.getElementById('ax-pa');
    const axPb = document.getElementById('ax-pb');
    const axPab = document.getElementById('ax-pab');
    const axSvg = document.getElementById('axiom-svg');

    function renderAxioms() {
      const pA = parseFloat(axPa.value);
      const pB = parseFloat(axPb.value);
      const maxOverlap = Math.min(pA, pB);
      const minOverlap = Math.max(0, +(pA + pB - 1).toFixed(4));
      axPab.min = minOverlap.toFixed(4);
      axPab.max = maxOverlap.toFixed(4);

      let pAB = parseFloat(axPab.value);
      if (pAB > maxOverlap) pAB = maxOverlap;
      if (pAB < minOverlap) pAB = minOverlap;
      axPab.value = pAB.toFixed(4);

      const onlyA = Math.max(0, pA - pAB);
      const onlyB = Math.max(0, pB - pAB);
      const pUnion = onlyA + pAB + onlyB;
      const pNeither = Math.max(0, 1 - pUnion);
      const pAgivenB = pB > 0 ? pAB / pB : 0;
      const isDisjoint = pAB < 1e-6;
      const isIndependent = Math.abs(pAB - pA * pB) < 1e-6;

      document.getElementById('ax-pa-val').textContent = formatProb(pA);
      document.getElementById('ax-pb-val').textContent = formatProb(pB);
      document.getElementById('ax-pab-val').textContent = formatProb(pAB);

      let relationBadge = 'Overlapping';
      if (isDisjoint) {
        relationBadge = '<strong>Disjoint (Axiom 3 direct sum)</strong>';
      } else if (isIndependent) {
        relationBadge = '<strong>Independent (P(A&cap;B) = P(A)&middot;P(B))</strong>';
      }

      document.getElementById('ax-union-readout').innerHTML =
        'P(A &cup; B) = ' + formatProb(pUnion) + ' (' + (pUnion * 100).toFixed(1).replace(/\.0$/, '') + '%)';
      document.getElementById('ax-union-formula').innerHTML =
        formatProb(pA) + ' + ' + formatProb(pB) + ' &minus; ' + formatProb(pAB) + ' &bull; ' + relationBadge;

      document.getElementById('ax-cond-readout').innerHTML =
        'P(A | B) = ' + (pAgivenB * 100).toFixed(1) + '%' + (isIndependent ? ' (= P(A))' : '');
      document.getElementById('ax-cond-formula').innerHTML =
        'P(A &cap; B) / P(B) = ' + formatProb(pAB) + ' / ' + formatProb(pB);

      const W = 520;
      const x0 = 20;
      const wOnlyA = onlyA * W;
      const wAB = pAB * W;
      const wOnlyB = onlyB * W;
      const wNeither = pNeither * W;

      const wCondAB = pAgivenB * W;
      const wCondOnlyB = Math.max(0, 1 - pAgivenB) * W;

      axSvg.innerHTML = `
        <text x="${x0}" y="24" font-size="12" font-weight="700" fill="var(--chart-text)">Full Sample Space &Omega; (Total = 1.00)</text>
        <g transform="translate(${x0}, 34)">
          <rect x="0" y="0" width="${wOnlyA}" height="42" fill="var(--chart-only-a)" rx="3"/>
          <rect x="${wOnlyA}" y="0" width="${wAB}" height="42" fill="var(--chart-overlap)"/>
          <rect x="${wOnlyA + wAB}" y="0" width="${wOnlyB}" height="42" fill="var(--chart-only-b)"/>
          <rect x="${wOnlyA + wAB + wOnlyB}" y="0" width="${wNeither}" height="42" fill="var(--chart-neither)" rx="3"/>
          <rect x="0" y="0" width="${W}" height="42" fill="none" stroke="var(--chart-axis)" stroke-width="1" rx="4"/>
        </g>

        <text x="${x0}" y="114" font-size="12" font-weight="700" fill="var(--chart-text)">Conditioned on B Occurring: Restricted Space B Rescaled to 100%</text>
        <g transform="translate(${x0}, 124)">
          <rect x="0" y="0" width="${wCondAB}" height="42" fill="var(--chart-overlap)" rx="3"/>
          <rect x="${wCondAB}" y="0" width="${wCondOnlyB}" height="42" fill="var(--chart-only-b)" rx="3"/>
          <rect x="0" y="0" width="${W}" height="42" fill="none" stroke="var(--chart-axis)" stroke-width="1" rx="4"/>
          <text x="${Math.max(8, wCondAB / 2 - 22)}" y="26" font-size="12" font-weight="700" fill="#ffffff">
            ${pAgivenB >= 0.12 ? (pAgivenB * 100).toFixed(1) + '%' : ''}
          </text>
        </g>
        <text x="${x0}" y="186" font-size="11.5" fill="var(--chart-muted)">
          Conditioning zooms exclusively into Event B (green + amber) and measures green's share.
        </text>
      `;
    }

    [axPa, axPb, axPab].forEach(el => el.addEventListener('input', renderAxioms));

    document.getElementById('ax-make-disjoint').addEventListener('click', () => {
      if (parseFloat(axPa.value) + parseFloat(axPb.value) > 1) {
        axPa.value = '0.40';
        axPb.value = '0.35';
      }
      const pA = parseFloat(axPa.value);
      const pB = parseFloat(axPb.value);
      axPab.min = '0';
      axPab.max = Math.min(pA, pB).toFixed(4);
      axPab.value = '0';
      renderAxioms();
    });

    document.getElementById('ax-make-indep').addEventListener('click', () => {
      const pA = parseFloat(axPa.value);
      const pB = parseFloat(axPb.value);
      const minOverlap = Math.max(0, pA + pB - 1);
      const maxOverlap = Math.min(pA, pB);
      axPab.min = minOverlap.toFixed(4);
      axPab.max = maxOverlap.toFixed(4);
      axPab.value = (pA * pB).toFixed(4);
      renderAxioms();
    });

    renderAxioms();

    /* ==================== MODULE 2: SCENARIO LENS SWITCHER ==================== */
    const scenarios = {
      weather: {
        question: 'Scenario: "Looking at dark clouds out the window, what is the probability it will rain on your commute tomorrow?"',
        lenses: [
          { school: 'Classical (Laplacian)', fit: 'Fails', tier: 'poor', text: '"Rain vs. No Rain" are two outcomes, not two equally likely symmetric outcomes. Assigning 50/50 falls into the symmetry trap.' },
          { school: 'Frequentist', fit: 'Struggles directly', tier: 'partial', text: 'Tomorrow is a unique, one-time date that cannot be repeated infinitely. Must rely indirectly on historical days with similar barometer/cloud patterns.' },
          { school: 'Propensity', fit: 'Partial', tier: 'partial', text: 'Atmospheric physics creates a real physical tendency toward precipitation, though chaotic variables limit exact single-run isolation.' },
          { school: 'Bayesian (Best Fit)', fit: 'Natural Fit', tier: 'good', text: 'Combines the seasonal rain baseline for this time of year (prior) with dark clouds and radar clues (evidence) to output an actionable 60% risk.' }
        ]
      },
      atom: {
        question: 'Scenario: "A single isolated Carbon-14 atom sits in a detector. Will it decay within the next hour?"',
        lenses: [
          { school: 'Classical (Laplacian)', fit: 'Fails', tier: 'poor', text: 'Decay vs. survival over 1 hour has no geometric symmetry.' },
          { school: 'Frequentist', fit: 'Indirect', tier: 'partial', text: 'Measures decay rate across billions of identical atoms, but struggles philosophically to attach probability to one specific atom that decays only once.' },
          { school: 'Propensity (Best Fit)', fit: 'Ideal Fit', tier: 'good', text: 'Quantum mechanics endows that single atom with an objective, inherent physical disposition (propensity) to decay, independent of human observers.' },
          { school: 'Bayesian', fit: 'Compatible', tier: 'good', text: 'Adopts the known quantum decay constant directly as an objective prior degree of belief.' }
        ]
      },
      medical: {
        question: 'Scenario: "A patient tests positive on a screening test for a rare condition. What is their actual risk?"',
        lenses: [
          { school: 'Classical (Laplacian)', fit: 'Fails', tier: 'poor', text: 'Sick vs. healthy are far from equally likely in the general population.' },
          { school: 'Frequentist', fit: 'Reports Test Error Rates', tier: 'partial', text: 'Provides sensitivity P(+|Disease) and false-positive rate P(+|Healthy) from clinical trials, but refuses to assign a probability to this single patient\'s fixed state.' },
          { school: 'Propensity', fit: 'Not Applicable', tier: 'poor', text: 'The patient already either has or does not have the condition; uncertainty is epistemic (our lack of knowledge).' },
          { school: 'Bayesian (Best Fit)', fit: 'Essential', tier: 'good', text: 'Combines population disease prevalence (prior) with the test\'s sensitivity and false-alarm rate to give the patient their true posterior risk.' }
        ]
      },
      spam: {
        question: 'Scenario: "Adaptive inbox spam filter learning from messages you mark as junk or rescue."',
        lenses: [
          { school: 'Classical (Laplacian)', fit: 'Fails', tier: 'poor', text: 'Email vocabularies and sender behaviors have no symmetric equiprobable structure.' },
          { school: 'Frequentist', fit: 'Static Batching', tier: 'partial', text: 'Can count word frequencies on a large frozen corpus, but struggles on brand-new phrases with zero prior occurrences.' },
          { school: 'Propensity', fit: 'Not Applicable', tier: 'poor', text: 'Adversarial human senders change tactics dynamically; there is no fixed physical law.' },
          { school: 'Bayesian (Best Fit)', fit: 'Industry Standard', tier: 'good', text: 'Starts with general spam rules (prior) and updates probabilities sequentially for your specific inbox every time you label a message.' }
        ]
      },
      network: {
        question: 'Scenario: "Debugging a sudden network or hardware outage as logs and diagnostic checks trickle in."',
        lenses: [
          { school: 'Classical (Laplacian)', fit: 'Fails', tier: 'poor', text: 'Assuming 5 candidate root causes each have a 20% chance wastes time on rare exotic bugs.' },
          { school: 'Frequentist', fit: 'Slow in Live Incidents', tier: 'partial', text: 'You cannot pause production to run 10,000 controlled repetitions of the outage before deciding what to check.' },
          { school: 'Propensity', fit: 'Hardware Wear Only', tier: 'partial', text: 'Applies to physical component failure rates (MTBF), but not to which misconfiguration caused today\'s incident.' },
          { school: 'Bayesian (Best Fit)', fit: 'Mirrors Engineering Intuition', tier: 'good', text: 'Starts with the most common culprits from past incidents (priors) and narrows down the root cause step-by-step as logs rule out hypotheses.' }
        ]
      }
    };

    const scenButtons = document.querySelectorAll('#scenario-buttons button');
    function renderScenario(key) {
      scenButtons.forEach(b => b.classList.toggle('active', b.dataset.scen === key));
      const item = scenarios[key];
      document.getElementById('scen-question').textContent = item.question;
      document.getElementById('scen-lenses').innerHTML = item.lenses.map(l => `
        <div class="lens-card">
          <div class="lens-card-header">
            <strong class="lens-card-title">${l.school}</strong>
            <span class="fit-badge fit-badge--${l.tier}">${l.fit}</span>
          </div>
          <p class="lens-card-text">${l.text}</p>
        </div>
      `).join('');
    }
    scenButtons.forEach(b => b.addEventListener('click', () => renderScenario(b.dataset.scen)));
    renderScenario('weather');

    /* ==================== MODULE 3.1: COIN FLIP SIMULATOR ==================== */
    const MAX_STRIP_FLIP_BADGES = 18;
    let coinHeads = 3;
    let coinTotal = 3;
    let recentFlips = ['H', 'H', 'H'];

    const coinPriorSelect = document.getElementById('coin-prior-select');
    const coinTruePSlider = document.getElementById('coin-true-p');
    const coinSvg = document.getElementById('coin-beta-svg');

    function pushFlips(items) {
      recentFlips = recentFlips.concat(items).slice(-MAX_STRIP_FLIP_BADGES);
    }

    function simulateFlips(count) {
      const p = parseFloat(coinTruePSlider.value);
      const added = [];
      for (let i = 0; i < count; i++) {
        const isH = Math.random() < p;
        if (isH) coinHeads += 1;
        coinTotal += 1;
        added.push(isH ? 'H' : 'T');
      }
      pushFlips(added);
      renderCoinLab();
    }

    function renderCoinLab() {
      const [a0, b0] = coinPriorSelect.value.split(',').map(Number);
      const trueP = parseFloat(coinTruePSlider.value);
      document.getElementById('coin-true-p-val').textContent = trueP.toFixed(2);

      const tails = coinTotal - coinHeads;
      const postA = a0 + coinHeads;
      const postB = b0 + tails;
      const postMean = postA / (postA + postB);
      const [ciLo, ciHi] = betaCredibleInterval95(postA, postB);

      document.getElementById('lens-prop-val').textContent = (trueP * 100).toFixed(1) + '%';
      document.getElementById('lens-prop-bar').style.width = (trueP * 100).toFixed(1) + '%';

      if (coinTotal === 0) {
        document.getElementById('lens-freq-val').textContent = 'No data (0/0)';
        document.getElementById('lens-freq-note').textContent = 'Awaiting sample flips';
        document.getElementById('lens-freq-bar').style.width = '0%';
      } else {
        const mle = coinHeads / coinTotal;
        const pVal = twoSidedBinomPValue(coinHeads, coinTotal);
        document.getElementById('lens-freq-val').textContent = (mle * 100).toFixed(1) + '% (' + coinHeads + '/' + coinTotal + ')';
        document.getElementById('lens-freq-note').textContent =
          'p-val vs fair = ' + (pVal < 0.001 ? '<0.001' : pVal.toFixed(3)) +
          (pVal < 0.05 ? ' (Significant)' : ' (Sample too small / not sig.)');
        document.getElementById('lens-freq-bar').style.width = (mle * 100).toFixed(1) + '%';
      }

      document.getElementById('lens-bayes-val').textContent = (postMean * 100).toFixed(1) + '%';
      document.getElementById('lens-bayes-ci').textContent =
        '95% Credible Interval [' + (ciLo * 100).toFixed(1) + '%, ' + (ciHi * 100).toFixed(1) + '%]';
      document.getElementById('lens-bayes-bar').style.width = (postMean * 100).toFixed(1) + '%';

      const strip = document.getElementById('coin-strip');
      if (coinTotal === 0) {
        strip.innerHTML = '<span class="flip-strip-empty">No flips observed yet &mdash; Bayesian posterior equals the prior.</span>';
      } else {
        const badges = recentFlips.map(f =>
          `<span class="coin-dot ${f === 'H' ? 'coin-h' : 'coin-t'}">${f}</span>`
        ).join('');
        const prefix = coinTotal > MAX_STRIP_FLIP_BADGES ? 'Last ' + MAX_STRIP_FLIP_BADGES + ' shown &middot; ' : '';
        const summary = `<span class="flip-strip-summary">${prefix}Total: <strong>${coinHeads} H</strong>, <strong>${tails} T</strong> (${coinTotal} flips)</span>`;
        strip.innerHTML = badges + summary;
      }

      const W = 500;
      const H = 155;
      const padL = 36;
      const padT = 16;
      const Npts = (postA + postB > 250) ? 300 : 240;
      const priorPts = [];
      const postPts = [];
      let maxY = 1.5;

      for (let i = 0; i <= Npts; i++) {
        const x = i / Npts;
        const yPrior = betaPdf(x, a0, b0);
        const yPost = betaPdf(x, postA, postB);
        const safePrior = Number.isFinite(yPrior) ? yPrior : 0;
        const safePost = Number.isFinite(yPost) ? yPost : 0;
        priorPts.push([x, safePrior]);
        postPts.push([x, safePost]);
        if (safePrior > maxY) maxY = safePrior;
        if (safePost > maxY) maxY = safePost;
      }
      maxY *= 1.08;

      const toPath = pts => pts.map((pt, idx) => {
        const px = padL + pt[0] * W;
        const py = padT + H - (pt[1] / maxY) * H;
        return (idx === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1);
      }).join(' ');

      const postArea = toPath(postPts) + ` L${(padL + W).toFixed(1)},${padT + H} L${padL},${padT + H} Z`;
      const mleLine = coinTotal > 0 ? (() => {
        const mx = padL + (coinHeads / coinTotal) * W;
        return `<line x1="${mx}" y1="${padT}" x2="${mx}" y2="${padT + H}" stroke="var(--chart-mle)" stroke-width="2" stroke-dasharray="4,3"/>`;
      })() : '';

      coinSvg.innerHTML = `
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        <path d="${postArea}" fill="var(--chart-posterior-fill)"/>
        <path d="${toPath(priorPts)}" fill="none" stroke="var(--chart-prior)" stroke-width="2" stroke-dasharray="5,4"/>
        <path d="${toPath(postPts)}" fill="none" stroke="var(--chart-posterior)" stroke-width="2.5"/>
        ${mleLine}
        <text x="${padL}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">0%</text>
        <text x="${padL + W * 0.25}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">25%</text>
        <text x="${padL + W * 0.5}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">50% (Fair)</text>
        <text x="${padL + W * 0.75}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">75%</text>
        <text x="${padL + W}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">100%</text>
        <text x="${padL + 6}" y="${padT + 12}" font-size="11.5" font-weight="600" fill="var(--chart-posterior-label)">Posterior Beta(${postA}, ${postB})</text>
      `;
    }

    coinPriorSelect.addEventListener('change', renderCoinLab);
    coinTruePSlider.addEventListener('input', renderCoinLab);

    document.getElementById('btn-coin-3h').addEventListener('click', () => {
      coinHeads = 3;
      coinTotal = 3;
      recentFlips = ['H', 'H', 'H'];
      renderCoinLab();
    });

    document.getElementById('btn-coin-95h').addEventListener('click', () => {
      coinHeads += 95;
      coinTotal += 100;
      const sampleDots = [];
      for (let i = 0; i < 18; i++) sampleDots.push(i === 8 ? 'T' : 'H');
      pushFlips(sampleDots);
      renderCoinLab();
    });

    document.getElementById('btn-flip-h').addEventListener('click', () => {
      coinHeads += 1;
      coinTotal += 1;
      pushFlips(['H']);
      renderCoinLab();
    });

    document.getElementById('btn-flip-t').addEventListener('click', () => {
      coinTotal += 1;
      pushFlips(['T']);
      renderCoinLab();
    });

    document.getElementById('btn-sim-10').addEventListener('click', () => simulateFlips(10));
    document.getElementById('btn-sim-100').addEventListener('click', () => simulateFlips(100));

    document.getElementById('btn-coin-reset').addEventListener('click', () => {
      coinHeads = 0;
      coinTotal = 0;
      recentFlips = [];
      renderCoinLab();
    });

    renderCoinLab();

    /* ==================== MODULE 3.2: SEQUENTIAL DIAGNOSTICS ==================== */
    const MAX_DIAG_SCANS = 8;
    let diagSignals = ['+'];

    const diagPriorSlider = document.getElementById('diag-prior');
    const diagSensSlider = document.getElementById('diag-sens');
    const diagFprSlider = document.getElementById('diag-fpr');
    const btnDiagPos = document.getElementById('btn-diag-pos');
    const btnDiagNeg = document.getElementById('btn-diag-neg');
    const diagLimitNote = document.getElementById('diag-limit-note');
    const diagPresetBtns = document.querySelectorAll('[data-diag-preset]');

    function renderDiagnostics() {
      const p0 = parseFloat(diagPriorSlider.value);
      const sens = parseFloat(diagSensSlider.value);
      const fpr = parseFloat(diagFprSlider.value);

      document.getElementById('diag-prior-val').textContent = (p0 * 100).toFixed(1) + '%';
      document.getElementById('diag-sens-val').textContent = (sens * 100).toFixed(1) + '%';
      document.getElementById('diag-fpr-val').textContent = (fpr * 100).toFixed(1) + '%';

      const atLimit = diagSignals.length >= MAX_DIAG_SCANS;
      btnDiagPos.disabled = atLimit;
      btnDiagNeg.disabled = atLimit;
      diagLimitNote.textContent = atLimit
        ? 'Max 8 scans reached — reset stream to test another sequence.'
        : '';

      let currentP = p0;
      const rows = [{
        step: 'Baseline',
        prior: p0,
        signal: 'Prior Baseline',
        post: p0
      }];

      diagSignals.forEach((sig, idx) => {
        const priorIn = currentP;
        let likeTrue;
        let likeFalse;
        let sigLabel;
        if (sig === '+') {
          likeTrue = sens;
          likeFalse = fpr;
          sigLabel = 'Positive Alert (+)';
        } else {
          likeTrue = 1 - sens;
          likeFalse = 1 - fpr;
          sigLabel = 'Negative Check (&minus;)';
        }
        const pathTrue = likeTrue * priorIn;
        const pathFalse = likeFalse * (1 - priorIn);
        const marginal = pathTrue + pathFalse;
        currentP = marginal > 0 ? pathTrue / marginal : 0;
        rows.push({
          step: 'Scan #' + (idx + 1),
          prior: priorIn,
          signal: sigLabel,
          post: currentP,
          pathTrue,
          pathFalse,
          marginal
        });
      });

      const latest = rows[rows.length - 1];
      document.getElementById('diag-current-post').textContent = (latest.post * 100).toFixed(1) + '%';

      let hint = 'Baseline rate — awaiting diagnostic telemetry.';
      if (diagSignals.length > 0) {
        if (latest.post < 0.25) hint = 'Low confidence: do not overreact to single alert; run a secondary check.';
        else if (latest.post < 0.70) hint = 'Moderate suspicion: gather corroborating logs or run follow-up test.';
        else hint = 'High posterior confidence: trigger recovery / remediation workflow.';
      }
      document.getElementById('diag-action-hint').textContent = hint;

      if (diagSignals.length === 0) {
        document.getElementById('diag-math-breakdown').innerHTML =
          'No scan observed yet. Click <strong>+ Trigger Positive Alert</strong> to compute Bayes\' Theorem step-by-step.';
      } else {
        document.getElementById('diag-math-breakdown').innerHTML = `
          <div>1. True path: <span class="mono">${latest.pathTrue.toFixed(4)}</span> &nbsp;|&nbsp; False path: <span class="mono">${latest.pathFalse.toFixed(4)}</span></div>
          <div>2. Marginal <span class="math">P(E)</span>: <span class="mono">${latest.marginal.toFixed(4)}</span></div>
          <div>3. Posterior: <span class="mono">${latest.pathTrue.toFixed(4)} / ${latest.marginal.toFixed(4)} = <strong>${(latest.post * 100).toFixed(2)}%</strong></span></div>
        `;
      }

      document.getElementById('diag-history-body').innerHTML = rows.map(r => `
        <tr>
          <td><strong>${r.step}</strong></td>
          <td class="mono">${(r.prior * 100).toFixed(1)}%</td>
          <td>${r.signal}</td>
          <td class="num"><strong>${(r.post * 100).toFixed(1)}%</strong></td>
        </tr>
      `).join('');
    }

    [diagPriorSlider, diagSensSlider, diagFprSlider].forEach(el =>
      el.addEventListener('input', () => {
        diagPresetBtns.forEach(b => b.classList.remove('active'));
        renderDiagnostics();
      })
    );

    btnDiagPos.addEventListener('click', () => {
      if (diagSignals.length < MAX_DIAG_SCANS) {
        diagSignals.push('+');
        renderDiagnostics();
      }
    });

    btnDiagNeg.addEventListener('click', () => {
      if (diagSignals.length < MAX_DIAG_SCANS) {
        diagSignals.push('-');
        renderDiagnostics();
      }
    });

    document.getElementById('btn-diag-reset').addEventListener('click', () => {
      diagSignals = [];
      renderDiagnostics();
    });

    diagPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        diagPresetBtns.forEach(b => b.classList.toggle('active', b === btn));
        const p = btn.dataset.diagPreset;
        if (p === 'flash') {
          diagPriorSlider.value = '0.01';
          diagSensSlider.value = '0.95';
          diagFprSlider.value = '0.05';
          diagSignals = ['+'];
        } else if (p === 'spam') {
          diagPriorSlider.value = '0.20';
          diagSensSlider.value = '0.50';
          diagFprSlider.value = '0.02';
          diagSignals = ['+'];
        } else if (p === 'med') {
          diagPriorSlider.value = '0.005';
          diagSensSlider.value = '0.98';
          diagFprSlider.value = '0.04';
          diagSignals = ['+'];
        }
        renderDiagnostics();
      });
    });

    renderDiagnostics();

    /* ==================== MODULE 4.1: PRIOR WASHING ==================== */
    const washSteps = [0, 10, 50, 250, 1000, 10000];
    const washSlider = document.getElementById('wash-n-slider');
    const washSvg = document.getElementById('wash-svg');

    function renderPriorWashing() {
      const N = washSteps[parseInt(washSlider.value, 10)];
      const heads = Math.round(0.70 * N);
      const tails = N - heads;

      document.getElementById('wash-n-val').textContent =
        'N = ' + N.toLocaleString() + ' (' + heads.toLocaleString() + ' H)';

      const aFlat = 1 + heads;
      const bFlat = 1 + tails;
      const aStrong = 50 + heads;
      const bStrong = 50 + tails;

      const meanFlat = aFlat / (aFlat + bFlat);
      const meanStrong = aStrong / (aStrong + bStrong);
      const gap = Math.abs(meanFlat - meanStrong);

      document.getElementById('wash-a-stat').innerHTML =
        '<strong>Flat Prior:</strong> ' + (meanFlat * 100).toFixed(2) + '%';
      document.getElementById('wash-b-stat').innerHTML =
        '<strong>Strong Prior:</strong> ' + (meanStrong * 100).toFixed(2) + '%';
      document.getElementById('wash-gap-stat').textContent =
        'Gap: ' + (gap * 100).toFixed(2) + '%';

      const xMin = N >= 1000 ? 0.55 : 0;
      const xMax = N >= 1000 ? 0.85 : 1;

      const W = 440;
      const H = 150;
      const padL = 32;
      const padT = 14;
      const ptsA = [];
      const ptsB = [];
      let maxY = 1.5;
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (xMax - xMin);
        const yA = betaPdf(x, aFlat, bFlat);
        const yB = betaPdf(x, aStrong, bStrong);
        const safeA = Number.isFinite(yA) ? yA : 0;
        const safeB = Number.isFinite(yB) ? yB : 0;
        ptsA.push([x, safeA]);
        ptsB.push([x, safeB]);
        if (safeA > maxY) maxY = safeA;
        if (safeB > maxY) maxY = safeB;
      }
      maxY *= 1.08;

      const mapPath = pts => pts.map((p, idx) => {
        const px = padL + ((p[0] - xMin) / (xMax - xMin)) * W;
        const py = padT + H - (p[1] / maxY) * H;
        return (idx === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1);
      }).join(' ');

      const x70 = padL + ((0.70 - xMin) / (xMax - xMin)) * W;

      washSvg.innerHTML = `
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        <line x1="${x70}" y1="${padT}" x2="${x70}" y2="${padT + H}" stroke="var(--chart-guide)" stroke-width="1.5" stroke-dasharray="4,3"/>
        <path d="${mapPath(ptsA)}" fill="none" stroke="var(--chart-posterior)" stroke-width="2.5"/>
        <path d="${mapPath(ptsB)}" fill="none" stroke="var(--chart-series-b)" stroke-width="2.5"/>
        <text x="${padL}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">${(xMin * 100).toFixed(0)}%</text>
        <text x="${x70}" y="${padT + H + 18}" font-size="11" font-weight="700" fill="var(--chart-text)" text-anchor="middle">70% True Rate</text>
        <text x="${padL + W}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">${(xMax * 100).toFixed(0)}%</text>
      `;
    }

    washSlider.addEventListener('input', renderPriorWashing);
    renderPriorWashing();

    /* ==================== MODULE 4.2: MCMC RANDOM WALK SAMPLER ==================== */
    const NUM_BINS = 36;
    let mcmcBins = new Array(NUM_BINS).fill(0);
    let mcmcTotal = 0;
    let mcmcAccepted = 0;
    let mcmcCurrent = 0.50;
    const mcmcSvg = document.getElementById('mcmc-svg');
    const mcmcStepSlider = document.getElementById('mcmc-step');
    const mcmcStepVal = document.getElementById('mcmc-step-val');

    function updateMcmcStepReadout() {
      mcmcStepVal.textContent = parseFloat(mcmcStepSlider.value).toFixed(2);
    }

    function stepMCMC(count) {
      const sigma = parseFloat(mcmcStepSlider.value);
      for (let i = 0; i < count; i++) {
        const u1 = Math.max(1e-9, Math.random());
        const u2 = Math.random();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        const proposal = mcmcCurrent + z * sigma;
        const pCurr = unnormTarget(mcmcCurrent);
        const pProp = unnormTarget(proposal);
        const acceptRatio = pCurr > 0 ? pProp / pCurr : 1;
        if (pProp > 0 && Math.random() < acceptRatio) {
          mcmcCurrent = proposal;
          mcmcAccepted += 1;
        }
        const binIdx = Math.min(NUM_BINS - 1, Math.max(0, Math.floor(mcmcCurrent * NUM_BINS)));
        mcmcBins[binIdx] += 1;
        mcmcTotal += 1;
      }
      renderMCMC();
    }

    function renderMCMC() {
      document.getElementById('mcmc-count-readout').innerHTML =
        '<strong>Total Samples:</strong> ' + mcmcTotal.toLocaleString();
      document.getElementById('mcmc-accept-readout').innerHTML =
        '<strong>Acceptance Rate:</strong> ' +
        (mcmcTotal > 0 ? ((mcmcAccepted / mcmcTotal) * 100).toFixed(1) + '%' : '&mdash;');

      const W = 440;
      const H = 150;
      const padL = 30;
      const padT = 14;

      const gridN = 140;
      let curveArea = 0;
      const curveRaw = [];
      for (let i = 0; i <= gridN; i++) {
        const x = i / gridN;
        const y = unnormTarget(x);
        curveRaw.push([x, y]);
        if (i > 0) curveArea += 0.5 * (curveRaw[i - 1][1] + y) * (1 / gridN);
      }
      const curveNorm = curveRaw.map(p => [p[0], p[1] / curveArea]);

      let maxDensity = 3.8;
      const binWidth = 1 / NUM_BINS;
      const binDensities = mcmcBins.map(c => (mcmcTotal > 0 ? c / (mcmcTotal * binWidth) : 0));
      binDensities.forEach(d => {
        if (d > maxDensity) maxDensity = d * 1.05;
      });

      const barsHtml = binDensities.map((d, idx) => {
        const bw = W / NUM_BINS;
        const bx = padL + idx * bw;
        const bh = (d / maxDensity) * H;
        const by = padT + H - bh;
        return `<rect x="${(bx + 0.8).toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(1, bw - 1.6).toFixed(1)}" height="${bh.toFixed(1)}" fill="var(--chart-mcmc-bar)" rx="1.5"/>`;
      }).join('');

      const curvePath = curveNorm.map((p, idx) => {
        const px = padL + p[0] * W;
        const py = padT + H - (p[1] / maxDensity) * H;
        return (idx === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1);
      }).join(' ');

      mcmcSvg.innerHTML = `
        ${barsHtml}
        <path d="${curvePath}" fill="none" stroke="var(--chart-mcmc-curve)" stroke-width="2.5"/>
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        <text x="${padL}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">0.0</text>
        <text x="${padL + W * 0.5}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">&theta; Parameter Space</text>
        <text x="${padL + W}" y="${padT + H + 18}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">1.0</text>
      `;
    }

    mcmcStepSlider.addEventListener('input', updateMcmcStepReadout);
    document.getElementById('btn-mcmc-500').addEventListener('click', () => stepMCMC(500));
    document.getElementById('btn-mcmc-5000').addEventListener('click', () => stepMCMC(5000));
    document.getElementById('btn-mcmc-reset').addEventListener('click', () => {
      mcmcBins = new Array(NUM_BINS).fill(0);
      mcmcTotal = 0;
      mcmcAccepted = 0;
      mcmcCurrent = 0.50;
      renderMCMC();
    });

    updateMcmcStepReadout();
    stepMCMC(500);
  }

  root.ProbCourse = root.ProbCourse || {};
  root.ProbCourse.initModules = initModules;
})(window);
