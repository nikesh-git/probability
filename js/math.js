(function (root) {
  'use strict';

  /**
   * Lanczos log-gamma approximation for accurate Beta PDF across small and large N.
   */
  function lgamma(z) {
    const g = 7;
    const p = [
      0.99999999999980993,
      676.5203681218851,
      -1259.1392167224028,
      771.32342877765313,
      -176.61502916214059,
      12.507343278686905,
      -0.13857109526572012,
      9.9843695780195716e-6,
      1.5056327351493116e-7
    ];
    if (z < 0.5) {
      return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - lgamma(1 - z);
    }
    z -= 1;
    let x = p[0];
    for (let i = 1; i < g + 2; i++) {
      x += p[i] / (z + i);
    }
    const t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  /**
   * Beta probability density function with exact boundary limits at x = 0 and x = 1.
   */
  function betaPdf(x, a, b) {
    if (x <= 0) {
      if (a === 1) return b;
      if (a < 1) return Infinity;
      return 0;
    }
    if (x >= 1) {
      if (b === 1) return a;
      if (b < 1) return Infinity;
      return 0;
    }
    const logB = lgamma(a) + lgamma(b) - lgamma(a + b);
    const logVal = (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - logB;
    return logVal < -700 ? 0 : Math.exp(logVal);
  }

  /**
   * Compute 95% Credible Interval [q025, q975] over adaptive range around posterior mean.
   */
  function betaCredibleInterval95(a, b) {
    const mean = a / (a + b);
    const sd = Math.sqrt((a * b) / ((a + b) * (a + b) * (a + b + 1)));
    const lo = Math.max(0.0001, mean - 6 * sd);
    const hi = Math.min(0.9999, mean + 6 * sd);
    const steps = 400;
    const dx = (hi - lo) / steps;
    const densities = new Array(steps + 1);
    let area = 0;
    for (let i = 0; i <= steps; i++) {
      const x = lo + i * dx;
      densities[i] = betaPdf(x, a, b);
      if (i > 0) area += 0.5 * (densities[i - 1] + densities[i]) * dx;
    }
    if (area <= 0) return [mean, mean];
    let cum = 0;
    let q025 = lo;
    let q975 = hi;
    let foundLo = false;
    for (let i = 1; i <= steps; i++) {
      cum += (0.5 * (densities[i - 1] + densities[i]) * dx) / area;
      const x = lo + i * dx;
      if (!foundLo && cum >= 0.025) {
        q025 = x;
        foundLo = true;
      }
      if (cum >= 0.975) {
        q975 = x;
        break;
      }
    }
    return [q025, q975];
  }

  /**
   * Exact two-sided Binomial p-value for H0: p = 0.5.
   */
  function twoSidedBinomPValue(k, n) {
    if (n === 0) return 1;
    const logFactN = lgamma(n + 1);
    const logHalfN = -n * Math.LN2;
    function logProb(i) {
      return logFactN - lgamma(i + 1) - lgamma(n - i + 1) + logHalfN;
    }
    const targetLogP = logProb(k);
    let pSum = 0;
    for (let i = 0; i <= n; i++) {
      const lp = logProb(i);
      if (lp <= targetLogP + 1e-10) {
        pSum += Math.exp(lp);
      }
    }
    return Math.min(1, pSum);
  }

  /**
   * Unnormalized bimodal posterior density on [0, 1] for Metropolis-Hastings MCMC demo.
   */
  function unnormTarget(theta) {
    if (theta <= 0 || theta >= 1) return 0;
    const peak1 = 0.65 * Math.exp(-0.5 * Math.pow((theta - 0.30) / 0.08, 2));
    const peak2 = 1.00 * Math.exp(-0.5 * Math.pow((theta - 0.72) / 0.10, 2));
    return peak1 + peak2;
  }

  function sigmoid(z) {
    if (z >= 0) {
      const ez = Math.exp(-z);
      return 1 / (1 + ez);
    }
    const ez = Math.exp(z);
    return ez / (1 + ez);
  }

  function logit(p) {
    const clamped = Math.min(1 - 1e-12, Math.max(1e-12, p));
    return Math.log(clamped / (1 - clamped));
  }

  /**
   * Exact rank-based ROC-AUC with average ranks for ties.
   */
  function rocAuc(scores, labels) {
    const n = Math.min(scores.length, labels.length);
    if (n === 0) return 0.5;
    const pairs = [];
    let nPos = 0;
    let nNeg = 0;
    for (let i = 0; i < n; i++) {
      const y = labels[i] ? 1 : 0;
      if (y === 1) nPos += 1;
      else nNeg += 1;
      pairs.push({ s: scores[i], y });
    }
    if (nPos === 0 || nNeg === 0) return 0.5;
    pairs.sort((a, b) => a.s - b.s);

    let rankSumPos = 0;
    let i = 0;
    while (i < n) {
      let j = i + 1;
      while (j < n && pairs[j].s === pairs[i].s) j += 1;
      const avgRank = 0.5 * (i + 1 + j);
      for (let k = i; k < j; k++) {
        if (pairs[k].y === 1) rankSumPos += avgRank;
      }
      i = j;
    }
    return (rankSumPos - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
  }

  /**
   * Expected Calibration Error (ECE), Brier score, NLL, and reliability bins.
   */
  function computeCalibrationMetrics(probs, labels, numBins) {
    const B = numBins || 10;
    const n = Math.min(probs.length, labels.length);
    const bins = [];
    for (let b = 0; b < B; b++) {
      bins.push({
        idx: b,
        lo: b / B,
        hi: (b + 1) / B,
        count: 0,
        sumConf: 0,
        sumAcc: 0,
        avgConf: (b + 0.5) / B,
        avgAcc: 0
      });
    }
    if (n === 0) {
      return { ece: 0, brier: 0, nll: 0, bins };
    }

    let brierSum = 0;
    let nllSum = 0;
    for (let i = 0; i < n; i++) {
      const p = Math.min(1 - 1e-12, Math.max(1e-12, probs[i]));
      const y = labels[i] ? 1 : 0;
      const diff = p - y;
      brierSum += diff * diff;
      nllSum += -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
      const binIdx = Math.min(B - 1, Math.max(0, Math.floor(p * B)));
      bins[binIdx].count += 1;
      bins[binIdx].sumConf += p;
      bins[binIdx].sumAcc += y;
    }

    let ece = 0;
    for (let b = 0; b < B; b++) {
      const bin = bins[b];
      if (bin.count > 0) {
        bin.avgConf = bin.sumConf / bin.count;
        bin.avgAcc = bin.sumAcc / bin.count;
        ece += (bin.count / n) * Math.abs(bin.avgAcc - bin.avgConf);
      }
    }

    return {
      ece,
      brier: brierSum / n,
      nll: nllSum / n,
      bins
    };
  }

  function designEffect(clusterSize, icc) {
    return 1 + Math.max(0, clusterSize - 1) * Math.max(0, Math.min(1, icc));
  }

  function kishEffectiveN(weights) {
    if (!weights || weights.length === 0) return 0;
    let sumW = 0;
    let sumW2 = 0;
    for (let i = 0; i < weights.length; i++) {
      const w = Math.max(0, weights[i]);
      sumW += w;
      sumW2 += w * w;
    }
    return sumW2 > 0 ? (sumW * sumW) / sumW2 : 0;
  }

  function effectiveSampleSize(n, clusterSize, icc) {
    if (n <= 0) return 0;
    return n / designEffect(clusterSize, icc);
  }

  /**
   * One-sided Wilson score upper confidence bound (default z = 1.64485 for 95% one-sided).
   */
  function wilsonUpperBound(k, n, z) {
    if (n <= 0) return 1;
    const zVal = typeof z === 'number' ? z : 1.6448536269514722;
    const clampedK = Math.max(0, Math.min(n, k));
    const pHat = clampedK / n;
    const z2 = zVal * zVal;
    const denom = 1 + z2 / n;
    const center = pHat + z2 / (2 * n);
    const radius = zVal * Math.sqrt((pHat * (1 - pHat)) / n + z2 / (4 * n * n));
    return Math.min(1, (center + radius) / denom);
  }

  /**
   * Step-down Holm-Bonferroni FWER control.
   */
  function holmBonferroni(pValues, alpha) {
    const a = typeof alpha === 'number' ? alpha : 0.05;
    const m = pValues.length;
    const indexed = pValues.map((p, index) => ({ index, p }));
    indexed.sort((x, y) => x.p - y.p);

    const results = new Array(m);
    let stopped = false;
    for (let rank = 0; rank < m; rank++) {
      const threshold = a / (m - rank);
      const item = indexed[rank];
      const reject = !stopped && item.p <= threshold;
      if (!reject) stopped = true;
      results[item.index] = {
        index: item.index,
        p: item.p,
        threshold,
        reject
      };
    }
    return results;
  }

  /**
   * Stratified Hajek ratio estimator vs unweighted audit average.
   */
  function hajekEstimate(strata) {
    let totalPop = 0;
    let totalSampled = 0;
    let weightedHits = 0;
    let rawHits = 0;

    for (let i = 0; i < strata.length; i++) {
      const s = strata[i];
      const N = Math.max(0, s.N);
      const n = Math.max(0, s.n);
      const rate = Math.max(0, Math.min(1, s.rate));
      totalPop += N;
      totalSampled += n;
      rawHits += n * rate;
      weightedHits += N * rate;
    }

    return {
      unweightedRate: totalSampled > 0 ? rawHits / totalSampled : 0,
      hajekRate: totalPop > 0 ? weightedHits / totalPop : 0,
      totalPop,
      totalSampled
    };
  }

  function klDivergenceBits(p, q) {
    const n = Math.min(p.length, q.length);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      if (p[i] <= 0) continue;
      if (q[i] <= 0) return Infinity;
      sum += p[i] * Math.log2(p[i] / q[i]);
    }
    return Math.max(0, sum);
  }

  function jsDivergenceBits(p, q) {
    const n = Math.min(p.length, q.length);
    const m = new Array(n);
    for (let i = 0; i < n; i++) {
      m[i] = 0.5 * (p[i] + q[i]);
    }
    return Math.max(0, 0.5 * klDivergenceBits(p, m) + 0.5 * klDivergenceBits(q, m));
  }

  function totalVariationDistance(p, q) {
    const n = Math.min(p.length, q.length);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += Math.abs(p[i] - q[i]);
    }
    return 0.5 * sum;
  }

  const mathApi = {
    lgamma,
    betaPdf,
    betaCredibleInterval95,
    twoSidedBinomPValue,
    unnormTarget,
    sigmoid,
    logit,
    rocAuc,
    computeCalibrationMetrics,
    designEffect,
    kishEffectiveN,
    effectiveSampleSize,
    wilsonUpperBound,
    holmBonferroni,
    hajekEstimate,
    klDivergenceBits,
    jsDivergenceBits,
    totalVariationDistance
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mathApi;
  } else {
    root.ProbCourse = root.ProbCourse || {};
    root.ProbCourse.math = mathApi;
  }
})(typeof window !== 'undefined' ? window : globalThis);
