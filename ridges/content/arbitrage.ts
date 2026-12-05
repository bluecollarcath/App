import type { Module } from './types'

/**
 * Figures quoted here are checked in src/lib/lessonClaims.test.ts. The 4% savings rate is an example;
 * savings rates move with the Federal Reserve, so lessons say so and the calculators let people enter today's rate.
 */
export const arbitrageModule: Module = {
  id: 'arbitrage',
  title: 'Arbitrage: Make the Spread Work for You',
  tagline: 'Borrow at 0%, earn interest on your own cash, and keep the difference — without ever paying a cent of interest.',
  risk: 'low',
  stage: 2,
  lessons: [
    // ───────────────────────────── 1
    {
      id: 'arbitrage-basics',
      title: 'Arbitrage: getting paid on the spread',
      minutes: 5,
      summary: 'Banks borrow from you at one rate and lend at a higher one. Here’s how to do the same thing, on a small and safe scale.',
      blocks: [
        {
          kind: 'p',
          text: 'Arbitrage means profiting from the gap between two prices for the same thing. With money, the “thing” is the use of a dollar for a period of time. If you can borrow a dollar at 0% and park it somewhere paying 4%, the 4% is yours.',
        },
        {
          kind: 'p',
          text: 'That is exactly how banks make money. They pay you a little on your deposits and lend the same dollars out at much more. The wealthy run the same play constantly: they keep their own cash earning while using someone else’s money to pay the bills.',
        },
        {
          kind: 'h',
          text: 'Where regular people can find 0% money',
        },
        {
          kind: 'list',
          items: [
            'The grace period: every purchase on a credit card is a 0% loan until the due date, as long as you pay the full statement balance.',
            'Intro 0% APR offers: many new cards charge 0% on purchases (and sometimes balance transfers) for 12–21 months.',
          ],
        },
        {
          kind: 'h',
          text: 'Where your cash can earn in the meantime',
        },
        {
          kind: 'list',
          items: [
            'High-yield savings account (HYSA): FDIC- or NCUA-insured, withdraw any time, rate can change.',
            'Money market accounts and funds: similar idea, slightly different rules.',
            'CDs and Treasury bills: lock a rate until a set date. T-bill interest is free of state and local income tax.',
          ],
        },
        {
          kind: 'compare',
          typical: 'Paycheck lands in a checking account paying nothing. Bills come out of it the day they arrive. The bank earns on that money; they don’t.',
          wealthy: 'Cash sits where it earns interest until the last possible moment. Bills are paid with 0% money first, then settled in full from savings on the due date.',
        },
        {
          kind: 'callout',
          tone: 'risk',
          title: 'The one rule that makes it arbitrage',
          text: 'The money you borrow must cost 0%. Card debt at 20–30% and savings at 4% is the reverse: a guaranteed loss of 16–26% a year. If you carry any balance today, paying it off IS your best “investment” — come back to this module after.',
        },
      ],
      takeaway: 'Arbitrage = borrow at 0%, earn on your own cash, pay back in full on time. Any interest charged and it stops being arbitrage.',
      quiz: [
        {
          q: 'You carry $3,000 on a card at 24% and have $3,000 in a 4% savings account. What’s the best move?',
          options: [
            'Keep both — the savings is earning interest',
            'Pay off the card with the savings',
            'Open a second savings account',
            'Pay only the minimum to keep cash available',
          ],
          answer: 1,
          explain: 'You’re paying 24% to earn 4% — losing about $600 a year. Paying it off is a guaranteed 24% return. (Keep a small cushion if that $3,000 is your only emergency money.)',
        },
      ],
    },

    // ───────────────────────────── 2
    {
      id: 'paycheck-hysa',
      title: 'The paycheck-to-HYSA system',
      minutes: 7,
      summary: 'Send your paycheck straight to high-yield savings, run your spending through cards, and pay the cards in full from savings on the due date.',
      blocks: [
        {
          kind: 'p',
          text: 'Most people’s money takes a detour through a checking account that pays close to nothing. This system cuts out the detour: your pay goes straight to where it earns, and it leaves only when a bill is actually due.',
        },
        {
          kind: 'steps',
          items: [
            'Open a high-yield savings account at an FDIC- or NCUA-insured bank or credit union. Compare current rates; they change.',
            'Change your direct deposit so most (or all) of each paycheck goes to the HYSA.',
            'Keep a small checking buffer — enough for anything that can’t go on a card (rent by ACH, a loan payment, cash needs). Move a set amount over each payday.',
            'Put every bill and purchase that a card can pay without a fee on a rewards card: groceries, gas, utilities, phone, insurance, subscriptions.',
            'Link the HYSA to each card and set autopay to the FULL statement balance, paid from the HYSA on the due date.',
            'Check once a week that your HYSA balance minus your card balances stays positive and above your emergency cushion.',
          ],
        },
        {
          kind: 'math',
          title: 'Example: $3,000 a month of spending on a 2% card, 4% savings',
          rows: [
            ['Average days each purchase floats (statement cycle + grace)', '~40 days'],
            ['Extra money sitting in savings on average', '≈ $3,945'],
            ['Interest on that float at 4%', '≈ $158 / yr'],
            ['Moving a $3,000 checking balance into the HYSA', '≈ $120 / yr'],
            ['Card rewards on $36,000 of spending at 2%', '$720 / yr'],
            ['Total vs. paying by debit from checking', '≈ $1,000 / yr'],
          ],
          note: '4% is an example rate. Savings rates move with the Federal Reserve. Rewards are the biggest piece; interest is the bonus.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Read your savings account’s fine print',
          text: 'Card autopay counts as a withdrawal from savings. The federal six-per-month limit was lifted in 2020, but some banks still cap or charge for savings withdrawals. Pick a bank that doesn’t, or keep autopay to one payment per card per month.',
        },
        {
          kind: 'callout',
          tone: 'risk',
          title: 'Your HYSA balance is not all yours',
          text: 'Part of that balance is already spent — it’s owed to the card. Your real number is savings minus card balances. And never let an autopay bounce: a returned payment brings fees and interest, and if it isn’t fixed quickly it becomes a late payment on your credit report.',
        },
        { kind: 'tool', toolId: 'float', text: 'Run your own spending, savings rate and rewards in the Float Calculator.' },
      ],
      takeaway: 'Paycheck → HYSA, spending → card, card → paid in full from the HYSA on the due date. Your money earns until the moment a bill is actually due.',
      quiz: [
        {
          q: 'Your HYSA shows $8,000 and your cards show $2,500 in statement balances due next week. How much can you actually spend?',
          options: ['$8,000', '$10,500', '$5,500, minus your emergency cushion', '$2,500'],
          answer: 2,
          explain: '$2,500 is already spent and owed. What’s truly yours is $8,000 − $2,500 = $5,500 — and your emergency cushion should stay untouched.',
        },
        {
          q: 'Which autopay setting does this system need on every card?',
          options: ['Minimum payment', 'Full statement balance, from the HYSA', 'A fixed $500', 'Current balance, every Friday'],
          answer: 1,
          explain: 'Full statement balance keeps every purchase at 0%. Paying from the HYSA means the money earns right up to the due date.',
        },
      ],
    },

    // ───────────────────────────── 3
    {
      id: 'zero-apr-arbitrage',
      title: 'Credit card arbitrage: 0% intro APR into savings',
      minutes: 7,
      summary: 'Use a card’s 0% intro period as a free loan, keep the cash earning, and pay it off before the promo ends.',
      blocks: [
        {
          kind: 'p',
          text: 'Some cards charge 0% on new purchases for 12–21 months. Instead of paying those purchases off each month, you can pay just the minimum, keep the rest of the money in savings or T-bills, and pay the whole balance off before the promo ends. The interest your cash earns in the meantime is the profit.',
        },
        {
          kind: 'steps',
          items: [
            'Only start if you’re in Stage 2 or 3: no carried balances, autopay on everything, a real cushion.',
            'Open a card with a true 0% intro APR on purchases (not a store card’s “no interest if paid in full” deal). Note the exact end date.',
            'Put your normal, budgeted spending on it. Spend nothing extra — the profit comes from the timing, not from buying more.',
            'Each month, move the money you would have paid into savings or a T-bill / CD that matures before the promo ends.',
            'Autopay at least the minimum every month from savings. Set a calendar reminder 60 days before the end date.',
            'Pay the full balance before the promo ends. Don’t start a new round until this one is paid off.',
          ],
        },
        {
          kind: 'math',
          title: '0% on purchases: $1,000 a month for 15 months, cash kept at 4%',
          rows: [
            ['Card balance when the promo ends', '$15,000 (a bit less after minimums)'],
            ['Interest earned on the growing savings balance', '≈ $400'],
            ['After 22% income tax', '≈ $312'],
          ],
          note: 'Same spending you’d do anyway. With T-bills instead of a HYSA, the interest is free of state income tax.',
        },
        {
          kind: 'math',
          title: 'Why balance transfers to yourself rarely pay',
          rows: [
            ['$10,000 moved to savings for 15 months at 4%', '≈ $500 interest'],
            ['After 22% tax', '≈ $390'],
            ['3% balance transfer fee', '−$300'],
            ['What’s left for 15 months of risk', '≈ $90'],
          ],
          note: 'The fee eats almost everything. Only worth a look with a 0% fee, and even then the risks below still apply.',
        },
        {
          kind: 'list',
          items: [
            'Your credit limit caps the plan. If the limit is $8,000, plan for less than that — never run a card near its limit.',
            'Utilization: a $15,000 balance on a new card pushes utilization up and can lower your score for months. Don’t do this within a year of applying for a mortgage or car loan.',
            'A late payment brings a fee, and a payment 60+ days late can end the 0% rate and trigger a penalty APR. Autopay the minimum.',
            'Deferred-interest offers (common on store cards) charge ALL the interest back to day one if a single dollar is left. Avoid them for this.',
            'Savings rates can fall during the promo. A CD or T-bill locks the rate until the payoff date.',
            'New card = a hard inquiry and a younger average account age. Small, but real.',
            'The whole plan fails if the cash gets spent. If the savings ever dips below the card balance, stop and pay the card down.',
          ],
        },
        { kind: 'tool', toolId: 'zero', text: 'Model a 0% promo or balance transfer — with fees and taxes — in the 0% APR Planner.' },
      ],
      takeaway: '0% purchase promos can earn a few hundred dollars on spending you’d do anyway. The profit is small; protect it with autopay, a locked rate and a payoff date.',
      quiz: [
        {
          q: 'A store card offers “no interest if paid in full in 12 months.” Why is it a bad arbitrage tool?',
          options: [
            'Store cards don’t report to credit bureaus',
            'It’s deferred interest: miss payoff by $1 and you owe all the interest from day one',
            'You can’t pay it from a savings account',
            'The rewards are too low',
          ],
          answer: 1,
          explain: 'Deferred interest isn’t really 0%. Any balance left at the end triggers interest on the original amount, back to the purchase date.',
        },
      ],
    },

    // ───────────────────────────── 4
    {
      id: 'arbitrage-system',
      title: 'Running it like a business: 10 minutes a month',
      minutes: 5,
      summary: 'The setup, the monthly check-in, and the red lines that tell you to stop.',
      blocks: [
        {
          kind: 'p',
          text: 'Arbitrage is boring on purpose. The money is made by a system that runs on autopilot and a short monthly check-in — not by watching rates every day.',
        },
        {
          kind: 'h',
          text: 'The setup',
        },
        {
          kind: 'list',
          items: [
            'HYSA = home base. Paychecks land here; card autopays pull from here.',
            'Checking = a small buffer for things cards can’t pay.',
            'One or two everyday rewards cards, on full-statement-balance autopay.',
            'Optional: one 0% promo card with a written payoff date, its cash in a CD or T-bill that matures before then.',
          ],
        },
        {
          kind: 'h',
          text: 'Monthly check-in',
        },
        {
          kind: 'steps',
          items: [
            'Savings minus all card balances: is it positive and above your emergency cushion?',
            'Did every autopay go through? Any fees or interest charged? (Interest should always be $0.)',
            'Any 0% promo ending in the next 60 days? Is its payoff cash ready?',
            'Is your savings rate still competitive? If not, consider moving.',
          ],
        },
        {
          kind: 'callout',
          tone: 'risk',
          title: 'Red lines: stop and simplify if any of these happen',
          text: 'You pay interest on any card. You miss a payment. Savings minus card balances goes negative. You notice you’re spending more because the money “is in savings.” Any one of these costs more than arbitrage will ever earn. Go back to debit and the Build the Floor stage until the habit is solid.',
        },
        {
          kind: 'callout',
          tone: 'example',
          title: 'Never arbitrage with these',
          text: 'Cash advances (fees plus interest from day one), buy-now-pay-later plans, personal loans, or any balance with an interest rate above 0%. If it costs money to borrow, it isn’t arbitrage.',
        },
      ],
      takeaway: 'Set it up once, check it monthly, and quit the moment it costs you anything. Small, steady, risk-free edges are how the wealthy compound.',
      quiz: [
        {
          q: 'Your monthly check shows $14 of interest on a card. What should you do?',
          options: [
            'Nothing — $14 is small',
            'Stop and find out why: fix autopay, pay the full balance, and pause any 0% plans until it’s back to $0',
            'Open another 0% card to cover it',
            'Move more money into savings to earn it back',
          ],
          answer: 1,
          explain: 'Any interest means the system broke — usually autopay set wrong or a missed payment. It also often means the grace period is gone until you pay in full.',
        },
      ],
    },
  ],
}
