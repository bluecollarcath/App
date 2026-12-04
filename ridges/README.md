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

### Owner access

Set `OWNER_EMAILS` on the server (comma-separated). Those accounts get every Premium lesson and
calculator without a subscription, an **Owner access** card on the Me tab, and an **Owner dashboard**
(`/owner`, also `GET /api/owner/stats`) with totals: accounts, sign-ups, active Premium, synced
learners, lessons completed, readiness stages and the most completed lessons. It shows no
individual user's data.

Owner access only activates after that account proves it controls the inbox, either with
Me → *Send verification email* or by completing a password reset. Without that step, anyone who
knew the owner's email could sign up with it first and claim owner access. The owner list lives only
in the server's environment, never in the code.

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
notice where plans would be.

Premium lesson text is **not** in the app bundle. Lesson content lives in `content/`, and
`npm run content` (also run before every build) splits it into:

- `src/data/catalog.generated.json`: shipped in the app. Every module and lesson's title, summary
  and opening paragraph, plus full text of free lessons only.
- `server/content/lessons.json`: premium lessons, served by `GET /api/lessons/:id` only to
  signed-in users with an active Premium entitlement. The server checks the webhook-maintained
  subscriptions table, falls back to RevenueCat's REST API right after a purchase, and caches briefly.

Both generated files are committed (the server deploys on its own), and a test fails if they're out
of date. Edit lessons in `content/`, never in the generated files. Premium *calculators* are gated in
the app only; their code is in the bundle.

To preview premium content locally without RevenueCat, set `VITE_DEV_PREMIUM=true` for the app
**and** `DEV_PREMIUM=true` for the server (both ignored in production), and sign in.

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
npm run build          # regenerate content, type-check, production build to dist/
npm run content        # regenerate the catalog + premium lessons after editing content/
npm test               # calculator, lesson-claim and content tests
npm run lint

# Server tests (progress sync validation and merging)
cd ridges/server && npm test
```

## Deploy (Render, one service)

`render.yaml` is a Render Blueprint: one web service builds the app, then the server serves both
the app and `/api` from the same address. There's no cross-site setup, and links in emails point
at the right place automatically.

1. Sign in at render.com with GitHub and give Render access to this repository.
2. **New → Blueprint**, pick the repo and branch, and set **Blueprint path** to `ridges/render.yaml`.
3. Render asks for the values marked `sync: false`. Only `OWNER_EMAILS` (your email) matters for a
   first test; leave the rest blank until you set up RevenueCat and Resend.
   `JWT_SECRET` and `REVENUECAT_WEBHOOK_SECRET` are generated for you.
4. **Apply.** The first build takes a few minutes. Then open the `https://ridges-xxxx.onrender.com`
   address Render shows.
5. Sign up with your owner email, then **Me → Verify email**. Until `RESEND_API_KEY` is set, emails
   aren't sent: the link appears in the service's **Logs** tab (`[mail:dev]`). Open it and you
   have owner access to everything.
6. On iPhone: open the address in Safari → Share → *Add to Home Screen*. On Android: Chrome → ⋮ →
   *Install app*.

Pushing to the deployed branch redeploys automatically. Cost: the Starter plan ($7/mo) plus a 1 GB
disk (about $0.25/mo) that keeps the SQLite database across deploys. The free plan works for a quick
look (change `plan: starter` to `plan: free` and delete the `disk:` block), but it sleeps after 15
idle minutes, takes ~1 min to wake, and **erases all accounts** whenever it restarts.

To go live with payments, set on the service's **Environment** tab:

- `VITE_REVENUECAT_API_KEY` (Web Billing public key; it's built into the app, so redeploy after
  setting it) and `REVENUECAT_SECRET_KEY`.
- In RevenueCat → Integrations → Webhooks: URL `https://<your address>/api/revenuecat/webhook`,
  authorization header = the service's `REVENUECAT_WEBHOOK_SECRET` value.
- `RESEND_API_KEY` and `MAIL_FROM` (an address on a domain you verified in Resend) for real
  password-reset and verification emails.
- A custom domain under **Settings → Custom Domains**; then set `APP_URL` to it so email links use it.

Other hosts: any Node host with a persistent disk works. Build with the same `buildCommand`, start
with `node server/dist/index.js`, and set `NODE_ENV=production`, `JWT_SECRET`, `DATABASE_PATH` (on
the disk), `APP_URL`, and `TRUST_PROXY=1` behind a proxy. In production the server refuses to start
without `JWT_SECRET` and rejects RevenueCat webhooks without `REVENUECAT_WEBHOOK_SECRET`. Rate
limiting is in-memory, so run a single instance.

Regenerate icons with `python3 scripts/gen_icons.py` (needs Pillow).

## Content notes

`src/lib/lessonClaims.test.ts` re-derives numbers quoted in lessons (e.g. "$5,000 at 24% on
minimum payments takes ~19 years") with the calculators, so lesson text and math can't drift apart.

Content is educational, not financial advice. Figures that change over time (savings rates,
capital-gains thresholds, contribution limits) are either user-editable inputs or labeled with the
year they apply to. Review `content/` periodically.
