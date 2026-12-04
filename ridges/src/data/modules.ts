import type { Module } from './types'
import { usuryModule } from './usury'
import { generationalWealthLesson } from './generational'

export const modules: Module[] = [
  // ───────────────────────────────────────────── 1. MINDSET
  {
    id: 'mindset',
    title: 'The Money Mindset Shift',
    tagline: 'Why “just save every paycheck” keeps people stuck — and what replaces it.',
    risk: 'foundation',
    stage: 1,
    free: true,
    lessons: [
      {
        id: 'saving-isnt-a-plan',
        title: '“Just save” isn’t a plan',
        minutes: 4,
        summary: 'Cash sitting still is quietly losing value. Saving is step one, not the strategy.',
        blocks: [
          {
            kind: 'p',
            text: 'Most money advice stops at “put some away every paycheck.” That’s a good habit — but money parked in a regular savings account usually earns less than inflation, which means it buys a little less every year.',
          },
          {
            kind: 'math',
            title: 'The Rule of 72',
            rows: [
              ['Divide 72 by a yearly rate…', '72 ÷ rate = years to double (or halve)'],
              ['Inflation at 3%', 'Cash loses half its buying power in ~24 years'],
              ['Big-bank savings at 0.5%', 'Takes ~144 years to double'],
              ['Broad stock index at a historical ~7% real', 'Doubles in ~10 years (not guaranteed)'],
            ],
            note: 'Historical returns are not promises. The point is the gap between “parked” money and “working” money.',
          },
          {
            kind: 'compare',
            typical: 'Saves whatever is left over into a checking or low-yield savings account and hopes it adds up.',
            wealthy: 'Asks of every dollar: “What is this dollar doing for me?” Cash has a job (safety, opportunity), everything else gets put to work.',
          },
          {
            kind: 'p',
            text: 'Wealthy people do save — they just don’t stop there. They think in terms of what their money earns, what borrowed money costs, and what the tax code lets them keep. That’s what this app teaches.',
          },
          {
            kind: 'callout',
            tone: 'tip',
            title: 'Quick win',
            text: 'If your savings are in an account paying under 1%, look at high-yield savings accounts, money market funds, or Treasury bills. Same safety, often many times the yield.',
          },
        ],
        takeaway: 'Saving is a habit. Putting saved money to work is the strategy.',
        quiz: [
          {
            q: 'Using the Rule of 72, how long until 3% inflation cuts your cash’s buying power in half?',
            options: ['About 7 years', 'About 24 years', 'About 72 years', 'It never does'],
            answer: 1,
            explain: '72 ÷ 3 = 24 years. Cash that earns less than inflation is shrinking in real terms.',
          },
        ],
      },
      {
        id: 'price-of-money',
        title: 'Money has a price tag',
        minutes: 5,
        summary: 'An interest rate is just the price of using money. The rich buy money cheap and put it where it earns more.',
        blocks: [
          {
            kind: 'p',
            text: 'When you borrow, you’re renting money. The interest rate is the rent. When you save or invest, someone is renting your money and paying you. Once you see it this way, every financial decision becomes a comparison of two prices.',
          },
          {
            kind: 'list',
            items: [
              'Credit card balance carried month to month: often 20–30% a year — the most expensive money most people ever touch.',
              'Car loan: maybe 5–12%.',
              'Mortgage: often 5–8%.',
              'Credit card used and paid in full: 0%. Free money for weeks.',
              'Promotional 0% APR offer: 0% for a set number of months.',
              'Loan against an investment portfolio (for the already-wealthy): often a few points above benchmark rates.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Pays the highest prices for money (credit card interest, payday loans) and earns the lowest (0.5% savings).',
            wealthy: 'Pays the lowest prices for money (0% float, low-rate secured loans) and earns more than that rate. The difference is called the spread.',
          },
          {
            kind: 'callout',
            tone: 'example',
            title: 'The spread in one sentence',
            text: 'If you can borrow at 5% and reliably earn 9%, the 4% gap is yours — paid for with someone else’s money. If you borrow at 24% to buy dinner, the spread is −24%.',
          },
          {
            kind: 'tool',
            toolId: 'spread',
            text: 'Play with the Leverage Spread calculator to see how borrowing magnifies both gains and losses.',
          },
        ],
        takeaway: 'Every dollar has a cost and a return. Your job is to buy money cheap and never rent it at 24% for things that don’t pay you back.',
        quiz: [
          {
            q: 'Which is the cheapest money for most people?',
            options: ['A carried credit card balance', 'A car loan', 'A credit card paid in full by the due date', 'A personal loan'],
            answer: 2,
            explain: 'Pay the full statement balance by the due date and the bank charges you 0% for using its money.',
          },
          {
            q: 'What is “the spread”?',
            options: [
              'The gap between what borrowed money costs and what it earns',
              'Your credit limit minus your balance',
              'The number of credit cards you have',
              'The fee for a balance transfer',
            ],
            answer: 0,
            explain: 'Positive spread = borrowed money makes you money. Negative spread = it costs you.',
          },
        ],
      },
      {
        id: 'build-the-floor',
        title: 'Build the floor before the ladder',
        minutes: 4,
        summary: 'Rich people take risks from a position of safety. Leverage without a cushion is how people go broke.',
        blocks: [
          {
            kind: 'p',
            text: 'Here’s the part social media skips: wealthy people can use debt aggressively because they have liquidity — cash and assets they can reach if something goes wrong. A job loss doesn’t force them to sell at the bottom or miss a payment.',
          },
          {
            kind: 'steps',
            items: [
              'Starter cushion: one month of essential expenses in a high-yield account.',
              'Kill high-interest debt: anything above ~10% (credit cards, payday, many personal loans). No strategy beats a guaranteed 24% “return” from paying it off.',
              'Grab free money: employer retirement match, if you have one.',
              'Full cushion: 3–6 months of expenses.',
              'Now use credit cards as a tool, then gradually add OPM strategies.',
            ],
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'Non-negotiable',
            text: 'If you are carrying a credit card balance right now, the rewards and float strategies in this app will lose you money. Interest wipes out rewards many times over. Fix that first — the Debt Payoff tool will show you how fast.',
          },
          {
            kind: 'tool',
            toolId: 'payoff',
            text: 'See exactly how long your current balances take to pay off — and what it costs to pay only the minimum.',
          },
        ],
        takeaway: 'Safety first is not timid — it is what lets you play offense later without getting wiped out.',
        quiz: [
          {
            q: 'You carry a $3,000 credit card balance at 24% and earn 2% cash back. What’s the smartest first move?',
            options: [
              'Spend more on the card to earn more cash back',
              'Pay down the balance — it’s costing far more than any reward earns',
              'Open three new reward cards',
              'Invest in stocks first',
            ],
            answer: 1,
            explain: 'Paying off 24% debt is a guaranteed 24% return. 2% rewards can’t compete.',
          },
        ],
      },
    ],
  },

  usuryModule,

  // ───────────────────────────────────────────── 2. CREDIT CARDS
  {
    id: 'credit-cards',
    title: 'Credit Cards as a Tool',
    tagline: 'Use the bank’s money for free, get paid to spend, and never pay a cent of interest.',
    risk: 'low',
    stage: 2,
    lessons: [
      {
        id: 'how-cards-work',
        title: 'How a credit card actually works',
        minutes: 5,
        summary: 'Statement date, due date, and grace period — the three dates that decide whether a card pays you or bleeds you.',
        blocks: [
          {
            kind: 'p',
            text: 'A credit card is a short-term loan that renews every month. If you pay the full statement balance by the due date, most cards charge zero interest on purchases. That’s the deal wealthy people take advantage of — and the deal most people break.',
          },
          {
            kind: 'list',
            items: [
              'Billing cycle: usually ~30 days. Every purchase lands in a cycle.',
              'Statement closing date: the cycle ends, your balance is tallied, and that number is usually what gets reported to the credit bureaus.',
              'Due date: in the U.S., at least 21 days after the statement is sent. Pay the full statement balance by then and you pay no interest on purchases.',
              'Grace period: the window between statement and due date. You keep it only as long as you pay in full every month.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Pays the “minimum payment due” because it’s the number in bold. Interest starts compounding at 20%+.',
            wealthy: 'Sets autopay to “statement balance” and never thinks about it again. The card becomes a free 30–55 day loan with rewards on top.',
          },
          {
            kind: 'callout',
            tone: 'tip',
            title: 'Do this today',
            text: 'Log in to each card and set autopay to the FULL statement balance (not minimum, not a fixed amount). It’s the single most important credit card setting you will ever choose.',
          },
        ],
        takeaway: 'Statement balance paid in full by the due date = 0% interest. Everything else in this module builds on that one rule.',
        quiz: [
          {
            q: 'Which autopay setting lets you use a card interest-free?',
            options: ['Minimum payment', 'A fixed $100', 'Full statement balance', 'No autopay'],
            answer: 2,
            explain: 'Paying the full statement balance keeps your grace period, so purchases never accrue interest.',
          },
        ],
      },
      {
        id: 'the-float',
        title: 'The float: the bank’s money, interest-free',
        minutes: 5,
        summary: 'Pay with the card, keep your cash earning interest, pay the bill on the due date.',
        blocks: [
          {
            kind: 'p',
            text: 'A purchase made the day after your statement closes won’t be due until the next statement’s due date — up to ~55 days later. A purchase made the day before closing is due in ~21–25 days. On average, everyday spending floats for around 40 days.',
          },
          {
            kind: 'p',
            text: 'During those days your own cash doesn’t have to leave your account. If that account is a high-yield one, it keeps earning interest while the bank’s money pays your bills. Businesses do this with “net-30” and “net-60” payment terms. You can do it with a credit card.',
          },
          {
            kind: 'steps',
            items: [
              'Route regular spending (groceries, gas, utilities, subscriptions) through a rewards card.',
              'Keep the cash you’d have spent in a high-yield savings account.',
              'Autopay the full statement balance from that account on the due date.',
              'Collect the rewards and the interest. Your cost: zero.',
            ],
          },
          {
            kind: 'callout',
            tone: 'example',
            title: 'Honest math',
            text: 'Float interest on normal spending is small — a few dollars to maybe $100 a year. The real value is rewards plus the habit of making money flow through you on your schedule. Stack small edges; that is how the wealthy operate.',
          },
          { kind: 'tool', toolId: 'float', text: 'Run your own numbers in the Float Calculator.' },
        ],
        takeaway: 'The float is free short-term financing. Treat the card like a debit card with a 40-day delay and a rebate.',
        quiz: [
          {
            q: 'Why does a purchase right after your statement closes get the longest float?',
            options: [
              'It earns double rewards',
              'It isn’t billed until the next statement, then you still have the grace period',
              'Banks waive interest on it permanently',
              'It doesn’t count toward your balance',
            ],
            answer: 1,
            explain: 'It waits a whole cycle to be billed, then gets the full grace period on top — up to ~55 days.',
          },
        ],
      },
      {
        id: 'rewards',
        title: 'Getting paid to spend money you’d spend anyway',
        minutes: 6,
        summary: 'Cash back, points, and sign-up bonuses — and the one rule that keeps them profitable.',
        blocks: [
          {
            kind: 'p',
            text: 'Merchants pay a fee (often around 2–3%) every time you swipe a card. Card issuers share part of that with you as rewards. Pay cash or debit and you get none of it — you’re effectively subsidizing the people who use rewards cards.',
          },
          {
            kind: 'list',
            items: [
              'Flat-rate cards: e.g. 1.5–2% back on everything. Simple, great default.',
              'Category cards: higher rates (3–5%) on groceries, dining, gas, or travel; 1% on the rest.',
              'Sign-up bonuses: commonly $200 to $1,000+ in value for hitting a spending target in the first few months. Per hour of effort, these are often the most lucrative thing in personal finance.',
              'Annual fees: only worth it if the extra rewards and perks you’d actually use beat the fee.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Opens a store card for 10% off one purchase, or spends extra to “earn points.”',
            wealthy: 'Uses 1–3 cards that match where they already spend, times sign-up bonuses with big planned expenses (moving, insurance premiums, tuition paid by card when fees allow), and never changes spending to chase points.',
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'The rule',
            text: 'Only time a sign-up bonus with spending you were going to do anyway. If you buy things to hit the bonus, it’s not a bonus — it’s a discount on stuff you didn’t need.',
          },
          { kind: 'tool', toolId: 'rewards', text: 'Compare cards against your actual spending in the Rewards Optimizer.' },
        ],
        takeaway: 'Rewards are a rebate on spending you already do. Never let them change what you buy.',
        quiz: [
          {
            q: 'A card offers $300 after you spend $3,000 in 3 months. When does this make sense?',
            options: [
              'Always — free money',
              'When you already planned roughly $3,000 of spending in that window and pay it in full',
              'When you can carry the balance for a few months',
              'Never',
            ],
            answer: 1,
            explain: 'Bonuses are only profitable when they ride on spending you were doing anyway and you pay in full.',
          },
        ],
      },
      {
        id: 'card-traps',
        title: 'The traps that eat people alive',
        minutes: 6,
        summary: 'Minimum payments, lost grace periods, deferred interest, and cash advances.',
        blocks: [
          {
            kind: 'p',
            text: 'Banks make their real money from people who make mistakes. Know the traps and you get all the benefits without funding someone else’s rewards.',
          },
          {
            kind: 'math',
            title: 'The minimum payment trap',
            rows: [
              ['Balance', '$5,000 at 24% APR'],
              ['Paying only the minimum (1% + interest)', '~19 years, ~$13,900 total'],
              ['Paying a fixed $100/month', 'Never paid off — $100 only covers interest'],
              ['Paying a fixed $300/month', '~21 months, ~$6,140 total'],
            ],
          },
          {
            kind: 'list',
            items: [
              'Losing the grace period: carry any balance and new purchases usually start accruing interest immediately — sometimes even after you pay in full (“residual” or “trailing” interest). Pay in full two months in a row to reset.',
              'Deferred interest (“no interest if paid in full in 12 months” — common on store cards): if even $1 remains at the end, you’re charged ALL the interest back to the purchase date. This is different from a true 0% APR offer.',
              'Cash advances: no grace period, a higher APR, plus a fee. Never use a credit card at an ATM.',
              'Late payments: a fee, possibly a penalty APR, and a late mark on your credit report for up to 7 years once it’s 30+ days late.',
              'Lifestyle creep: a high limit is not income. Spend from your budget, not your limit.',
            ],
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'Self-check',
            text: 'If having a card makes you spend noticeably more than you would with a debit card, the card is costing you more than it pays. That’s fine — use debit for now and revisit later.',
          },
          { kind: 'tool', toolId: 'payoff', text: 'See what any balance really costs in the Debt Payoff tool.' },
        ],
        takeaway: 'Rewards are a few percent. Interest is 20–30%. One mistake can erase years of points.',
        quiz: [
          {
            q: 'A store card says “no interest if paid in full within 12 months.” You owe $50 at month 12. What typically happens?',
            options: [
              'You pay interest only on the $50',
              'Nothing — it was 0%',
              'You’re charged interest on the original purchase amount, back to day one',
              'The $50 is forgiven',
            ],
            answer: 2,
            explain: 'That’s deferred interest. True 0% APR offers only charge interest going forward; deferred interest bites backward.',
          },
          {
            q: 'What’s the problem with using a credit card for a cash advance at an ATM?',
            options: [
              'It earns fewer points',
              'No grace period, higher APR, and a fee',
              'It lowers your credit limit permanently',
              'Nothing',
            ],
            answer: 1,
            explain: 'Cash advances start charging interest immediately, usually at a higher rate, and add a fee.',
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── 3. CREDIT SCORE
  {
    id: 'credit-score',
    title: 'Credit Score Engineering',
    tagline: 'Your score is the price tag on every dollar you’ll ever borrow. Learn to move it.',
    risk: 'low',
    stage: 1,
    lessons: [
      {
        id: 'score-ingredients',
        title: 'What your score is really made of',
        minutes: 5,
        summary: 'Five ingredients, and two of them are most of the recipe.',
        blocks: [
          {
            kind: 'p',
            text: 'A strong score is what gets you cheap money: lower mortgage rates, 0% offers, the best reward cards, lower insurance in many states. Over a lifetime, the difference between a fair and an excellent score can be tens of thousands of dollars in interest.',
          },
          {
            kind: 'math',
            title: 'FICO score weights (general guide)',
            rows: [
              ['Payment history', '35%'],
              ['Amounts owed (utilization)', '30%'],
              ['Length of credit history', '15%'],
              ['New credit (recent applications)', '10%'],
              ['Credit mix (cards, loans)', '10%'],
            ],
            note: 'Published by FICO as general importance. Your own mix may weigh differently.',
          },
          {
            kind: 'list',
            items: [
              'Payment history: never be 30+ days late. Autopay at least the minimum on every account as a safety net.',
              'Utilization: how much of your available credit you’re using. This one moves fast — and you can control it month to month.',
              'Age: the average age of your accounts. Old accounts are gold.',
              'New credit: each application is a hard inquiry, usually a small, temporary dip.',
              'Mix: having both cards and an installment loan helps a little. Never take a loan just for this.',
            ],
          },
        ],
        takeaway: 'Pay on time, keep reported balances low, and let accounts age. That covers ~80% of the score.',
        quiz: [
          {
            q: 'Which factor can you change the fastest — often within a single month?',
            options: ['Length of history', 'Credit utilization', 'Payment history', 'Credit mix'],
            answer: 1,
            explain: 'Utilization is recalculated whenever new balances are reported. Pay it down and your score can jump next month.',
          },
        ],
      },
      {
        id: 'utilization-hacks',
        title: 'Utilization hacks',
        minutes: 5,
        summary: 'Pay before the statement closes, AZEO, and asking for higher limits.',
        blocks: [
          {
            kind: 'p',
            text: 'Most cards report the balance on your statement closing date — not your due date. So you can spend $2,000 on a $5,000 limit, pay in full on time, and still have 40% utilization reported every month.',
          },
          {
            kind: 'steps',
            items: [
              'Find each card’s statement closing date.',
              'A few days before it, pay the balance down so the reported amount is low (under ~10% of the limit is a common target for top scores; under 30% is a basic guideline).',
              'Before a big application (mortgage, car loan), use AZEO: “All Zero Except One” — let a single card report a small balance and pay the others to $0 before they close.',
              'Request credit limit increases once or twice a year. Many issuers do it with a soft pull; ask before they run a hard one.',
            ],
          },
          {
            kind: 'callout',
            tone: 'tip',
            title: 'Why not report $0 everywhere?',
            text: 'Some scoring models give a tiny bump when at least one card shows small, active use. That’s why AZEO usually beats all-zero.',
          },
          { kind: 'tool', toolId: 'utilization', text: 'Plan exactly what to pay on each card in the Utilization Planner.' },
        ],
        takeaway: 'Your score sees your statement balance. Control what gets reported, and only optimize hard before big applications.',
        quiz: [
          {
            q: 'When does your card usually report your balance to the credit bureaus?',
            options: ['On the due date', 'On the statement closing date', 'Every day', 'Only when you’re late'],
            answer: 1,
            explain: 'Paying before the statement closes lowers the balance that gets reported.',
          },
        ],
      },
      {
        id: 'age-and-mix',
        title: 'Borrowing age and keeping it',
        minutes: 4,
        summary: 'Authorized users, keeping old cards alive, and product changes.',
        blocks: [
          {
            kind: 'p',
            text: 'Wealthy families pass down credit history the same way they pass down assets. A parent with a 20-year-old card and perfect payments can add a child as an authorized user — and that account’s history may then appear on the child’s report.',
          },
          {
            kind: 'list',
            items: [
              'Authorized user: only do it with someone who pays on time and keeps balances low. Their mistakes can show up on your report too. You don’t need to ever use the card.',
              'Don’t close your oldest card: it can shorten your history over time and shrink your total available credit, raising utilization.',
              'Annual fee no longer worth it? Ask for a “product change” to a no-fee card from the same bank. The account — and its age — stays open.',
              'Keep an unused no-fee card alive with one small recurring charge (like a streaming subscription) on autopay.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Closes old cards to “clean up” and wonders why their score dropped.',
            wealthy: 'Keeps old accounts open, adds family as authorized users, and treats credit history as an asset that compounds.',
          },
        ],
        takeaway: 'Credit age is slow to build and easy to destroy. Protect old accounts and share good history with family.',
        quiz: [
          {
            q: 'Your oldest card now has a $95 annual fee you don’t want. Best option?',
            options: [
              'Close it immediately',
              'Ask the bank for a product change to a no-fee card',
              'Stop paying it',
              'Max it out first',
            ],
            answer: 1,
            explain: 'A product change usually keeps the same account (and its age) while dropping the fee.',
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── 4. OPM
  {
    id: 'opm',
    title: 'OPM: Other People’s Money',
    tagline: 'How the wealthy use borrowed money to buy assets — and keep their own cash working.',
    risk: 'medium',
    stage: 3,
    lessons: [
      {
        id: 'good-vs-bad-debt',
        title: 'Good debt vs bad debt',
        minutes: 5,
        summary: 'The test is simple: does what you bought pay you more than the loan costs?',
        blocks: [
          {
            kind: 'p',
            text: 'Debt isn’t good or bad by itself. Debt is good when it buys something that produces more income or growth than the interest costs — and when you can survive if that income stops for a while. Debt is bad when it buys things that lose value and produce nothing.',
          },
          {
            kind: 'compare',
            typical: 'Borrows for things that depreciate: a car stretched to 84 months, vacations, furniture on store credit. The debt outlives the purchase.',
            wealthy: 'Borrows for things that pay: rental property, a business, education with a clear return. Pays cash (or a card paid in full) for consumption.',
          },
          {
            kind: 'steps',
            items: [
              'Does this asset produce income or reliably grow? If no → it’s consumption. Don’t borrow for it.',
              'Is the expected return clearly above the after-tax cost of the loan? A thin spread is not worth the risk.',
              'Can you make every payment for 6+ months if the asset earns nothing? If no → the loan is too big.',
              'Is the rate fixed? Variable rates can turn a good deal into a bad one.',
            ],
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'Leverage is a magnifier',
            text: 'Borrowing makes good outcomes better and bad outcomes worse. That’s the whole deal. People who only hear the first half are the ones who get wiped out.',
          },
          { kind: 'tool', toolId: 'spread', text: 'Stress-test a borrowing idea in the Leverage Spread calculator.' },
        ],
        takeaway: 'Borrow for assets with a clear positive spread and a survivable downside. Pay cash for everything else.',
        quiz: [
          {
            q: 'Which is closest to “good debt”?',
            options: [
              'An 84-month car loan on a luxury car',
              'A store card for a new couch',
              'A fixed-rate mortgage on a duplex where rent covers the payment',
              'A personal loan for a vacation',
            ],
            answer: 2,
            explain: 'The duplex produces income that services the debt, and the rate is fixed. The others buy things that lose value.',
          },
        ],
      },
      {
        id: 'zero-percent',
        title: '0% APR: borrowing for free',
        minutes: 6,
        summary: 'Intro 0% offers and balance transfers — the best use, and the risky “arbitrage” version.',
        blocks: [
          {
            kind: 'p',
            text: 'Many cards offer 0% APR on purchases and/or balance transfers for an intro period — often 12 to 21 months. That’s an interest-free loan. Balance transfers usually charge a one-time fee of about 3–5%.',
          },
          {
            kind: 'p',
            text: 'Best use #1 — escape expensive debt: move a 24% balance onto a 0% card, pay it off before the promo ends, and redirect what would have been interest to principal.',
          },
          {
            kind: 'p',
            text: 'Best use #2 — finance a planned, necessary expense (a repair, a move) at 0% while your cash stays in savings, paying it off on a fixed schedule.',
          },
          {
            kind: 'p',
            text: 'The advanced version is “0% arbitrage”: put normal spending on a 0% card, keep the cash in a high-yield account, and pocket the interest. It works on paper. It also requires discipline, and the profit is modest.',
          },
          {
            kind: 'list',
            items: [
              'Divide the balance by the promo months and pay at least that each month. Don’t rely on the minimum payment.',
              'Know the exact end date. Whatever remains then gets charged the regular APR (on a true 0% offer, going forward).',
              'Using a big chunk of your limit raises utilization and can lower your score while the balance is high.',
              'Purchases on a card with a transferred balance may be treated differently. Read the terms; often keep a separate card for spending.',
              'The arbitrage only works if the cash is truly untouched. If it gets spent, you now have debt and no cash.',
            ],
          },
          { kind: 'tool', toolId: 'zero', text: 'Run a balance transfer or 0% plan in the 0% APR Planner.' },
        ],
        takeaway: '0% offers are free money only if you have a payoff plan that ends before the promo does.',
        quiz: [
          {
            q: 'You move $6,000 to a card with 0% for 15 months and a 3% fee. What monthly payment clears it in time?',
            options: ['$100', '$400', '$412', '$600'],
            answer: 2,
            explain: '$6,000 + $180 fee = $6,180, ÷ 15 months ≈ $412 per month.',
          },
        ],
      },
      {
        id: 'real-estate-opm',
        title: 'Real estate: the original OPM machine',
        minutes: 7,
        summary: 'Mortgages, house hacking, and why tenants paying your loan builds wealth.',
        blocks: [
          {
            kind: 'p',
            text: 'Real estate is the most common way ordinary people use other people’s money to buy a large, income-producing asset. A mortgage lets you control a property worth 5–30 times your down payment, and if it’s a rental, someone else’s rent helps pay the loan.',
          },
          {
            kind: 'math',
            title: 'Why leverage magnifies real estate returns (simplified)',
            rows: [
              ['Property price', '$300,000'],
              ['Your down payment (10%)', '$30,000'],
              ['Value rises 4% in a year', '+$12,000'],
              ['Return on your cash (before costs)', '40%'],
              ['Value falls 10% instead', '−$30,000 — your whole down payment'],
            ],
            note: 'Ignores closing costs, interest, maintenance and selling costs. The magnifier works both directions.',
          },
          {
            kind: 'p',
            text: 'House hacking is the entry-level version: buy a 2–4 unit property (or a home with a rentable room or basement unit), live in one part, rent the rest. Owner-occupied loans can require much smaller down payments than investment loans — for example, FHA loans allow 3.5% down on 1–4 unit homes you live in, for qualifying borrowers.',
          },
          {
            kind: 'list',
            items: [
              'Each loan payment shifts a bit more from interest to principal — tenants are building your equity.',
              'Over time, rents tend to rise while a fixed-rate payment stays the same.',
              'Rental property can be depreciated for taxes (see the tax module), which often shelters much of the rental income.',
              'Being a landlord is a job: vacancies, repairs, and bad tenants are real. Budget reserves for them.',
            ],
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'What sinks new investors',
            text: 'Buying with no cash reserves, assuming 100% occupancy, ignoring maintenance (budget ~1% of property value per year as a rough start), and variable-rate loans that reset higher. Keep months of payments in reserve per property.',
          },
        ],
        takeaway: 'A fixed-rate mortgage on a property that pays for itself is the classic OPM play. Reserves are what keep it from becoming a nightmare.',
        quiz: [
          {
            q: 'You put 10% down on a property and it drops 10% in value. What happened to your equity?',
            options: ['Down 10%', 'Down about 100%', 'Unchanged', 'Up 10%'],
            answer: 1,
            explain: 'A 10% drop on the whole property equals your entire 10% down payment. That’s leverage working in reverse.',
          },
        ],
      },
      {
        id: 'borrow-dont-sell',
        title: 'Borrow against it, don’t sell it',
        minutes: 6,
        summary: '“Buy, borrow, die”: how the very wealthy get cash without paying tax — and the scaled-down versions.',
        blocks: [
          {
            kind: 'p',
            text: 'When you sell an investment for a gain, you owe capital gains tax. When you borrow against it, you don’t — a loan isn’t income. The very wealthy use this: they keep assets growing and borrow against them for cash, often at low rates.',
          },
          {
            kind: 'steps',
            items: [
              'Buy: acquire appreciating assets (stocks, real estate, a business) and hold them.',
              'Borrow: use securities-backed lines of credit, portfolio margin, or cash-out refinances / HELOCs to access cash without selling.',
              'Die: under current U.S. law, heirs generally receive a “step-up in basis” — the asset’s cost basis resets to its value at death, so the lifetime gain can escape capital gains tax.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Sells investments whenever cash is needed, paying tax and interrupting compounding.',
            wealthy: 'Lets assets compound untouched, borrows small amounts against them when needed, and plans to pass them on with a stepped-up basis.',
          },
          {
            kind: 'list',
            items: [
              'Securities-backed lines (SBLOCs) usually let you borrow a fraction (often roughly 50–70%) of an eligible portfolio at a variable rate.',
              'If the portfolio falls, the lender can demand more collateral or sell your holdings — at the worst possible time.',
              'For most people, the realistic versions are a HELOC on a home with lots of equity or a small portfolio line — used sparingly.',
              'This strategy is for people who already have substantial assets. Borrowing a small percentage of a large portfolio is the safety margin.',
            ],
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'Tax law changes',
            text: 'Step-up in basis and related rules have been debated in Congress repeatedly. Strategies built around them should be reviewed with a tax professional.',
          },
        ],
        takeaway: 'Selling triggers tax; borrowing doesn’t. Borrow lightly against large, stable assets — never so much that a downturn forces a sale.',
        quiz: [
          {
            q: 'Why do wealthy investors often borrow against stocks instead of selling them?',
            options: [
              'Loans pay them interest',
              'Borrowing isn’t a taxable event, so they avoid capital gains tax and keep compounding',
              'It’s required by law',
              'Selling stocks is illegal',
            ],
            answer: 1,
            explain: 'A loan isn’t income. Selling realizes a gain and triggers tax.',
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── 5. TAXES
  {
    id: 'taxes',
    title: 'Play the Tax Game',
    tagline: 'The tax code is a list of incentives. The wealthy read it as a menu — and use it to pass wealth down.',
    risk: 'low',
    stage: 1,
    lessons: [
      {
        id: 'free-money-accounts',
        title: 'Free money first: match & tax-advantaged accounts',
        minutes: 6,
        summary: 'Employer match, the HSA’s triple tax break, and Roth vs traditional.',
        blocks: [
          {
            kind: 'p',
            text: 'Before any clever strategy, collect the guaranteed returns the system hands you. Wealthy people max these out; most people leave them on the table.',
          },
          {
            kind: 'list',
            items: [
              'Employer 401(k) match: if your employer matches 50% of what you put in up to a limit, that’s an instant 50% return. Nothing else on this app beats it.',
              'HSA (with a qualifying high-deductible health plan): contributions are tax-deductible, growth is tax-free, and withdrawals for medical expenses are tax-free — a triple tax advantage. You can invest the balance, pay medical bills out of pocket now, keep receipts, and reimburse yourself years later.',
              'Traditional (pre-tax) accounts: deduct now, pay tax on withdrawal. Usually better if you’re in a high bracket today.',
              'Roth accounts: pay tax now, withdrawals in retirement are tax-free. Usually better when your bracket is low today.',
              'Contribution limits change yearly — check the IRS’s current numbers.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Skips the 401(k) match because “money is tight right now.”',
            wealthy: 'Treats the match and HSA as mandatory, and pays everyday bills with a rewards card while that cash goes into tax-advantaged accounts.',
          },
          {
            kind: 'callout',
            tone: 'tip',
            title: 'The rich-person HSA move',
            text: 'Pay small medical bills with a rewards credit card (paid in full), invest your HSA, save every receipt, and reimburse yourself tax-free years from now. Rewards today, tax-free growth for decades.',
          },
        ],
        takeaway: 'Capture the match, use the HSA as an investment account, and pick Roth vs traditional based on today’s bracket.',
        quiz: [
          {
            q: 'What makes the HSA “triple tax-advantaged”?',
            options: [
              'Three different banks hold it',
              'Deductible going in, tax-free growth, tax-free out for medical costs',
              'It triples your contribution',
              'It’s taxed three times',
            ],
            answer: 1,
            explain: 'No other common account gets all three tax breaks.',
          },
        ],
      },
      {
        id: 'small-business',
        title: 'Own a business, even a small one',
        minutes: 6,
        summary: 'Why business owners keep more of what they earn — and where the legal line is.',
        blocks: [
          {
            kind: 'p',
            text: 'Employees earn, get taxed, then spend what’s left. Business owners earn, spend on legitimate business expenses, then get taxed on what’s left. That ordering is one of the biggest structural advantages the wealthy have.',
          },
          {
            kind: 'list',
            items: [
              'A real side business (freelancing, consulting, reselling, content) can deduct ordinary and necessary expenses: equipment, software, a portion of phone/internet, business mileage, a qualifying home office.',
              'Self-employed retirement accounts (Solo 401(k), SEP-IRA) can allow far larger contributions than an IRA.',
              'A dedicated business credit card keeps expenses clean for taxes and earns rewards on costs you’d deduct anyway.',
              'As profits grow, an LLC taxed as an S-corp may reduce self-employment tax — get a CPA before doing this.',
            ],
          },
          {
            kind: 'callout',
            tone: 'risk',
            title: 'The legal line',
            text: 'Deductions must be genuinely for the business, with records to prove it. Writing off personal vacations, family meals or a car you don’t use for business is tax fraud, not a “rich person hack.” The IRS also expects a business to be pursued with a profit motive, not a hobby.',
          },
          {
            kind: 'compare',
            typical: 'Hears “write it off” on social media and deducts personal expenses until an audit.',
            wealthy: 'Builds a real business, keeps receipts, pays a good CPA, and uses every deduction the law actually allows.',
          },
        ],
        takeaway: 'A real business lets you spend pre-tax on legitimate costs and save more for retirement. Keep receipts and stay legal.',
        quiz: [
          {
            q: 'Which is a legitimate deduction for a freelance designer?',
            options: [
              'A family beach vacation',
              'Design software used for client work',
              'Their kid’s birthday party',
              'Personal groceries',
            ],
            answer: 1,
            explain: 'Ordinary and necessary business expenses qualify. Personal costs don’t, no matter how they’re labeled.',
          },
        ],
      },
      {
        id: 'capital-gains-depreciation',
        title: 'Capital gains & depreciation',
        minutes: 6,
        summary: 'Hold for over a year, harvest losses, and let depreciation shelter rental income.',
        blocks: [
          {
            kind: 'p',
            text: 'Wages are taxed at ordinary income rates. Investments held over a year get long-term capital gains rates, which are lower — 0%, 15% or 20% at the federal level depending on income. That’s a big reason the wealthy prefer owning assets to earning paychecks.',
          },
          {
            kind: 'list',
            items: [
              'Hold investments more than one year before selling to qualify for long-term rates. Short-term gains are taxed like wages.',
              'The 0% bracket: if your taxable income is below a threshold (roughly $48K single / $97K married filing jointly for 2025, adjusted yearly), long-term gains in that range can be taxed at 0% federally.',
              'Tax-loss harvesting: sell losing investments to offset gains (and up to $3,000 of ordinary income per year), then reinvest in something similar — watch the 30-day wash-sale rule.',
              'Depreciation: residential rental buildings (not land) are generally depreciated over 27.5 years. That “paper expense” can offset much of the rental income, even while the property rises in value.',
              'When you sell a rental, depreciation is generally “recaptured” and taxed. A 1031 exchange into another property can defer that.',
            ],
          },
          {
            kind: 'compare',
            typical: 'Earns all income as wages, sells winners within months, and pays the highest rates.',
            wealthy: 'Shifts income toward long-term gains and rental income, harvests losses, and uses depreciation to keep taxable income low.',
          },
        ],
        takeaway: 'How you earn matters as much as how much. Long-term gains and depreciation are taxed far more gently than wages.',
        quiz: [
          {
            q: 'You bought a stock 8 months ago with a big gain. What happens if you wait until after 12 months to sell?',
            options: [
              'The gain may be taxed at lower long-term rates',
              'You owe more tax',
              'Nothing changes',
              'The gain becomes tax-free forever',
            ],
            answer: 0,
            explain: 'Assets held over one year qualify for long-term capital gains rates (0/15/20% federally).',
          },
        ],
      },
      generationalWealthLesson,
    ],
  },

  // ───────────────────────────────────────────── 6. RISK
  {
    id: 'guardrails',
    title: 'Leverage Without Getting Wrecked',
    tagline: 'The rules that separate people who get rich with debt from people who go broke with it.',
    risk: 'foundation',
    stage: 1,
    free: true,
    lessons: [
      {
        id: 'how-leverage-kills',
        title: 'How leverage kills',
        minutes: 5,
        summary: 'Margin calls, forced selling, variable rates, and income shocks.',
        blocks: [
          {
            kind: 'p',
            text: 'Leverage rarely ruins people because the idea was bad. It ruins them because of timing: they were forced to sell, or forced to stop paying, at the worst moment.',
          },
          {
            kind: 'list',
            items: [
              'Margin calls: borrow against investments, prices fall, the lender demands cash or sells your assets at the bottom.',
              'Variable rates: a loan that made sense at 5% can be a disaster at 10%.',
              'Income shocks: job loss, illness, a vacancy. Payments don’t pause.',
              'Liquidity mismatch: you can’t pay a bill with a duplex. Assets that are hard to sell need a cash buffer next to them.',
              'Stacking: several “safe” loans at once turn small surprises into big ones.',
            ],
          },
          {
            kind: 'math',
            title: 'Leverage magnifies both ways',
            rows: [
              ['Your cash', '$10,000'],
              ['Borrowed at 8%', '$10,000'],
              ['Investment rises 15%', 'You make $2,200 (22% on your cash)'],
              ['Investment falls 15%', 'You lose $3,800 (38% of your cash)'],
            ],
          },
          { kind: 'tool', toolId: 'spread', text: 'Try your own numbers and a bad-year scenario in the Leverage Spread calculator.' },
        ],
        takeaway: 'Ask “what forces me to sell or default?” before every loan. If the answer is “one bad month,” the loan is too big.',
        quiz: [
          {
            q: 'What’s a margin call?',
            options: [
              'A bonus from your broker',
              'A lender demanding more collateral (or selling your assets) after prices drop',
              'A phone call about rewards',
              'A tax form',
            ],
            answer: 1,
            explain: 'It can force you to sell at a loss at exactly the wrong time.',
          },
        ],
      },
      {
        id: 'personal-rules',
        title: 'Your personal leverage rules',
        minutes: 5,
        summary: 'A simple rulebook you can actually follow.',
        blocks: [
          {
            kind: 'p',
            text: 'Wealthy people who last don’t improvise with debt. They have rules. Here’s a starter set — adjust to your situation.',
          },
          {
            kind: 'steps',
            items: [
              'Never carry a credit card balance. Cards are for float and rewards only.',
              'Never borrow for consumption. Cars are the one common exception — keep them short-term and modest.',
              'Keep 3–6 months of expenses liquid before taking investment debt; more per rental property.',
              'Total debt payments (housing included) stay under roughly 36% of gross income.',
              'Prefer fixed rates. If variable, stress-test at +3 percentage points.',
              'Only borrow against investments at a small fraction of their value, so a 40–50% crash doesn’t trigger a forced sale.',
              'Write down the exit: how and when this loan gets paid off.',
            ],
          },
          {
            kind: 'callout',
            tone: 'tip',
            title: 'The test of a good plan',
            text: 'Imagine you lose your income for 6 months starting tomorrow. If your plan survives that without selling assets at a loss or missing payments, you’re using leverage like the wealthy. If it doesn’t, you’re gambling.',
          },
        ],
        takeaway: 'Rules beat willpower. Write yours down and check every new loan against them.',
        quiz: [
          {
            q: 'Which rule best protects against a margin call?',
            options: [
              'Borrow the maximum the lender allows',
              'Borrow only a small fraction of the collateral’s value',
              'Use a variable rate',
              'Keep no cash',
            ],
            answer: 1,
            explain: 'A low loan-to-value ratio means prices can fall a lot before the lender can demand anything.',
          },
        ],
      },
    ],
  },
]

export const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id })))

export function findLesson(id: string) {
  for (const m of modules) {
    const lesson = m.lessons.find((l) => l.id === id)
    if (lesson) return { module: m, lesson }
  }
  return null
}

export function nextLessonAfter(id: string) {
  const i = allLessons.findIndex((l) => l.id === id)
  return i >= 0 ? allLessons[i + 1] ?? null : null
}
