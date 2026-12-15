# RQ — examine what you believe

Write a belief in one sentence. RQ sends back a brief, not a chat:

- **The other side**: the strongest honest case against it
- **What it assumes**: the assumptions under it
- **Where it holds**: when it is actually right
- **A sharper line**: one sentence that keeps what is true and survives the case against it

Then you **reply**, **Hold this**, or **Use this line**. The green number on the desk shows how examined
your desk is (each belief examined, answered, and settled), not whether you were right.

## What's in it

| Area | Details |
| --- | --- |
| Home | Explains RQ in three steps, with a sample examination |
| Desk | Score card, a full-width **New belief** button, and your beliefs as plates |
| `/new` | The belief form, on its own page |
| Belief | Examine, re-examine, reply, hold, use the sharper line, file, remove |
| Repository | Search everything you've written; filed beliefs are kept apart from the desk; Chambers can export the shelf as JSON |
| Plans | Four plans, monthly or yearly |
| Account | Sign up (name, email, password), sign in, and a profile with plan, credits, credit history, name change, sign out |

New accounts start with three sample beliefs. The samples' examinations are pre-written, so they work even
before an Anthropic API key is set.

## Plans and credits

A new belief costs **1 credit**. An examination costs **2**.

| Plan | Monthly | Yearly | What you get |
| --- | --- | --- | --- |
| Open | Free | Free | 8 credits, once |
| Practice | $8 | $80 | 20 credits a month |
| Review | $14 | $140 | 30 credits a month; a second examination costs 1 credit |
| Chambers | $24 | $240 | 40 credits a month that roll over, free re-examinations, filing into the repository, every examination kept, export |

Yearly plans are two months free and still receive credits monthly. Switching between monthly and yearly
does not reset credits. Credits are charged only after an examination comes back. Every movement is kept
in a ledger. Plan definitions live in `server/src/plans.ts`.

**Billing is in preview mode.** Choosing a plan sets it on the account without charging a card
(`BILLING_MODE=preview`). Before charging real customers, connect a payment provider (for example
RevenueCat Web Billing or Stripe, as in the Emmaus app in this repo) and set `BILLING_MODE=live`, which
disables self-service upgrades.

## Owner access

Accounts whose email is listed in the server's `OWNER_EMAILS` (comma-separated) get owner access: nothing
costs credits and every Chambers feature is on. The top bar shows **Owner**. This is set on the server, so
nobody can grant it to themselves from the app. Sign up with that email, or sign in if the account already exists.

## The examiner

`server/src/examine.ts` calls Claude (`claude-opus-5-5`) through the Anthropic SDK and gets structured JSON back,
validated with a Zod schema. Server-side refusal fallback is enabled. If the model declines a belief, the API
retries on a fallback model within the same call. Re-examinations include your replies, so the next
examination takes them into account.

## The mark

`client/src/components/Logo.tsx` draws a sharp, cut **RQ**, white on black, in a single stroke weight. A thin
bar cuts across both letters. To use your exact artwork instead, put it at `client/public/mark.svg`
and set `USE_FILE = true` in `Logo.tsx`. Then regenerate the icons and share card with
`node scripts/gen-icons.mjs`, which needs Playwright.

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

The client is an installable PWA: `npm run build` produces `client/dist` for any static host. Run the
server on any Node host with a persistent disk for the SQLite file.
