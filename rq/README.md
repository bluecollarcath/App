# RQ — examine what you believe

Write a belief in one sentence. RQ sends back a brief, not a chat:

- **The other side**: the strongest honest case against it
- **What it assumes**: the assumptions under it
- **Where it holds**: when it is actually right
- **A sharper line**: one sentence that keeps what is true and survives the case against it

Then you **argue it out**: make your case and RQ argues back, point for point. It keeps the other side until you've
actually answered it, and concedes only points you've earned. Or you **Hold this**, or **Use this line**. The score on the desk shows how examined
your desk is (each belief examined, answered, and settled), not whether you were right.

## What's in it

| Area | Details |
| --- | --- |
| Home | Explains RQ in three steps, with a sample examination |
| Desk | Score card, a full-width **New belief** button, and your beliefs as plates |
| `/new` | The belief form, on its own page |
| Belief | Examine, re-examine, argue (RQ argues back), hold, use the sharper line, file, remove |
| Repository | Search everything you've written; filed beliefs are kept apart from the desk; Chambers can export the shelf as JSON |
| Plans | Four plans, monthly or yearly |
| Account | Sign up (name, email, password), sign in, and a profile with plan, credits, credit history, name change, sign out |

New accounts start with three sample beliefs. The samples' examinations are pre-written, so they work even
before an Anthropic API key is set.

## Plans and credits

A new belief costs **1 credit**. An examination costs **2**. Each time RQ argues back costs **1**.

| Plan | Monthly | Yearly | What you get |
| --- | --- | --- | --- |
| Open | Free | Free | 8 credits, once |
| Practice | $8 | $80 | 20 credits a month |
| Review | $14 | $140 | 30 credits a month; a second examination costs 1 credit |
| Chambers | $24 | $240 | 40 credits a month that roll over, free re-examinations, filing into the repository, every examination kept, export |

Yearly plans are two months free and still receive credits monthly. Switching between monthly and yearly
does not reset credits. Credits are charged only after an examination comes back. Every movement is kept
in a ledger. Plan definitions live in `server/src/plans.ts`.

### Billing modes

- `BILLING_MODE=preview` (default): choosing a plan sets it on the account without charging a card, which
  is handy for demos and development.
- `BILLING_MODE=live`: paid plans come only from **RevenueCat Web Billing**. The app opens RevenueCat
  checkout, and RevenueCat's webhook plus a server-side check keep each account's plan up to date. Accounts
  can't pick plans for themselves.

## Setting up RevenueCat

1. In RevenueCat, create a project and add a **Web Billing** app connected to your Stripe account.
2. Create six subscription products. The product identifier says which plan and term it is:

   | Product identifier | Price | Period |
   | --- | --- | --- |
   | `rq_practice_monthly` | $8 | 1 month |
   | `rq_practice_yearly` | $80 | 1 year |
   | `rq_review_monthly` | $14 | 1 month |
   | `rq_review_yearly` | $140 | 1 year |
   | `rq_chambers_monthly` | $24 | 1 month |
   | `rq_chambers_yearly` | $240 | 1 year |

   Other names work too. The server reads the plan from whichever of `practice`, `review` or `chambers` the
   identifier contains, and treats `year` or `annual` as yearly.
3. Create entitlements `practice`, `review` and `chambers`, and attach each plan's two products to its
   entitlement.
4. Put all six packages in the **current** offering.
5. Under **Integrations → Webhooks**, add `https://<your-server>/api/revenuecat/webhook` and set an
   Authorization header value.
6. Set the keys:
   - `server/.env`: `BILLING_MODE=live`, `REVENUECAT_SECRET_KEY` (secret API key), and
     `REVENUECAT_WEBHOOK_SECRET` (the same header value as in step 5)
   - `client/.env`: `VITE_REVENUECAT_API_KEY` (the Web Billing public key, `rcb_…`)

How it behaves:
- Each RQ account is a RevenueCat customer, identified by the account's id.
- The server never takes the client's word for a plan. After checkout, and on every webhook, it asks
  RevenueCat's API what the customer has paid for, then sets the plan. Event order and missed events don't matter.
- Starting a paid plan grants its credits right away. Credits then arrive monthly from that date, including
  on yearly plans.
- Cancelling keeps the plan until the period ends. At expiry, the account returns to Open and keeps its
  remaining credits. If an expiry webhook goes missing, the plan still lapses one day after its paid period.
- Someone already subscribed changes or cancels their plan through **Manage subscription**, RevenueCat's
  customer portal, linked from Plans and from the profile. That way they can't end up paying for two plans at once.
- Owner accounts are never charged and never need a subscription.

## Owner access

Accounts whose email is listed in the server's `OWNER_EMAILS` (comma-separated) get owner access: nothing
costs credits and every Chambers feature is on. The top bar shows **Owner**. This is set on the server, so
nobody can grant it to themselves from the app. Sign up with that email, or sign in if the account already exists.

## The examiner

`server/src/examine.ts` calls Claude (`claude-opus-5-5`) through the Anthropic SDK and gets structured JSON back,
validated with a Zod schema. Server-side refusal fallback is enabled. If the model declines a belief, the API
retries on a fallback model within the same call. Re-examinations include your replies, so the next
examination takes them into account.

`argueBack` in the same file writes RQ's side of the argument: it gets the belief, RQ's opening case and the
argument so far, and answers your latest point. The prompts for both live in `server/src/prompts.ts`, which the
website build uses too. Your turn and RQ's answer are saved together, and charged only once the answer is back.

## Look and logo

RQ uses a "debate hall" look: a warm sand page, deep plum ink, and one burnt-orange accent. Beliefs are set in
Fraunces, a serif, and body text in Manrope. Both fonts are bundled through `@fontsource`, so no font CDN is
needed. In every examination, the other side arrives as a full-width plum band. Colours live in
`client/src/index.css`.

The logo is a heavy R and Q cut by one diagonal slice, with the top half pushed along the cut, as if the
belief has been opened up. It's one colour. It's drawn by hand as SVG polygons in `client/src/components/Logo.tsx`, not set from a font file.
`node scripts/gen-icons.mjs`, which needs Playwright, redraws `favicon.svg`, `mark.svg`, the app icons,
and the share card from the same paths.

## Running it

```bash
# API: http://localhost:8788
cd rq/server
npm install
cp .env.example .env   # set JWT_SECRET, ANTHROPIC_API_KEY, OWNER_EMAILS
npm run dev

# App: http://localhost:5173 (proxies /api to :8788)
cd rq/client
npm install
npm run dev
```

### Website version (no server)

`npm run build:site` in `rq/client` builds RQ as a claude.ai artifact page into `client/dist-site`. It needs no server:
`src/lib/site.ts` answers the same routes as the API, with the same plan and credit rules. Each visitor signs in with
their claude.ai account, their desk is saved in the page's private per-person database, and examinations are written
by Claude on the visitor's own account. Plans work as in preview mode (no payments), and Export copies the JSON
instead of downloading it. The page declares the `db`, `user` (profile) and `sample` capabilities.

The client is an installable PWA: `npm run build` produces `client/dist` for any static host. Run the
server on any Node host with a persistent disk for the SQLite file.
