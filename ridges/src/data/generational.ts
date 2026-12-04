import type { Lesson } from './types'

export const generationalWealthLesson: Lesson = {
  id: 'generational-wealth',
  title: 'Building generational wealth',
  minutes: 8,
  summary: 'How wealthy families pass down money, assets and know-how — and why most fortunes still disappear by the third generation.',
  blocks: [
    {
      kind: 'p',
      text: 'Generational wealth is money, assets and know-how that outlive you and give your children a head start instead of a debt. It isn’t only for the rich. A paid-off home, a funded retirement account with the right beneficiary, a small family business, or simply kids who know how money works — each one changes where the next generation starts.',
    },
    {
      kind: 'compare',
      typical: 'Leaves whatever happens to be left, with no will, outdated beneficiaries, and children who never talked about money at home.',
      wealthy: 'Plans the handoff decades early: owns assets that grow, structures them to pass efficiently, and trains the next generation to manage them.',
    },
    {
      kind: 'callout',
      tone: 'example',
      title: '“Shirtsleeves to shirtsleeves in three generations”',
      text: 'An old saying, with versions in many languages: the first generation builds, the second maintains, the third spends it. An often-cited estimate says about 70% of wealthy families lose their wealth by the second generation and 90% by the third. The usual cause isn’t taxes or bad markets — it’s heirs who were never taught and families who never planned.',
    },
    {
      kind: 'p',
      text: 'Wealthy families build on four pillars. You can use every one of them at any income.',
    },
    { kind: 'h', text: '1. Own things that grow and pay' },
    {
      kind: 'math',
      title: 'Generational assets vs. not',
      rows: [
        ['Broad index funds held for decades', 'Growth that compounds across lifetimes'],
        ['A home or rental property', 'Equity, and shelter the family can use'],
        ['A business', 'Income, jobs for family, something to hand down'],
        ['Cash and cars', 'Not generational assets — they lose value'],
      ],
    },
    { kind: 'h', text: '2. Pass it on efficiently' },
    {
      kind: 'list',
      items: [
        'Step-up in basis: heirs who inherit appreciated assets (stocks, real estate) generally get the cost basis reset to the value at death, so the lifetime gain can escape capital gains tax. That’s why the wealthy often hold appreciated assets until death rather than selling them late in life.',
        'Gifting has a catch: give appreciated stock while you’re alive and the recipient takes over your original, low cost basis. Cash or low-gain assets are often better gifts; highly appreciated assets are often better inherited.',
        'The annual gift exclusion (about $19,000 per recipient per year in recent years, adjusted for inflation) lets you give that much to anyone without even filing a gift tax return.',
        'Federal estate tax only applies to very large estates — the exemption is around $15 million per person as of 2026. Some states have their own estate or inheritance taxes with much lower thresholds, so check yours.',
        'Inherited IRAs and 401(k)s: most non-spouse heirs must empty them within 10 years, paying income tax on traditional (pre-tax) accounts. Roth accounts pass to heirs tax-free, which makes Roth money especially valuable to leave behind.',
      ],
    },
    { kind: 'h', text: '3. Protect it with paperwork' },
    {
      kind: 'list',
      items: [
        'A will, naming guardians for minor children. Without one, state law decides who gets your assets and who raises your kids.',
        'Beneficiary designations on every retirement account and life insurance policy. These override your will — an ex-spouse still listed on a 401(k) can inherit it.',
        'Transfer-on-death (TOD) and payable-on-death (POD) designations on brokerage and bank accounts, and (in many states) a TOD deed for your home, to skip probate.',
        'A revocable living trust if you own real estate, have minor children or want control over when heirs receive money. It avoids probate and keeps things private; on its own it doesn’t cut taxes.',
        'Term life insurance while anyone depends on your income. It’s cheap, and it can turn your death from a financial disaster into a fully funded future for your kids.',
        'Powers of attorney (financial and health care), so someone you trust can act if you can’t.',
      ],
    },
    { kind: 'h', text: '4. Teach it' },
    {
      kind: 'list',
      items: [
        'Talk about money at home: what things cost, how interest works, why you use a card the way you do.',
        'Let kids earn, save and invest their own money — and make small mistakes while the stakes are small.',
        'Add them as authorized users on an old, well-managed card so they start adulthood with credit history (see the credit score module).',
        'Hold family money meetings as they get older. Heirs who understand the plan protect it; heirs who are surprised by it often spend it.',
      ],
    },
    {
      kind: 'math',
      title: 'Accounts that give kids a head start',
      rows: [
        ['Custodial Roth IRA', 'Kids with earned income can contribute up to what they earn (within the annual limit); growth is tax-free for decades'],
        ['529 plan', 'Tax-free growth for education; since 2024, up to $35,000 of unused funds can roll into the child’s Roth IRA (rules apply)'],
        ['Custodial brokerage (UTMA/UGMA)', 'Flexible, but becomes the child’s money outright at 18–21 depending on the state'],
        ['“Trump Accounts” (2025 law)', 'New accounts for children, with a one-time $1,000 federal deposit for many born 2025–2028 — check current rules'],
      ],
      note: 'Contribution limits and rules change; confirm current IRS figures before contributing.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The family-business move',
      text: 'If you own a real business, you can pay your children reasonable wages for real work. That income can be largely tax-free for them up to the standard deduction, it can fund a custodial Roth IRA, and kids under 18 working for a parent’s sole proprietorship are generally exempt from Social Security and Medicare tax. The work and pay must be genuine and documented.',
    },
    {
      kind: 'callout',
      tone: 'risk',
      title: 'Don’t trade your future for theirs',
      text: 'Fund your own retirement first. Your kids can borrow for college; nobody lends for retirement. A parent who is financially secure in old age is itself a gift to the next generation.',
    },
    { kind: 'h', text: 'Start this year' },
    {
      kind: 'steps',
      items: [
        'Make a will and name guardians. Online tools or a local attorney can do this affordably.',
        'Check every beneficiary designation — retirement accounts, life insurance, bank and brokerage accounts.',
        'Get term life insurance if anyone depends on your income.',
        'Open one growth account for each child (529, custodial Roth IRA if they earn, or custodial brokerage) and automate even a small monthly amount.',
        'Have one money conversation with your kids this month.',
        'Once your assets grow, meet with an estate-planning attorney about a trust.',
      ],
    },
  ],
  takeaway: 'Generational wealth is assets that grow, passed down efficiently, protected by paperwork, and handed to heirs who were taught how to keep it.',
  quiz: [
    {
      q: 'You hold stock bought for $10,000 that’s now worth $100,000. For tax purposes, what usually benefits your child most?',
      options: [
        'Sell it now and give them the cash',
        'Gift the stock to them today',
        'Leave it to them at death, so the cost basis steps up to $100,000',
        'It makes no difference',
      ],
      answer: 2,
      explain: 'Inherited assets generally get a step-up in basis, erasing the $90,000 gain. A lifetime gift carries over your $10,000 basis, and selling triggers tax now.',
    },
    {
      q: 'Your will leaves everything to your spouse, but your 401(k) beneficiary is still your ex. Who usually gets the 401(k)?',
      options: ['Your spouse, because of the will', 'Your ex, because beneficiary designations override the will', 'The state', 'It’s split evenly'],
      answer: 1,
      explain: 'Retirement accounts and life insurance pass by beneficiary designation, not by will. Review them after every major life event.',
    },
    {
      q: 'According to the “three generations” saying, what most often destroys family wealth?',
      options: ['Estate taxes', 'Stock market crashes', 'Heirs who were never taught and families that never planned', 'Inflation'],
      answer: 2,
      explain: 'Planning and teaching are what keep wealth in a family. That pillar costs nothing.',
    },
  ],
}
