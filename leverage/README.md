# Leverage — Money Like the Wealthy

An installable mobile PWA that teaches how wealthy people actually handle money — using credit cards
as a tool, other people's money (OPM), and the tax code — instead of stopping at "save a bit every
paycheck." Every strategy is paired with the guardrails that keep it from breaking your bank.

## What's inside

- **Readiness check** — 9 honest yes/no questions place you in one of three stages:
  1. *Build the Floor* (kill high-interest debt, starter cushion, autopay)
  2. *Card Optimizer* (float, rewards, credit score engineering, tax-advantaged accounts)
  3. *Leverage Ready* (0% offers, real estate, borrowing against assets)

  Lessons and tools are tagged by stage, so people learn ahead but are told when to *act*.
- **19 lessons in 6 modules**, each with "typical way vs wealthy way" contrasts, worked math,
  risk callouts, a takeaway, and a quiz:
  - The Money Mindset Shift · Credit Cards as a Tool · Credit Score Engineering ·
    OPM: Other People's Money · Play the Tax Game · Leverage Without Getting Wrecked
- **6 calculators**: Debt Payoff (minimum-payment trap), Credit Utilization Planner (incl. AZEO),
  Float Calculator, Rewards Optimizer, 0% APR / Balance Transfer Planner (incl. after-tax arbitrage),
  and Leverage Spread (gains *and* losses, break-even and wipe-out points).
- **Glossary** of 30+ terms, daily "today's shift" insight, progress tracking.

Everything runs client-side; progress is stored in `localStorage`. No account or backend needed.

## Develop

```bash
cd leverage
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to dist/
npm run lint
```

Deploy `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages) with an SPA
fallback to `index.html`. On iPhone, open the site in Safari → Share → *Add to Home Screen*.

Regenerate icons with `python3 scripts/gen_icons.py` (needs Pillow).

## Content notes

Content is educational, not financial advice. Figures that change over time (savings rates,
capital-gains thresholds, contribution limits) are either user-editable inputs or labeled with the
year they apply to. Review `src/data/modules.ts` periodically.
