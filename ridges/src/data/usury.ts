import type { Module } from './types'

export const usuryModule: Module = {
  id: 'usury',
  title: 'Usury: When Borrowing Becomes a Trap',
  tagline: 'The 4,000-year fight over how much interest is too much — and how it still shaves people today.',
  risk: 'foundation',
  stage: 1,
  free: true,
  lessons: [
    {
      id: 'what-is-usury',
      title: 'What usury is, and why it was banned',
      minutes: 5,
      summary: 'For most of history, charging too much interest wasn’t just bad business. It was a crime and a sin.',
      blocks: [
        {
          kind: 'p',
          text: 'Usury means charging interest that is unfair or illegal — high enough to trap the borrower instead of helping them. In older usage it meant charging any interest at all. Societies have fought over where to draw that line for about 4,000 years.',
        },
        {
          kind: 'list',
          items: [
            'Ancient Babylon: the Code of Hammurabi (around 1750 BC) capped interest — commonly cited as about 33⅓% a year on loans of grain and 20% on silver.',
            'The Hebrew Bible forbids charging interest to a fellow member of the community who is in need (Exodus 22:25, Leviticus 25:35–37, Deuteronomy 23:19–20).',
            'Medieval Christianity treated usury as a serious sin; for centuries the Church banned lending at interest. Dante placed usurers in the seventh circle of Hell.',
            'Islam prohibits riba (interest). Islamic finance instead uses profit-sharing and lease-style arrangements so lender and borrower share risk.',
            'In America, the colonies and then the states passed usury laws capping interest rates — many of them around 6–10% for much of U.S. history.',
          ],
        },
        {
          kind: 'p',
          text: 'The reason these rules kept appearing is the same everywhere: people who borrow out of desperation can’t bargain. Without limits, the lender can set terms that keep the borrower paying forever — profiting from the borrower’s failure rather than their success.',
        },
        {
          kind: 'callout',
          tone: 'example',
          title: 'The real test',
          text: 'Healthy lending makes money when the borrower succeeds and repays. Usurious lending makes the most money when the borrower struggles — through rollovers, late fees and penalty rates. Ask which kind of lender you’re dealing with.',
        },
      ],
      takeaway: 'Usury is lending designed to profit from the borrower staying stuck. Nearly every civilization has tried to limit it.',
      quiz: [
        {
          q: 'What best describes a usurious loan?',
          options: [
            'Any loan with interest',
            'A loan priced so the lender profits most when the borrower stays stuck',
            'A mortgage',
            'A loan from a family member',
          ],
          answer: 1,
          explain: 'The defining feature is a structure that profits from the borrower failing to get free — rollovers, penalty rates and fees on top of extreme interest.',
        },
      ],
    },
    {
      id: 'how-30-percent-became-legal',
      title: 'How 30% credit cards became legal',
      minutes: 5,
      summary: 'Your state may have a usury law. Your credit card probably doesn’t have to follow it.',
      blocks: [
        {
          kind: 'p',
          text: 'If most states capped interest, how can a credit card charge 25–30%? The answer is a 1978 Supreme Court case and a few states that decided to change their laws.',
        },
        {
          kind: 'steps',
          items: [
            'Marquette National Bank v. First of Omaha (1978): the Supreme Court ruled that a national bank may charge the interest rate allowed in the state where it is based — even to customers in other states. This is called rate “exportation.”',
            'Around 1980–1981, South Dakota and Delaware removed or loosened their interest-rate caps to attract banks. Major card issuers moved their card operations there.',
            'From those states, banks could lend nationwide at rates that would be illegal for a local lender in many borrowers’ home states.',
            'Smiley v. Citibank (1996): the Supreme Court let banks export late fees and similar charges the same way.',
          ],
        },
        {
          kind: 'p',
          text: 'State usury laws still exist and still apply to many lenders — but banks, and some lenders that partner with banks, can often get around them. Some critics call those partnerships “rent-a-bank” arrangements, and states have challenged them in court.',
        },
        {
          kind: 'compare',
          typical: 'Assumes “if it were too expensive, it would be illegal,” and carries a 28% card balance for years.',
          wealthy: 'Knows the law permits very expensive credit, so treats high-interest debt as something to never hold — and uses cards only for the float and rewards.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'A legal cap you may be able to use',
          text: 'Federal credit unions are generally limited to 18% APR on most loans and cards. If you need to borrow, a credit union is often far cheaper than a bank card or a storefront lender.',
        },
      ],
      takeaway: 'Usury caps haven’t disappeared — banks found a legal route around them. Don’t assume “legal” means “fair.”',
      quiz: [
        {
          q: 'Why can a bank card charge 29% to someone in a state with a lower usury cap?',
          options: [
            'Usury laws were abolished nationwide',
            'National banks can “export” the interest rate allowed in their home state',
            'Credit cards don’t charge interest',
            'The borrower agreed to waive state law',
          ],
          answer: 1,
          explain: 'Since Marquette (1978), national banks can charge the rate permitted where they’re based — which is why card issuers moved to states like South Dakota and Delaware.',
        },
      ],
    },
    {
      id: 'modern-usury',
      title: 'Modern usury in disguise',
      minutes: 7,
      summary: 'Payday loans, title loans, rent-to-own, and “fees” that are really 300–400% interest.',
      blocks: [
        {
          kind: 'p',
          text: 'Today’s most expensive credit rarely says “interest rate.” It says “fee,” “tip,” “rental,” or “membership.” Convert it to an APR and the shaving becomes obvious.',
        },
        {
          kind: 'math',
          title: 'What the “small fee” really costs',
          rows: [
            ['Payday loan: $15 per $100 for two weeks', '≈ 391% APR'],
            ['Car title loan: 25% fee for one month', '≈ 300% APR'],
            ['“Expedite fee” of $5 on a $100 cash advance app, 7 days', '≈ 261% APR'],
            ['Credit card at 24%', '24% APR'],
            ['Federal credit union Payday Alternative Loan (PAL)', 'max 28% APR'],
          ],
          note: 'APR = (fee ÷ amount borrowed) × (365 ÷ days) × 100. The calculator below does it for you.',
        },
        {
          kind: 'list',
          items: [
            'Rollovers: can’t repay the payday loan in two weeks? Pay another fee to extend. The CFPB has found most payday loan fees come from borrowers stuck in long sequences of loans.',
            'Title loans: miss payments and you can lose the car you need to get to work.',
            'Rent-to-own: weekly payments that can add up to two or three times the item’s store price.',
            'Buy now, pay later: often 0% if every payment is on time — but late fees, and stacking several plans at once, can sink a budget.',
            'Cash advance apps with “tips” or “instant transfer” fees: small dollars, very high effective APRs when the advance is short.',
          ],
        },
        {
          kind: 'compare',
          typical: 'Pays 400% to borrow $300 because the fee “is only $45.”',
          wealthy: 'Never pays usurious rates — and is often on the other side of lending, earning interest through bank deposits, bonds and shares of financial companies.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Protections worth knowing',
          text: 'The Military Lending Act caps most consumer credit to active-duty servicemembers and their dependents at a 36% “all-in” APR. Many states cap payday loans or ban them outright. If a lender broke your state’s rules, the loan may be unenforceable — contact legal aid, your state attorney general, or file a complaint with the CFPB.',
        },
        { kind: 'tool', toolId: 'apr', text: 'Turn any fee into a true APR with the True APR calculator.' },
      ],
      takeaway: 'Any fee for borrowing is interest. Convert it to an APR — if it’s in the triple digits, walk away.',
      quiz: [
        {
          q: 'A lender charges $30 to borrow $200 for 14 days. Roughly what APR is that?',
          options: ['15%', '36%', 'About 390%', 'It’s a fee, not interest'],
          answer: 2,
          explain: '$30 ÷ $200 = 15% for 14 days. × (365 ÷ 14) ≈ 391% APR.',
        },
        {
          q: 'What’s the main way payday lenders make most of their money?',
          options: [
            'One-time loans repaid on time',
            'Borrowers who roll over or re-borrow repeatedly',
            'Credit card rewards',
            'Government grants',
          ],
          answer: 1,
          explain: 'Repeat borrowing is the business model — exactly the “profit from the borrower staying stuck” pattern that defines usury.',
        },
      ],
    },
    {
      id: 'escaping-usury',
      title: 'Escaping usurious debt',
      minutes: 5,
      summary: 'Cheaper replacements, negotiation, and where to get free help.',
      blocks: [
        {
          kind: 'p',
          text: 'If you’re already in a high-cost loan, the goal is to replace it with cheaper money as fast as possible and never roll it over again.',
        },
        {
          kind: 'steps',
          items: [
            'List every debt with its true APR (use the calculator). Attack the highest APR first.',
            'Replace it: a credit union PAL (capped at 28% APR), a credit union personal loan, or a 0% balance transfer if your credit allows.',
            'Ask the lender for an extended payment plan. Some states require payday lenders to offer one — and it usually stops new fees.',
            'Ask other creditors for a hardship plan to free up cash. Card issuers often lower rates temporarily if you ask.',
            'Get free help from a nonprofit credit counselor (look for NFCC membership). Avoid “debt settlement” companies that charge big upfront fees.',
            'Build even a $500 buffer afterward. Most payday borrowing starts with a small emergency.',
          ],
        },
        {
          kind: 'callout',
          tone: 'risk',
          title: 'Know your rights',
          text: 'Lenders and collectors can’t threaten arrest for an unpaid payday loan, and you can revoke permission for them to debit your bank account. If you’re harassed or a lender may be breaking state law, contact legal aid, your state attorney general, or the CFPB.',
        },
        { kind: 'tool', toolId: 'payoff', text: 'Once you’ve refinanced, map your payoff in the Debt Payoff tool.' },
      ],
      takeaway: 'Swap usurious debt for cheaper debt, stop the rollovers, and build a small buffer so it never happens again.',
      quiz: [
        {
          q: 'You owe a 390% payday loan. Which move helps most?',
          options: [
            'Roll it over one more time',
            'Replace it with a credit union PAL capped at 28% APR',
            'Take a title loan to pay it off',
            'Ignore it',
          ],
          answer: 1,
          explain: 'Replacing 390% money with 28% money stops the shaving immediately.',
        },
      ],
    },
  ],
}
