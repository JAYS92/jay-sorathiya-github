# Jay Sorathiya — Quantitative Risk & Structured Credit Portfolio

Personal portfolio website for **Jay Sorathiya** — CLO Compliance Modeller | Financial Engineering & Structured Credit | FRM® Level I.

- **Live site:** https://jays92.github.io/jay-sorathiya-github/
- **Focus:** Structured Credit · CLO Compliance Modelling · Quantitative Risk · Financial Engineering

## What's Inside

- **Institutional editorial portfolio (`index.html`)** — aligned with the current résumé (ICRA Analytics, Morningstar Inc. promotion & achievements, FRM® Level I, MBA/BBA Finance).
- **Interactive Merton (1974) Preview** — live client-side explorer of leverage, asset volatility, drift, distance-to-default, implied PD, and standardized default tail distribution.
- **Full Merton PD Solver (`projects/merton-pd-calculator/`)** — exact 2×2 Newton-Raphson solver recovering unobserved firm asset value (V) and asset volatility (σᵥ), with convergence diagnostics, volatility sensitivity chart, and SR 11-7-style limitation notes.
- **Published GitHub Work Index** — links directly to real notebooks in [`JAYS92/Python-for-Finance`](https://github.com/JAYS92/Python-for-Finance).

## Structure

```text
.
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── merton-solver.js
├── assets/
│   └── jay.jpg
├── projects/
│   └── merton-pd-calculator/
│       └── index.html
├── resume.pdf
└── README.md
```

## Design System

- **Palette:** Institutional cool-paper (`#F6F7F9` / `#FFFFFF`), deep ink-slate (`#0D1B2A`), pine-teal accent (`#0F6A62` / `#5EC2B7`), amber stress indicator (`#B45309`).
- **Typography:** `Newsreader` (editorial serif headings), `Inter` (body & UI), `IBM Plex Mono` (tabular metrics, labels, formulas).
- **Stack:** Pure static HTML, CSS, SVG, and vanilla JavaScript — zero build step, deployed directly via GitHub Pages.

## Confidentiality

All portfolio content reflects public résumé information and independent educational models. No employer-confidential data, proprietary code, or internal deal materials are published here.
