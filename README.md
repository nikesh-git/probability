# Foundations & Interpretations of Probability

An interactive, self-paced static web coursework project for studying Probability—covering Kolmogorov's axioms, the four major philosophical interpretations, Bayesian updating, prior washing, Markov Chain Monte Carlo (MCMC) sampling, and self-check assessments.

**Live Coursework Site:** https://nikesh-git.github.io/probability/

## Course Modules

| Module | Topic | Interactive Lab |
| --- | --- | --- |
| **Overview** | Course Roadmap & Tracks | Track A (~2.5 hrs) & Track B (~5 hrs) syllabus |
| **Module 1** | Kolmogorov's Axioms | Sample-Space & Conditional Restriction Explorer |
| **Module 2** | Four Schools of Probability | Real-World Scenario Lens Switcher & Bayesian vs. Frequentist comparison |
| **Module 3** | Applied Updating Lab | Beta-Binomial Coin Simulator & Sequential Diagnostic Scanner |
| **Module 4** | Computational Scale & Guardrails | Prior-Washing Visualizer & Metropolis-Hastings MCMC Sampler |
| **Module 5** | Coursework Assessment | Scored 4-question self-check quiz with full derivations |

## Project Structure

```text
.
├── .nojekyll          # Bypass Jekyll processing on GitHub Pages
├── README.md          # Coursework documentation and roadmap
├── index.html         # Semantic HTML5 coursework shell & modules
├── css/
│   └── styles.css     # Academic light theme, responsive grids, lab & quiz styles
└── js/
    ├── math.js        # Lanczos log-gamma, Beta PDF, credible intervals, p-values, MCMC target
    ├── modules.js     # Interactive visualizations & simulators for Modules 1–4
    ├── quiz.js        # Module 5 assessment renderer, scoring, and persistence
    └── app.js         # Hash routing, ARIA tab navigation, and study progress tracking
```

## Local Preview

No build step or external dependencies are required. You can open `index.html` directly in a browser or serve the directory locally:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

## Planned Future Units

- **Unit 2:** Combinatorics, Counting Principles & Conditional Independence
- **Unit 3:** Discrete & Continuous Random Variables (Binomial, Poisson, Normal, Exponential)
- **Unit 4:** Expectation, Variance, Covariance & Moment Generating Functions
- **Unit 5:** Law of Large Numbers (LLN) & Central Limit Theorem (CLT)
