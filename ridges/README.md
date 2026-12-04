# Ridges — Money Like the Wealthy

> **Why “Ridges”?** The ridges on a quarter's edge (“reeding”) were added so people couldn't shave
> slivers off valuable coins unnoticed. Today money is shaved by interest, fees, inflation and taxes.
> Ridges teaches people to guard the edge of every dollar — and to use the edges the wealthy use.

An installable mobile PWA that teaches how wealthy people actually handle money — using credit cards
as a tool, other people's money (OPM), and the tax code — instead of stopping at "save a bit every
paycheck." Every strategy is paired with the guardrails that keep it from breaking your bank.

## What's inside

- **Readiness check** — 9 honest yes/no questions place you in one of three stages:
  1. *Build the Floor* (kill high-interest debt, starter cushion, autopay)
  2. *Card Optimizer* (float, rewards, credit score engineering, tax-advantaged accounts)
  3. *Leverage Ready* (0% offers, real estate, borrowing against assets)

  Lessons and tools are tagged by stage, so people learn ahead but are told when to *act*.
- **30 lessons in 8 modules**, each with "typical way vs wealthy way" contrasts, worked math,
  risk callouts, a takeaway, and a quiz:
  - The Money Mindset Shift · Usury: When Borrowing Becomes a Trap · Credit Cards as a Tool · Credit Score Engineering ·
    OPM: Other People's Money · Play the Tax Game · Generational Wealth · Leverage Without Getting Wrecked
- **8 calculators**: Head Start (saving for a child from birth to 65), Debt Payoff (minimum-payment trap), True APR (turns payday/title/app “fees”
  into an APR, with rollovers), Credit Utilization Planner (incl. AZEO),
  Float Calculator, Rewards Optimizer, 0% APR / Balance Transfer Planner (incl. after-tax arbitrage),
  and Leverage Spread (gains *and* losses, break-even and wipe-out points).
- **Glossary** of 45+ terms, daily "today's shift" insight, progress tracking.

Accounts, subscriptions and progress sync use the small API in `server/`.

## Accounts

- **Email + password accounts.** Passwords are bcrypt-hashed. Sign-in, sign-up and reset requests are
  rate-limited.
- **Password reset by email.** `POST /api/auth/forgot` emails a single-use link valid for 1 hour (only
  a hash of the token is stored) and gives the same answer whether or not the email has an account.
  Resetting signs out every other session.
- **Account deletion** (Me → Delete account): requires the password and typing DELETE. Removes the
  user, synced progress and reset tokens, and asks RevenueCat to delete the customer record. It's
  blocked while a subscription is still set to renew, so nobody keeps getting billed for a deleted
  account (checked in the app, and on the server when `REVENUECAT_SECRET_KEY` is set).
- **Progress sync.** Progress is kept on the device (works signed out and offline) and, when signed
  in, merged with the account's copy: lessons are combined keeping the best quiz score, and the newest
  readiness result wins. Changes upload automatically. Signing out, or a session ending, clears that
  account's progress from the device.

Email is sent through [Resend](https://resend.com) when `RESEND_API_KEY` is set. Without it (local
development) the email, including the reset link, is printed in the server console.

## Subscription model

| Free (no account needed) | Ridges Premium |
| --- | --- |
| Readiness check | Every remaining lesson (credit cards, credit score, OPM, real estate, taxes, generational wealth) |
| *Mindset*, *Usury* and *Guardrails* modules in full | Float Calculator, Rewards Optimizer, 0% APR Planner, Head Start, Leverage Spread |
| First lesson of every module, plus *Wills, beneficiaries & skipping probate* | |
| Debt Payoff, True APR, Utilization Planner, glossary | |

The safety material — getting out of debt and the risks of leverage — is deliberately free. Locked
lessons show their opening paragraph and an upgrade prompt. The rules live in `src/lib/access.ts`
(`free: true` on a module or lesson in `src/data/`, or on a tool in `src/data/tools.ts`).

Subscriptions run through **RevenueCat Web Billing** (Stripe underneath), the same setup as the
Emmaus app in this repo:

1. Create a RevenueCat project with a **Web Billing** app connected to Stripe.
2. Create an entitlement called `premium`.
3. Create products (e.g. monthly and annual; add a free trial on the product if you want one) and
   put them in the **Current** offering.
4. Put the Web Billing public key in `ridges/.env` as `VITE_REVENUECAT_API_KEY`.
5. Optionally point a RevenueCat webhook at `https://your-server/api/revenuecat/webhook` with an
   Authorization value matching `REVENUECAT_WEBHOOK_SECRET` (see `server/.env.example`).

Users create an account (email + password) and their account id is the RevenueCat `app_user_id`, so
Premium follows them across devices. "Manage or cancel subscription" appears on the Premium screen
once subscribed. Without `VITE_REVENUECAT_API_KEY` the app still runs and shows a "not configured"
notice where plans would be. For local testing only, `VITE_DEV_PREMIUM=true` unlocks everything in
`npm run dev` (ignored in production builds).

> Note: lesson content ships in the app bundle, so the gate is a UI gate. That matches the Emmaus
> app; if you need hard protection, move premium lesson text behind an API route that checks the
> entitlement with RevenueCat's REST API (`fetchSubscriberFromRevenueCat` in `server/src/revenuecat.ts`).

## Develop

```bash
# API (accounts + RevenueCat webhook)
cd ridges/server
npm install
cp .env.example .env   # JWT_SECRET; APP_URL + RESEND_API_KEY + MAIL_FROM for reset emails
npm run dev            # http://localhost:8787

# App
cd ridges
npm install
npm run dev            # http://localhost:5173, proxies /api to :8787
npm run build          # type-check + production build to dist/
npm run lint
```

Deploy `dist/` to a static host (Netlify, Vercel, Cloudflare Pages) with an SPA fallback to
`index.html` and `/api/*` routed to the server, and deploy `server/` to any Node host (Render,
Fly.io, Railway) with a persistent disk for the SQLite database. In production set `NODE_ENV=production`
(the server then refuses to start without `JWT_SECRET` and rejects RevenueCat webhooks without
`REVENUECAT_WEBHOOK_SECRET`), `APP_URL` to the app's public URL, and `TRUST_PROXY=1` behind a proxy.
Rate limiting is in-memory, so it assumes a single server process. On iPhone, open the site in Safari → Share → *Add to Home Screen*.

Regenerate icons with `python3 scripts/gen_icons.py` (needs Pillow).

## Content notes

Content is educational, not financial advice. Figures that change over time (savings rates,
capital-gains thresholds, contribution limits) are either user-editable inputs or labeled with the
year they apply to. Review `src/data/modules.ts` periodically.
