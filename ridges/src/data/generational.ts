import type { Lesson, Module } from './types'

const overview: Lesson = {
  id: 'generational-wealth',
  title: 'What generational wealth really is',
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
      kind: 'p',
      text: 'A will, up-to-date beneficiary designations, the right insurance, and (as assets grow) a trust. This is cheap and boring, and it’s exactly where most families fail. The next three lessons cover each piece.',
    },
    { kind: 'h', text: '4. Teach it' },
    {
      kind: 'list',
      items: [
        'Talk about money at home: what things cost, how interest works, why you use a card the way you do.',
        'Let kids earn, save and invest their own money — and make small mistakes while the stakes are small.',
        'Hold family money meetings as they get older. Heirs who understand the plan protect it; heirs who are surprised by it often spend it.',
        'The “Teaching kids about money” lesson breaks this down by age.',
      ],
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

const paperwork: Lesson = {
  id: 'wills-and-beneficiaries',
  title: 'Wills, beneficiaries & skipping probate',
  minutes: 7,
  free: true,
  summary: 'The handful of documents that decide who gets your money, who raises your kids, and who speaks for you.',
  blocks: [
    {
      kind: 'p',
      text: 'Most families don’t lose wealth to taxes. They lose it to missing paperwork: no will, an ex-spouse still listed as a beneficiary, a house stuck in court for a year. Wealthy families treat these documents as basic infrastructure. They cost little, and anyone can have them.',
    },
    {
      kind: 'callout',
      tone: 'risk',
      title: 'If you die without a will',
      text: 'Your state’s “intestacy” law decides who inherits, usually in a fixed order of relatives that may not match your wishes. Unmarried partners and stepchildren can get nothing. And if you have minor children, a court picks their guardian.',
    },
    { kind: 'h', text: 'The core documents' },
    {
      kind: 'list',
      items: [
        'Will: says who gets what, names an executor to settle things, and names guardians for minor children.',
        'Durable financial power of attorney: lets someone you trust manage your money if you can’t.',
        'Health care proxy and living will (advance directive): who makes medical decisions for you, and what you want.',
        'HIPAA authorization: lets your chosen people talk to your doctors.',
        'Letter of instruction (not legally binding): where accounts are, passwords, what bills to pay, your wishes for the funeral.',
      ],
    },
    { kind: 'h', text: 'Beneficiaries beat wills' },
    {
      kind: 'p',
      text: 'Retirement accounts, life insurance and annuities go to whoever is named on the beneficiary form, no matter what your will says. Bank and brokerage accounts can do the same with payable-on-death (POD) or transfer-on-death (TOD) designations, and many states allow a TOD deed for your home. Anything that passes this way skips probate.',
    },
    {
      kind: 'list',
      items: [
        'Always name a contingent (backup) beneficiary.',
        'Don’t name minor children directly: they can’t legally control the money, so a court may have to appoint someone. Name a trust, or a custodian under your state’s UTMA law, instead.',
        'Review every designation after marriage, divorce, a birth or a death.',
      ],
    },
    { kind: 'h', text: 'Why skip probate?' },
    {
      kind: 'p',
      text: 'Probate is the court process of settling an estate. It can take months to more than a year, can cost a few percent of the estate in legal and court fees, and is public record. Beneficiary designations, TOD/POD accounts and trusts let assets go straight to your heirs.',
    },
    {
      kind: 'compare',
      typical: 'Plans to “get around to a will someday” and hasn’t looked at a beneficiary form since their first job.',
      wealthy: 'Has a full set of documents, reviews them every few years, and keeps a letter of instruction so heirs aren’t left searching.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Cost',
      text: 'Online will services can cost under a couple of hundred dollars for simple situations. An estate-planning attorney costs more but is worth it if you have children from different relationships, a business, real estate in several states, or a family member with special needs.',
    },
  ],
  takeaway: 'A will names guardians; beneficiary forms move money. Get both right and your family avoids court, delay and fights.',
  quiz: [
    {
      q: 'You want your 8-year-old to inherit your life insurance. What’s the better beneficiary setup?',
      options: [
        'Name the child directly',
        'Name a trust or a UTMA custodian for the child',
        'Leave it blank so the will decides',
        'Name the child’s school',
      ],
      answer: 1,
      explain: 'Minors can’t control the money themselves. Naming a trust or custodian avoids a court-appointed guardian and puts someone you chose in charge.',
    },
    {
      q: 'Which of these usually skips probate?',
      options: ['Assets left by a will', 'An account with a transfer-on-death beneficiary', 'Property of someone who died without a will', 'All of them'],
      answer: 1,
      explain: 'TOD/POD accounts, beneficiary-designated retirement accounts and trust assets pass outside probate.',
    },
  ],
}

const trusts: Lesson = {
  id: 'trusts-explained',
  title: 'Trusts, explained',
  minutes: 7,
  summary: 'Revocable vs. irrevocable, what a trust can actually do, and the mistake that makes many trusts worthless.',
  blocks: [
    {
      kind: 'p',
      text: 'A trust is a legal arrangement where one person (the trustee) holds and manages assets for someone else (the beneficiaries), following written rules you set. Wealthy families use trusts to control how and when money is handed down, long after they’re gone.',
    },
    {
      kind: 'math',
      title: 'Revocable vs. irrevocable',
      rows: [
        ['Revocable living trust', 'You control it and can change it any time'],
        ['  Avoids probate, keeps things private', 'Yes'],
        ['  Cuts estate taxes or protects from creditors', 'No — it’s still your money'],
        ['Irrevocable trust', 'Generally can’t be changed once set up'],
        ['  Can remove assets from your taxable estate', 'Often yes'],
        ['  Can protect assets from creditors', 'Often yes, within limits'],
      ],
    },
    { kind: 'h', text: 'What trusts can do' },
    {
      kind: 'list',
      items: [
        'Control timing: release money at ages like 25, 30 and 35 instead of all at 18.',
        'Incentives: match what a beneficiary earns, or pay for education and a first home.',
        'Spendthrift clause: keeps a beneficiary’s creditors (or a divorcing spouse, in many cases) from reaching money still in the trust.',
        'Special needs trust: provides for a disabled family member without disqualifying them from benefits like SSI or Medicaid.',
        'Blended families: support a surviving spouse for life, then pass what’s left to your children.',
        'For the very wealthy: irrevocable life insurance trusts (ILITs) and dynasty trusts that hold wealth for several generations.',
      ],
    },
    {
      kind: 'callout',
      tone: 'risk',
      title: 'The #1 trust mistake: never funding it',
      text: 'A trust only controls assets that are actually titled in its name. Many people pay for a trust and never retitle their house or accounts into it, so everything goes through probate anyway. After signing, re-deed the home and retitle or re-designate accounts, and use a “pour-over will” to catch anything you missed.',
    },
    { kind: 'h', text: 'Choosing a trustee' },
    {
      kind: 'p',
      text: 'Pick someone organized, honest, and willing to say no to family. Many families name a trusted relative together with a professional or corporate trustee for larger trusts. Always name a successor trustee.',
    },
    {
      kind: 'compare',
      typical: 'Leaves a lump sum to an 18-year-old, who often spends it within a few years.',
      wealthy: 'Uses a trust that pays for education and a home, releases money in stages, and protects it from creditors and bad decisions.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Watch out for “trust mills”',
      text: 'The FTC has warned about free seminars and door-to-door sellers pushing overpriced living-trust packages, sometimes as a way to sell annuities. Work with a licensed estate-planning attorney in your state.',
    },
  ],
  takeaway: 'A revocable trust avoids probate; an irrevocable trust can also save taxes and protect assets. Either way, it only works if you move assets into it.',
  quiz: [
    {
      q: 'You signed a revocable living trust but never retitled your house. What happens to the house at your death?',
      options: [
        'It passes through the trust automatically',
        'It likely goes through probate, because the trust doesn’t own it',
        'The state takes it',
        'It’s tax-free',
      ],
      answer: 1,
      explain: 'A trust controls only what it owns. An unfunded trust doesn’t avoid probate for that asset.',
    },
    {
      q: 'Which trust is designed to support a disabled family member without cutting off their government benefits?',
      options: ['Dynasty trust', 'Special needs trust', 'Revocable living trust', 'Spendthrift card'],
      answer: 1,
      explain: 'A properly drafted special needs trust supplements benefits instead of replacing them.',
    },
  ],
}

const insurance: Lesson = {
  id: 'life-insurance',
  title: 'Life insurance: term vs. permanent',
  minutes: 7,
  summary: 'How much you need, why most families should buy term, and when the wealthy use permanent policies.',
  blocks: [
    {
      kind: 'p',
      text: 'If anyone depends on your income, your death is the single biggest threat to their financial future. Life insurance turns that risk into a fixed, small monthly cost. The death benefit is generally income-tax-free to your beneficiaries.',
    },
    { kind: 'h', text: 'How much? The DIME method' },
    {
      kind: 'math',
      title: 'Add up:',
      rows: [
        ['D — Debts', 'Car loans, cards, other debts'],
        ['I — Income', 'Your income × years your family would need it'],
        ['M — Mortgage', 'The remaining balance'],
        ['E — Education', 'What you want to cover for each child'],
        ['Subtract', 'Savings and existing coverage'],
      ],
      note: 'A common shortcut is 10–12× annual income. DIME is more precise.',
    },
    {
      kind: 'math',
      title: 'Term vs. permanent',
      rows: [
        ['Term (10, 20, 30 years)', 'Pure protection, lowest cost'],
        ['Permanent (whole, universal)', 'Lifelong coverage plus a cash value'],
        ['Cost for the same death benefit', 'Permanent is often many times more'],
        ['Best for most families', 'Term, sized to cover the years kids depend on you'],
      ],
    },
    {
      kind: 'p',
      text: '“Buy term and invest the difference” is the standard advice for good reason: the cash value inside permanent policies usually grows slowly, comes with high fees, and agents often earn a large share of the first year’s premium as commission.',
    },
    { kind: 'h', text: 'When the wealthy use permanent insurance' },
    {
      kind: 'list',
      items: [
        'Estate liquidity: cash for heirs to pay estate taxes or buy out siblings without selling the family business or land.',
        'Held in an irrevocable life insurance trust (ILIT) so the payout stays outside the taxable estate.',
        'Funding a business buy-sell agreement, or a special needs trust that must last a lifetime.',
        'After maxing out every other tax-advantaged account.',
      ],
    },
    {
      kind: 'callout',
      tone: 'risk',
      title: 'Be skeptical of sales pitches',
      text: '“Be your own bank,” “infinite banking,” and indexed universal life sold as a retirement plan are common pitches. They can work in narrow situations, but they are complex and expensive, and policies can lapse if funded poorly. Get a second opinion from a fee-only fiduciary advisor who doesn’t earn commissions.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Ladder it',
      text: 'Instead of one big policy, buy two or three term policies that end at different times, for example as the mortgage shrinks and kids finish school. You pay for coverage only while you need it.',
    },
  ],
  takeaway: 'Buy enough term coverage to carry your family through the years they depend on you. Permanent insurance is a specialized estate tool, not a savings account.',
  quiz: [
    {
      q: 'A 32-year-old parent with two young kids and a mortgage wants maximum protection for the money. What usually fits best?',
      options: ['A small whole life policy', 'A 20–30 year term policy sized with DIME', 'No insurance', 'An annuity'],
      answer: 1,
      explain: 'Term gives the most death benefit per dollar during the years the family depends on that income.',
    },
  ],
}

const kidsAccounts: Lesson = {
  id: 'head-start-accounts',
  title: 'Head-start accounts for kids',
  minutes: 7,
  summary: '529s, custodial Roth IRAs, UTMA accounts and the new “Trump Accounts”, and what $100 a month from birth can become.',
  blocks: [
    {
      kind: 'p',
      text: 'The biggest advantage you can give a child is time. Money invested at birth has decades to compound, and the earlier it starts, the less it takes.',
    },
    {
      kind: 'math',
      title: '$100 a month from birth, at an assumed 7% a year',
      rows: [
        ['You contribute by age 18', '$21,600'],
        ['Account value at 18', '≈ $43,000'],
        ['Left untouched until 65', '≈ $1.1 million'],
        ['…in today’s dollars (3% inflation)', '≈ $167,000'],
      ],
      note: 'Illustration only. Returns aren’t guaranteed.',
    },
    { kind: 'tool', toolId: 'headstart', text: 'Try your own numbers in the Head Start calculator.' },
    { kind: 'h', text: 'The accounts' },
    {
      kind: 'list',
      items: [
        '529 plan: tax-free growth when used for qualified education, including college and some K–12 tuition and apprenticeships. Many states give a deduction. Since 2024, up to $35,000 of unused money can roll into the child’s Roth IRA over time, if the account is at least 15 years old (other rules apply).',
        'Custodial Roth IRA: for a child with real earned income (babysitting, lawn mowing, a family business). Contributions can go up to what they earned that year, within the annual limit. Decades of tax-free growth.',
        'UTMA/UGMA custodial account: a regular investment account for a minor. Flexible, but it becomes the child’s money outright at 18–21 depending on the state, and it counts heavily against financial aid.',
        '“Trump Accounts” (created by 2025 law): IRA-style accounts for children. Many children born 2025–2028 can get a one-time $1,000 federal deposit, and families and employers can add to them. Rules are new; check current details.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The financial-aid angle',
      text: 'A 529 owned by a parent counts lightly in federal aid formulas. Money in the child’s own name (UTMA) counts much more heavily. Retirement accounts, including the child’s Roth IRA, generally don’t count as assets at all.',
    },
    { kind: 'h', text: 'Moves wealthy families use' },
    {
      kind: 'list',
      items: [
        'Grandparents “superfund” a 529, using a special election to spread five years of annual gift exclusions over one big gift.',
        'Business owners hire their kids for real work at fair pay, funding a custodial Roth. Kids under 18 working for a parent’s sole proprietorship are generally exempt from Social Security and Medicare tax, and income up to the standard deduction is usually tax-free to them. Keep timesheets.',
        'Birthday and holiday money goes into the account, with the child watching it grow.',
      ],
    },
  ],
  takeaway: 'Start early, use the account that fits the goal (529 for school, Roth for life), and let compounding do the heavy lifting.',
  quiz: [
    {
      q: 'Your 15-year-old earned $3,000 mowing lawns this year. How much can go into a custodial Roth IRA for them?',
      options: ['$0, kids can’t have IRAs', 'Up to $3,000', 'Unlimited', 'Only $500'],
      answer: 1,
      explain: 'Roth contributions are capped at earned income for the year (and the annual IRA limit). Anyone can give them the money to contribute.',
    },
    {
      q: 'Which account counts most heavily against need-based college aid?',
      options: ['Parent-owned 529', 'Child’s Roth IRA', 'UTMA account in the child’s name', 'Parent’s 401(k)'],
      answer: 2,
      explain: 'Assets in the student’s own name are assessed at a much higher rate than parental assets.',
    },
  ],
}

const teaching: Lesson = {
  id: 'teaching-kids-money',
  title: 'Teaching kids about money, by age',
  minutes: 6,
  summary: 'The pillar that keeps wealth in a family, broken down from preschool to young adult.',
  blocks: [
    {
      kind: 'p',
      text: 'Research for the UK’s Money Advice Service by the University of Cambridge suggested that many core money habits are formed by around age 7. Wealthy families start early and talk about money openly. Most families don’t talk about it at all.',
    },
    { kind: 'h', text: 'Ages 3–6: money is real and limited' },
    {
      kind: 'list',
      items: [
        'Use cash and clear jars: Spend, Save, Give.',
        'Let them pay at the store and wait for something they want.',
        'Talk out loud about choices: “We’re not buying that today because we’re saving for the trip.”',
      ],
    },
    { kind: 'h', text: 'Ages 7–12: earning, saving and interest' },
    {
      kind: 'list',
      items: [
        'An allowance tied to extra jobs, so effort connects to money.',
        'Pay “parent interest”: match 10–50% of what they save each month so they feel compounding.',
        'Let them make small mistakes, like spending everything on day one, and live with the result.',
        'Compare prices together and show them a receipt.',
      ],
    },
    { kind: 'h', text: 'Ages 13–17: real accounts, real decisions' },
    {
      kind: 'list',
      items: [
        'A checking account with a debit card, and a budget for clothes or phone costs they manage themselves.',
        'A first job, and a custodial Roth IRA funded with part of what they earn (you can match it).',
        'Add them as an authorized user on an old, well-managed card, and show them the statement and autopay.',
        'Show them how a credit card float and rewards work, and how much 24% interest costs.',
        'Let them pick a few index funds and watch them go up and down.',
      ],
    },
    { kind: 'h', text: '18 and up: the handoff' },
    {
      kind: 'list',
      items: [
        'Their own credit card on autopay for the full statement balance.',
        'Family money meetings: what the family owns, the estate plan, and the values behind it.',
        'Gradual responsibility, such as helping manage a rental or a piece of the family portfolio.',
        'Give them this app.',
      ],
    },
    {
      kind: 'compare',
      typical: '“We don’t talk about money.” Kids learn about credit from the first card offer they get in the mail.',
      wealthy: 'Kids grow up hearing how money decisions are made, practicing with small sums, and understanding the family plan before they inherit any of it.',
    },
  ],
  takeaway: 'Start before age 7, let kids practice with real money and small mistakes, and bring them into the family plan before they inherit it.',
  quiz: [
    {
      q: 'Your 10-year-old saved $40. What’s a good way to teach compounding?',
      options: ['Spend it for them', 'Match part of what they save, like “parent interest”', 'Take it to keep it safe', 'Tell them saving doesn’t matter at their age'],
      answer: 1,
      explain: 'A small match makes the reward for saving visible and immediate.',
    },
  ],
}

const property: Lesson = {
  id: 'family-home-and-business',
  title: 'Passing down a home or business',
  minutes: 7,
  summary: 'Heirs’ property, sibling co-ownership, and succession plans that keep family assets in the family.',
  blocks: [
    {
      kind: 'p',
      text: 'For many families, the home or a small business is the biggest asset they’ll ever pass down. They’re also the hardest to pass down well: you can’t split a house in thirds, and a business needs someone who can run it.',
    },
    { kind: 'h', text: 'The heirs’ property trap' },
    {
      kind: 'p',
      text: 'When someone dies without a will and the property isn’t transferred properly, every heir can inherit a fractional share. After a few generations, dozens of relatives may co-own one house or farm. Any one of them, or an investor who buys a single share, can ask a court to force a sale, often below market value. This “heirs’ property” problem has been a major cause of land loss for Black families in the South and for many rural families.',
    },
    {
      kind: 'list',
      items: [
        'Prevent it: a will, a TOD deed where allowed, or a trust that holds the property.',
        'Already in it: get the title cleared with the help of legal aid or a heirs’-property assistance program.',
        'Many states have adopted the Uniform Partition of Heirs Property Act, which gives co-owners more protection before a forced sale.',
      ],
    },
    { kind: 'h', text: 'Leaving a home to several children' },
    {
      kind: 'list',
      items: [
        'Decide in advance: will one child buy out the others, or will it be sold and split?',
        'Life insurance can give the other siblings an equal share while one keeps the house.',
        'Leaving it through a trust or an LLC with written rules (who lives there, who pays taxes and repairs, how to exit) prevents fights.',
        'Inherited homes generally get a step-up in basis, so selling soon after death often means little or no capital gains tax.',
      ],
    },
    { kind: 'h', text: 'Family business succession' },
    {
      kind: 'list',
      items: [
        'Choose and train a successor years before you step back, and write the plan down.',
        'A buy-sell agreement sets the price and terms if an owner dies, becomes disabled or leaves. It’s often funded with life insurance.',
        'Key-person insurance covers the business if someone essential dies.',
        'Treat children fairly, not necessarily equally: the child running the business may get the business, while others get other assets or insurance.',
        'Get a business valuation and talk to an estate-planning attorney and a CPA. The transfer has tax consequences either way.',
      ],
    },
    {
      kind: 'compare',
      typical: 'Assumes the kids will “work it out,” leaving a house co-owned by siblings who disagree, or a business nobody can run.',
      wealthy: 'Writes down who gets what and how decisions are made, funds buyouts with insurance, and transfers ownership while still alive to guide it.',
    },
  ],
  takeaway: 'Never let property pass without paperwork. Decide in advance who keeps what, and use insurance to make the shares fair.',
  quiz: [
    {
      q: 'What is “heirs’ property”?',
      options: [
        'Property held in a trust',
        'Land or a home inherited without a will or clear title, so many relatives co-own fractional shares',
        'A house bought by a child',
        'A type of mortgage',
      ],
      answer: 1,
      explain: 'Fractional co-ownership makes the property vulnerable to forced sales and blocks loans and repairs.',
    },
  ],
}

export const generationalModule: Module = {
  id: 'generational',
  title: 'Generational Wealth',
  tagline: 'Pass down money, property and know-how, and break the “three generations” curse.',
  risk: 'foundation',
  stage: 2,
  lessons: [overview, paperwork, trusts, insurance, kidsAccounts, teaching, property],
}
