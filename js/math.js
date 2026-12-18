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

  const mathApi = {
    lgamma,
    betaPdf,
    betaCredibleInterval95,
    twoSidedBinomPValue,
    unnormTarget
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mathApi;
  } else {
    root.ProbCourse = root.ProbCourse || {};
    root.ProbCourse.math = mathApi;
  }
})(typeof window !== 'undefined' ? window : globalThis);
