# Probability & Applied Reliability ML

An interactive, self-paced static web coursework site for studying **Foundations of Probability (Unit 1)** and **Applied Probability & Reliability ML (Unit 2)**—covering Kolmogorov's axioms, the four major philosophical interpretations, Bayesian updating, MCMC sampling, hierarchical calibration, clustered fleet inference, drift, and causal guardrails.

**Live Coursework Site:** https://nikesh-git.github.io/probability/

## Curriculum Overview

### Unit 1: Foundations & Interpretations of Probability
- **Overview:** Course Roadmap & Rapid vs. Engineering Study Tracks
- **Module 1:** Kolmogorov's Axioms, Independent Events & Sample-Space Explorer
- **Module 2:** Four Schools of Probability (Laplacian, Frequentist, Propensity, Bayesian) & Scenario Lens Switcher
- **Module 3:** Applied Updating Lab — Beta-Binomial Coin Simulator & Sequential Diagnostic Scanner
- **Module 4:** Computational Scale — Prior-Washing Visualizer & Metropolis-Hastings MCMC Sampler
- **Module 5:** 4-Question Self-Check Assessment

### Unit 2: Applied Probability & Reliability ML (18 Topics Across 4 Tiers)
- **Overview:** 4-Week Reading Plan & 18-Topic Syllabus
- **Tier 1 (Topics 1–5):** GBDTs & Softmax, Hierarchical Conditional Probability, Calibration (ECE, Platt & Temperature Scaling), ROC-AUC/Lift & Expected-Cost Routing, TreeSHAP — with **Reliability Diagram** & **Expected-Cost Router** labs
- **Tier 2 (Topics 6–10):** Clustered Fleet Data (ICC, DEFF, Kish $n_{\text{eff}}$), Two-Way & Block Bootstrap, Wilson Score vs. Percentile Bootstrap, Holm-Bonferroni FWER & Lockbox Discipline, Survey Sampling (Horvitz-Thompson & Hájek) — with **DEFF / Kish-Wilson Safety Cap** & **Hájek / FWER** labs
- **Tier 3 (Topics 11–15):** Label Noise & Confident Learning, Missing Data (MCAR/MAR/MNAR), Distribution Drift (`KL` vs. `JSD`), Event Sequences & Right-Censoring Embargoes, Unsupervised Discovery (TF-IDF, Leiden, NMF, ARI) — with **KL/JSD Drift** & **Right-Censoring** labs
- **Tier 4 (Topics 16–18):** Target/Temporal Leakage & Train/Serve Parity, OOD Detection & Selective Classification (Abstention), Goodhart's Law & Blinded Evaluation — with **Risk-Coverage Curve** & **Causal Leakage Audit** labs
- **Assessment:** 8-Question Diagnostic Self-Check Across Tiers 1–4

## Project Structure

```text
.
├── .nojekyll          # Bypass Jekyll processing on GitHub Pages
├── README.md          # Coursework documentation and study plan
├── index.html         # Semantic HTML5 shell for Unit 1 and Unit 2
├── css/
│   └── styles.css     # Light & dark themes, responsive grids, lab & quiz styles
└── js/
    ├── math.js        # Unit 1 & Unit 2 math, calibration, clustered inference, and divergence helpers
    ├── modules.js     # Unit 1 interactive visualizations & simulators
    ├── unit2.js       # Unit 2 interactive calibration, DEFF, drift, and leakage labs
    ├── quiz.js        # Dual-unit scored assessments with localStorage persistence
    └── app.js         # Unit switcher, hash routing, ARIA tabs, progress tracking, and theme toggle
```

## Local Preview

No build step or external dependencies are required. Serve the directory locally:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.
