# Jay Sorathiya — Structured Credit & Quant Risk Portfolio

Personal portfolio for **Jay Sorathiya** — CLO Compliance Modeller, Structured Credit, and FRM® Level I.

- **Live site:** https://jays92.github.io/jay-sorathiya-github/
- **Featured build:** [`JAYS92/merton-credit-model`](https://github.com/JAYS92/merton-credit-model) ([Live demo](https://jays92.github.io/merton-credit-model/))

## Design & Architecture

- **Unified Bento Grid:** 12-column asymmetric layout inspired by Linear and Rauno Freiberg with subtle radial hover spotlights, matte-black obsidian dark mode (`#050507` / `#0C0C10` / `#131319`), crisp alabaster light mode (`#F4F5F7` / `#FFFFFF`), and pine-teal accents (`#5ECDC0` / `#0F6A62`).
- **Typography:** `Inter Tight` (display headings), `Inter` (body/UI), and `IBM Plex Mono` (`tabular-nums`).
- **Floating Pill Navbar & Native `⌘K` Command Palette:** Frosted-glass pill navigation paired with a native `<dialog closedby="any">` command palette (light-dismiss, keyboard navigation, and Safari fallback).
- **Interactive Bento Tiles:**
  - Live **Navi Mumbai IST clock** (`Intl.DateTimeFormat` with `Asia/Kolkata`)
  - Keyboard-accessible **4-step CLO Compliance Pipeline**
  - Expandable **Experience timeline** (ICRA Analytics & Morningstar Inc. promotion)
  - Read-only **`merton-credit-model` snapshot switcher** (`F`, `MSFT`, `AAPL` verified `2026-12-26` outputs with volatility de-levering bar)
  - Filterable **`Python-for-Finance` notebook table** (`@container` stacked mobile layout)
- **Zero-build static stack:** Pure HTML, CSS, SVG, and vanilla JavaScript deployed directly on GitHub Pages.
- **Resume-aligned & vendor-neutral:** Reflects verified Resume metrics and omits third-party vendor product names and confidential deal details.

## Structure

```text
.
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   ├── favicon.svg
│   ├── jay-avatar.jpg
│   └── jay.jpg
├── resume.pdf
└── README.md
```

## Updating the Site

- Replace `resume.pdf` with the latest approved Resume when updated.
- Keep all published content free of confidential employer data, client records, or internal deal materials.
