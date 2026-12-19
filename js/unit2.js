(function (root) {
  'use strict';

  function createSeededRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function initUnit2() {
    const {
      sigmoid,
      rocAuc,
      computeCalibrationMetrics,
      designEffect,
      effectiveSampleSize,
      wilsonUpperBound,
      holmBonferroni,
      hajekEstimate,
      klDivergenceBits,
      jsDivergenceBits,
      totalVariationDistance
    } = root.ProbCourse.math;

    /* ==================== TIER 1: CALIBRATION & RELIABILITY LAB ==================== */
    const calSharpness = document.getElementById('cal-sharpness');
    const calTemp = document.getElementById('cal-temp');
    const calCap = document.getElementById('cal-cap');
    const calSvg = document.getElementById('cal-svg');

    // Deterministic synthetic 600-incident dataset
    const rng = createSeededRng(42071);
    const calDataset = [];
    for (let i = 0; i < 600; i++) {
      const u1 = Math.max(1e-6, rng());
      const u2 = rng();
      const gauss = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const trueLogit = ((i / 599) - 0.5) * 4.4 + gauss * 0.45;
      const trueP = sigmoid(trueLogit);
      const y = rng() < trueP ? 1 : 0;
      calDataset.push({ baseLogit: trueLogit, y });
    }
    const calLabels = calDataset.map(d => d.y);

    function getCalProbs(sharpness, temp, cap) {
      return calDataset.map(d => {
        const scaled = (d.baseLogit * sharpness) / temp;
        return Math.min(cap, sigmoid(scaled));
      });
    }

    function renderCalibrationLab() {
      const sharpness = parseFloat(calSharpness.value);
      const temp = parseFloat(calTemp.value);
      const cap = parseFloat(calCap.value);

      document.getElementById('cal-sharpness-val').textContent = sharpness.toFixed(1) + 'x';
      document.getElementById('cal-temp-val').textContent = temp.toFixed(2);
      document.getElementById('cal-cap-val').textContent = cap.toFixed(2);

      const probs = getCalProbs(sharpness, temp, cap);
      const metrics = computeCalibrationMetrics(probs, calLabels, 10);
      const auc = rocAuc(probs, calLabels);

      let signedGap = 0;
      let extremenessGap = 0;
      metrics.bins.forEach(b => {
        if (b.count > 0) {
          const w = b.count / calDataset.length;
          signedGap += w * (b.avgConf - b.avgAcc);
          extremenessGap += w * Math.sign(b.avgConf - 0.5) * (b.avgConf - b.avgAcc);
        }
      });

      document.getElementById('cal-ece').textContent = (metrics.ece * 100).toFixed(2) + '%';
      document.getElementById('cal-brier').textContent = metrics.brier.toFixed(4);
      document.getElementById('cal-nll').textContent = metrics.nll.toFixed(4);
      document.getElementById('cal-auc').textContent = auc.toFixed(4);

      const statusEl = document.getElementById('cal-status');
      statusEl.className = 'status-pill';
      if (metrics.ece < 0.04) {
        statusEl.textContent = 'Well-Calibrated (Low ECE)';
        statusEl.classList.add('status-pill--ok');
      } else if ((cap < 0.90 && signedGap < -0.02) || extremenessGap < -0.02) {
        statusEl.textContent = 'Under-Confident (Predicted < Empirical Rate)';
        statusEl.classList.add('status-pill--warn');
      } else {
        statusEl.textContent = 'Overconfident (Predictions Too Extreme)';
        statusEl.classList.add('status-pill--danger');
      }

      const W = 380;
      const H = 210;
      const padL = 44;
      const padT = 14;

      const barsSvg = metrics.bins.map(b => {
        const bx = padL + (b.idx / 10) * W + 3;
        const bw = W / 10 - 6;
        if (b.count === 0) return '';
        const bh = b.avgAcc * H;
        const by = padT + H - bh;
        const cx = padL + b.avgConf * W;
        const cy = padT + H - b.avgAcc * H;
        return `
          <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="var(--chart-mcmc-bar)" stroke="var(--chart-mle)" stroke-width="1" rx="2"/>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="var(--chart-posterior)" stroke="var(--chart-text)" stroke-width="1"/>
        `;
      }).join('');

      calSvg.innerHTML = `
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        ${barsSvg}
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT}" stroke="var(--chart-only-b)" stroke-width="2" stroke-dasharray="5,4"/>
        <text x="${padL}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">0.0</text>
        <text x="${padL + W * 0.5}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">Predicted Probability</text>
        <text x="${padL + W}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">1.0</text>
        <text x="${padL - 8}" y="${padT + 8}" font-size="11" fill="var(--chart-muted)" text-anchor="end">1.0</text>
        <text x="${padL - 8}" y="${padT + H * 0.5}" font-size="11" fill="var(--chart-muted)" text-anchor="end">0.5</text>
        <text x="${padL - 8}" y="${padT + H}" font-size="11" fill="var(--chart-muted)" text-anchor="end">0.0</text>
      `;
    }

    [calSharpness, calTemp, calCap].forEach(el => el.addEventListener('input', renderCalibrationLab));

    document.getElementById('btn-cal-fit-t').addEventListener('click', () => {
      const sharpness = parseFloat(calSharpness.value);
      const cap = parseFloat(calCap.value);
      let bestT = 1.0;
      let bestNll = Infinity;
      for (let t = 0.50; t <= 4.001; t += 0.05) {
        const probs = getCalProbs(sharpness, t, cap);
        const m = computeCalibrationMetrics(probs, calLabels, 10);
        if (m.nll < bestNll) {
          bestNll = m.nll;
          bestT = t;
        }
      }
      calTemp.value = bestT.toFixed(2);
      renderCalibrationLab();
    });

    document.getElementById('btn-cal-reset').addEventListener('click', () => {
      calSharpness.value = '2.0';
      calTemp.value = '1.00';
      calCap.value = '1.00';
      renderCalibrationLab();
    });

    renderCalibrationLab();

    /* ==================== TIER 1.2: EXPECTED-COST RISK GATING ==================== */
    const costBase = document.getElementById('cost-base');
    const costFn = document.getElementById('cost-fn');
    const costFp = document.getElementById('cost-fp');
    const costMargin = document.getElementById('cost-margin');

    function renderCostLab() {
      const base = parseFloat(costBase.value);
      const fn = parseFloat(costFn.value);
      const fp = parseFloat(costFp.value);
      const margin = parseFloat(costMargin.value);

      document.getElementById('cost-base-val').textContent = (base * 100).toFixed(0) + '%';
      document.getElementById('cost-fn-val').textContent = fn.toFixed(0) + 'x';
      document.getElementById('cost-fp-val').textContent = fp.toFixed(0) + 'x';
      document.getElementById('cost-margin-val').textContent = '\u00B1' + (margin * 100).toFixed(0) + '%';

      const pStar = fp / (fp + fn);
      const lo = Math.max(0, pStar - margin);
      const hi = Math.min(1, pStar + margin);

      document.getElementById('cost-threshold').textContent = (pStar * 100).toFixed(1) + '%';
      document.getElementById('cost-zone-safe').style.width = (lo * 100).toFixed(1) + '%';
      document.getElementById('cost-zone-abstain').style.width = ((hi - lo) * 100).toFixed(1) + '%';
      document.getElementById('cost-zone-dispatch').style.width = ((1 - hi) * 100).toFixed(1) + '%';

      document.getElementById('cost-zone-labels').innerHTML =
        `<span>Auto-Exonerate: &lt; ${(lo * 100).toFixed(1)}%</span>` +
        `<span>Human Triage (Abstain): ${(lo * 100).toFixed(1)}%–${(hi * 100).toFixed(1)}%</span>` +
        `<span>Auto-Dispatch: &gt; ${(hi * 100).toFixed(1)}%</span>`;

      const naiveAcc = (1 - base) * 100;
      const top5MaxLift = (1 / base).toFixed(1);
      document.getElementById('cost-imbalance-note').innerHTML =
        `At a <strong>${(base * 100).toFixed(0)}%</strong> failure rate, a trivial model predicting "always healthy" gets <strong>${naiveAcc.toFixed(0)}% accuracy</strong> while missing every fault. Maximum theoretical Top-Bucket Lift is <strong>${top5MaxLift}x</strong> over baseline.`;
    }

    [costBase, costFn, costFp, costMargin].forEach(el => el.addEventListener('input', renderCostLab));
    renderCostLab();

    /* ==================== TIER 2.1: CLUSTERED DEFF & KISH-WILSON LAB ==================== */
    const clN = document.getElementById('cl-n');
    const clM = document.getElementById('cl-m');
    const clIcc = document.getElementById('cl-icc');
    const clK = document.getElementById('cl-k');
    const clusterSvg = document.getElementById('cluster-svg');
    const clPresetBtns = document.querySelectorAll('[data-cl-preset]');

    function renderClusterLab() {
      const n = parseInt(clN.value, 10);
      const m = parseInt(clM.value, 10);
      const icc = parseFloat(clIcc.value);
      const k = parseInt(clK.value, 10);

      document.getElementById('cl-n-val').textContent = n.toLocaleString();
      document.getElementById('cl-m-val').textContent = m.toLocaleString() + ' rows/bug';
      document.getElementById('cl-icc-val').textContent = icc.toFixed(2);
      document.getElementById('cl-k-val').textContent = k.toString();

      const deff = designEffect(m, icc);
      const nEff = Math.max(1, effectiveSampleSize(n, m, icc));
      const seMult = Math.sqrt(deff);

      document.getElementById('cl-deff').textContent = deff.toFixed(2) + 'x';
      document.getElementById('cl-neff').textContent = Math.round(nEff).toLocaleString();
      document.getElementById('cl-se-mult').textContent = seMult.toFixed(2) + 'x';

      // Approximate cluster-scaled failures k_eff = k / DEFF for Kish-Wilson
      const kEff = k / deff;
      const bootUcb = k === 0 ? 0 : wilsonUpperBound(k, n); // percentile bootstrap collapses to 0 at k=0
      const naiveWilson = wilsonUpperBound(k, n);
      const ruleOfThree = k === 0 ? Math.min(1, 3 / nEff) : null;
      const kishWilson = wilsonUpperBound(kEff, nEff);

      const gateEl = document.getElementById('cl-gate-status');
      gateEl.className = 'status-pill';
      if (kishWilson <= 0.02) {
        gateEl.textContent = 'Passes < 2.0% Safety Cap (' + (kishWilson * 100).toFixed(2) + '%)';
        gateEl.classList.add('status-pill--ok');
      } else {
        gateEl.textContent = 'Fails < 2.0% Safety Cap (' + (kishWilson * 100).toFixed(2) + '% > 2.0%)';
        gateEl.classList.add('status-pill--danger');
      }

      const items = [
        { label: k === 0 ? 'Percentile Bootstrap (Broken at k=0)' : 'Row Bootstrap Approx', val: bootUcb, color: 'var(--chart-muted)' },
        { label: 'Naive Wilson UCB95 (n = N)', val: naiveWilson, color: 'var(--chart-mle)' },
        { label: 'Kish-Wilson UCB95 (n = n_eff)', val: kishWilson, color: kishWilson <= 0.02 ? 'var(--chart-posterior)' : 'var(--danger)' }
      ];
      if (ruleOfThree !== null) {
        items.splice(2, 0, { label: 'Rule of Three (3 / n_eff)', val: ruleOfThree, color: 'var(--chart-only-b)' });
      }

      const maxPct = Math.max(0.03, ...items.map(it => it.val)) * 1.12;
      const padL = 215;
      const W = 285;
      const rowH = 38;
      const capX = padL + (0.02 / maxPct) * W;
      const totalH = items.length * rowH + 34;

      clusterSvg.setAttribute('viewBox', `0 0 540 ${totalH}`);
      const rowsHtml = items.map((it, idx) => {
        const y = 18 + idx * rowH;
        const bw = Math.max(2, (it.val / maxPct) * W);
        return `
          <text x="${padL - 10}" y="${y + 15}" font-size="11.5" font-weight="600" fill="var(--chart-text)" text-anchor="end">${it.label}</text>
          <rect x="${padL}" y="${y + 2}" width="${bw.toFixed(1)}" height="18" fill="${it.color}" rx="3"/>
          <text x="${(padL + bw + 6).toFixed(1)}" y="${y + 15}" font-size="11.5" font-weight="700" fill="var(--chart-text)">${(it.val * 100).toFixed(2)}%</text>
        `;
      }).join('');

      clusterSvg.innerHTML = `
        ${rowsHtml}
        <line x1="${capX.toFixed(1)}" y1="8" x2="${capX.toFixed(1)}" y2="${totalH - 22}" stroke="var(--danger)" stroke-width="1.8" stroke-dasharray="4,3"/>
        <text x="${capX.toFixed(1)}" y="${totalH - 7}" font-size="11" font-weight="700" fill="var(--danger)" text-anchor="middle">2.0% Safety Cap</text>
      `;
    }

    [clN, clM, clIcc, clK].forEach(el =>
      el.addEventListener('input', () => {
        clPresetBtns.forEach(b => b.classList.remove('active'));
        renderClusterLab();
      })
    );

    clPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        clPresetBtns.forEach(b => b.classList.toggle('active', b === btn));
        if (btn.dataset.clPreset === 'clustered-zero') {
          clN.value = '10000';
          clM.value = '25';
          clIcc.value = '0.40';
          clK.value = '0';
        } else {
          clN.value = '10000';
          clM.value = '1';
          clIcc.value = '0.00';
          clK.value = '0';
        }
        renderClusterLab();
      });
    });

    renderClusterLab();

    /* ==================== TIER 2.2: SURVEY SAMPLING & FWER LAB ==================== */
    const htN2 = document.getElementById('ht-n2');
    const htP1 = document.getElementById('ht-p1');
    const htP2 = document.getElementById('ht-p2');
    const fwerM = document.getElementById('fwer-m');

    function renderSurveyAndFwer() {
      const N1 = 14;
      const n1 = 14;
      const N2 = parseInt(htN2.value, 10);
      const n2 = 6;
      const p1 = parseFloat(htP1.value);
      const p2 = parseFloat(htP2.value);

      document.getElementById('ht-n2-val').textContent = N2.toLocaleString() + ' incidents';
      document.getElementById('ht-p1-val').textContent = (p1 * 100).toFixed(0) + '%';
      document.getElementById('ht-p2-val').textContent = (p2 * 100).toFixed(0) + '%';

      const res = hajekEstimate([
        { N: N1, n: n1, rate: p1 },
        { N: N2, n: n2, rate: p2 }
      ]);

      document.getElementById('ht-unweighted').textContent = (res.unweightedRate * 100).toFixed(1) + '%';
      document.getElementById('ht-hajek').textContent = (res.hajekRate * 100).toFixed(1) + '%';
      document.getElementById('ht-weights').textContent =
        `w_adv = ${(N1 / n1).toFixed(1)}x | w_rand = ${(N2 / n2).toFixed(1)}x`;
      document.getElementById('ht-bias-gap').textContent =
        'Audit Underestimate: ' + ((res.hajekRate - res.unweightedRate) * 100).toFixed(1) + ' pts';

      const m = parseInt(fwerM.value, 10);
      document.getElementById('fwer-m-val').textContent = m + (m === 1 ? ' test' : ' tests');
      const naiveFwer = 1 - Math.pow(0.95, m);
      const bonfCutoff = 0.05 / m;
      document.getElementById('fwer-naive').textContent = (naiveFwer * 100).toFixed(1) + '%';
      document.getElementById('fwer-bonf').textContent = bonfCutoff.toFixed(4);

      const samplePvals = [];
      for (let i = 0; i < m; i++) {
        samplePvals.push(0.008 + i * 0.011);
      }
      const holm = holmBonferroni(samplePvals, 0.05);
      const rejectedCount = holm.filter(x => x.reject).length;
      document.getElementById('fwer-holm-note').textContent =
        `With ${m} hypotheses (example p = 0.008, 0.019, ...), Holm-Bonferroni controls FWER ≤ 5.0% and clears ${rejectedCount}/${m} tests.`;
    }

    [htN2, htP1, htP2, fwerM].forEach(el => el.addEventListener('input', renderSurveyAndFwer));
    renderSurveyAndFwer();

    /* ==================== TIER 3: DRIFT (KL/JSD) & RIGHT-CENSORING LAB ==================== */
    const BASELINE_P = [0.35, 0.25, 0.25, 0.15];
    const DRIFT_LABELS = ['Power/PSU', 'Optic/Link', 'Switch ASIC', 'Config/SW'];
    const driftSliders = [
      document.getElementById('drift-q0'),
      document.getElementById('drift-q1'),
      document.getElementById('drift-q2'),
      document.getElementById('drift-q3')
    ];
    const driftPresetBtns = document.querySelectorAll('[data-drift-preset]');
    const driftSvg = document.getElementById('drift-svg');

    function renderDriftLab() {
      const raw = driftSliders.map(s => parseFloat(s.value));
      const sum = raw.reduce((a, b) => a + b, 0);
      const q = sum > 0 ? raw.map(v => v / sum) : [0.25, 0.25, 0.25, 0.25];

      q.forEach((val, idx) => {
        document.getElementById('drift-q' + idx + '-val').textContent = (val * 100).toFixed(1) + '%';
      });

      const jsd = jsDivergenceBits(BASELINE_P, q);
      const klPQ = klDivergenceBits(BASELINE_P, q);
      const klQP = klDivergenceBits(q, BASELINE_P);
      const tvd = totalVariationDistance(BASELINE_P, q);

      document.getElementById('drift-jsd').textContent = jsd.toFixed(4) + ' bits';
      document.getElementById('drift-kl-pq').textContent = Number.isFinite(klPQ) ? klPQ.toFixed(4) + ' bits' : '\u221E (zero support)';
      document.getElementById('drift-kl-qp').textContent = Number.isFinite(klQP) ? klQP.toFixed(4) + ' bits' : '\u221E';
      document.getElementById('drift-tvd').textContent = (tvd * 100).toFixed(1) + '%';

      const padL = 42;
      const padT = 16;
      const W = 400;
      const H = 148;
      const maxY = Math.max(0.55, ...BASELINE_P, ...q) * 1.1;
      const groupW = W / 4;
      const barW = 26;

      const groupsHtml = DRIFT_LABELS.map((lbl, idx) => {
        const gx = padL + idx * groupW + 18;
        const hP = (BASELINE_P[idx] / maxY) * H;
        const hQ = (q[idx] / maxY) * H;
        return `
          <rect x="${gx}" y="${(padT + H - hP).toFixed(1)}" width="${barW}" height="${hP.toFixed(1)}" fill="var(--chart-prior)" rx="2"/>
          <rect x="${gx + barW + 4}" y="${(padT + H - hQ).toFixed(1)}" width="${barW}" height="${hQ.toFixed(1)}" fill="var(--chart-posterior)" rx="2"/>
          <text x="${gx + barW + 2}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">${lbl}</text>
        `;
      }).join('');

      driftSvg.innerHTML = `
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        ${groupsHtml}
        <text x="${padL - 8}" y="${padT + 8}" font-size="11" fill="var(--chart-muted)" text-anchor="end">${(maxY * 100).toFixed(0)}%</text>
        <text x="${padL - 8}" y="${padT + H}" font-size="11" fill="var(--chart-muted)" text-anchor="end">0%</text>
      `;
    }

    driftSliders.forEach(el =>
      el.addEventListener('input', () => {
        driftPresetBtns.forEach(b => b.classList.remove('active'));
        renderDriftLab();
      })
    );

    driftPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        driftPresetBtns.forEach(b => b.classList.toggle('active', b === btn));
        const key = btn.dataset.driftPreset;
        const vals = key === 'stable'
          ? [35, 25, 25, 15]
          : key === 'surge'
            ? [12, 18, 10, 60]
            : [35, 25, 0, 40];
        driftSliders.forEach((s, idx) => { s.value = String(vals[idx]); });
        renderDriftLab();
      });
    });

    renderDriftLab();

    const censorDaySlider = document.getElementById('censor-day');
    function renderCensorLab() {
      const day = parseInt(censorDaySlider.value, 10);
      const trueMatureRate = 0.15;
      // Exponential time-to-replacement curve normalized to reach 100% of 14-day events at day 14
      const progress = Math.min(1, (1 - Math.exp(-day / 5.5)) / (1 - Math.exp(-14 / 5.5)));
      const apparentRate = trueMatureRate * progress;
      const missingShare = Math.max(0, 1 - progress);

      document.getElementById('censor-day-val').textContent = 'Day ' + day;
      document.getElementById('censor-apparent').textContent = (apparentRate * 100).toFixed(1) + '%';
      document.getElementById('censor-missing').textContent = (missingShare * 100).toFixed(0) + '% of eventual swaps unobserved';
      document.getElementById('censor-bar-fill').style.width = ((apparentRate / trueMatureRate) * 100).toFixed(1) + '%';

      const statusEl = document.getElementById('censor-status');
      statusEl.className = 'status-pill';
      if (day < 14) {
        statusEl.textContent = 'Embargoed (< 14d Maturity — Right-Censored)';
        statusEl.classList.add('status-pill--warn');
      } else {
        statusEl.textContent = 'Mature Window (>= 14d — Safe to Label Negatives)';
        statusEl.classList.add('status-pill--ok');
      }
    }

    censorDaySlider.addEventListener('input', renderCensorLab);
    renderCensorLab();

    /* ==================== TIER 4: SELECTIVE CLASSIFICATION & LEAKAGE AUDIT ==================== */
    const selAbstain = document.getElementById('sel-abstain');
    const selOodGuard = document.getElementById('sel-ood-guard');
    const riskCovSvg = document.getElementById('risk-cov-svg');

    function selectiveError(abstainPct, guardOn) {
      const cov = 1 - abstainPct;
      const oodPenalty = guardOn ? 0 : 0.045;
      // Convex risk-coverage curve: abstaining on lowest-confidence / OOD cases reduces auto error sharply
      return Math.max(0.012, 0.018 + 0.145 * Math.pow(cov, 2.2) + oodPenalty * cov);
    }

    function renderSelectiveLab() {
      const abstain = parseFloat(selAbstain.value) / 100;
      const guardOn = selOodGuard.checked;
      const cov = 1 - abstain;
      const err = selectiveError(abstain, guardOn);
      const baseErr = selectiveError(0, false);
      const preventedShare = Math.max(0, 1 - (err * cov) / baseErr);

      document.getElementById('sel-abstain-val').textContent = (abstain * 100).toFixed(0) + '%';
      document.getElementById('sel-coverage').textContent = (cov * 100).toFixed(0) + '%';
      document.getElementById('sel-error').textContent = (err * 100).toFixed(1) + '%';
      document.getElementById('sel-triaged').textContent = (preventedShare * 100).toFixed(0) + '%';

      const padL = 44;
      const padT = 14;
      const W = 380;
      const H = 165;
      const maxErr = 0.24;

      const pts = [];
      for (let a = 0; a <= 60; a += 5) {
        const c = 1 - a / 100;
        const e = selectiveError(a / 100, guardOn);
        const px = padL + c * W;
        const py = padT + H - (Math.min(maxErr, e) / maxErr) * H;
        pts.push((a === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1));
      }

      const curX = padL + cov * W;
      const curY = padT + H - (Math.min(maxErr, err) / maxErr) * H;

      riskCovSvg.innerHTML = `
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        <line x1="${padL}" y1="${padT + H}" x2="${padL + W}" y2="${padT + H}" stroke="var(--chart-axis)" stroke-width="1"/>
        <path d="${pts.join(' ')}" fill="none" stroke="var(--chart-posterior)" stroke-width="2.5"/>
        <line x1="${curX.toFixed(1)}" y1="${padT}" x2="${curX.toFixed(1)}" y2="${padT + H}" stroke="var(--chart-only-b)" stroke-width="1.5" stroke-dasharray="4,3"/>
        <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="5.5" fill="var(--chart-only-b)" stroke="var(--chart-text)" stroke-width="1.5"/>
        <text x="${padL}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">0% Cov</text>
        <text x="${padL + W * 0.5}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">Coverage (% Auto-Routed)</text>
        <text x="${padL + W}" y="${padT + H + 16}" font-size="11" fill="var(--chart-muted)" text-anchor="middle">100%</text>
        <text x="${padL - 6}" y="${padT + 8}" font-size="11" fill="var(--chart-muted)" text-anchor="end">24%</text>
        <text x="${padL - 6}" y="${padT + H}" font-size="11" fill="var(--chart-muted)" text-anchor="end">0%</text>
      `;
    }

    selAbstain.addEventListener('input', renderSelectiveLab);
    selOodGuard.addEventListener('change', renderSelectiveLab);
    renderSelectiveLab();

    const leakageCases = [
      {
        id: 'lk1',
        name: 'Pre-onset memory ECC error count (T - 24h to T0)',
        answer: 'safe',
        detail: 'Strictly observed before outage onset T0; captures physical root-cause precursors without post-onset bias.'
      },
      {
        id: 'lk2',
        name: 'Post-onset technician swap / remediation ticket flag',
        answer: 'leakage',
        detail: 'Target & temporal leakage: remediation actions happen AFTER the outage starts, leaking human decisions backward into training.'
      },
      {
        id: 'lk3',
        name: 'Mutable 30-day host fault counter joined at export time',
        answer: 'leakage',
        detail: 'Train/serve skew & look-ahead leakage: reading current mutable state overwrites historical feature values with future outages.'
      },
      {
        id: 'lk4',
        name: 'Telemetry collector blackout indicator + empty timeline flag',
        answer: 'guard',
        detail: 'OOD / abstention guard signal: missingness here is MNAR (collector outage), so routing should abstain instead of exonerating.'
      },
      {
        id: 'lk5',
        name: 'Unseen emerging chassis SKU with < 20 historical incidents',
        answer: 'guard',
        detail: 'Epistemic OOD guard signal: zero or tiny training support requires falling back to conservative human triage.'
      }
    ];

    const leakageListEl = document.getElementById('leakage-audit-list');
    leakageListEl.innerHTML = leakageCases.map(item => `
      <div class="leakage-item" data-lk-id="${item.id}">
        <div class="leakage-item-title">${item.name}</div>
        <div class="btn-row leakage-actions">
          <button type="button" class="btn btn-chip" data-lk-choice="safe">Safe Point-in-Time</button>
          <button type="button" class="btn btn-chip" data-lk-choice="leakage">Temporal / Target Leakage</button>
          <button type="button" class="btn btn-chip" data-lk-choice="guard">OOD / Guard Signal</button>
        </div>
        <div class="leakage-feedback" id="lk-fb-${item.id}"></div>
      </div>
    `).join('');

    leakageListEl.querySelectorAll('.leakage-item').forEach(card => {
      const id = card.dataset.lkId;
      const spec = leakageCases.find(c => c.id === id);
      const fbEl = document.getElementById('lk-fb-' + id);
      const btns = card.querySelectorAll('[data-lk-choice]');
      btns.forEach(btn => {
        btn.addEventListener('click', () => {
          const choice = btn.dataset.lkChoice;
          const ok = choice === spec.answer;
          btns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          fbEl.className = 'leakage-feedback visible ' + (ok ? 'leakage-ok' : 'leakage-err');
          fbEl.innerHTML = (ok ? '<strong>Correct:</strong> ' : '<strong>Not quite:</strong> ') + spec.detail;
        });
      });
    });
  }

  root.ProbCourse = root.ProbCourse || {};
  root.ProbCourse.initUnit2 = initUnit2;
})(window);
