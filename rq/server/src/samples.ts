// The same shape as Examination in examine.ts, written out so the website build can
// import this file without the server's dependencies.
type Examination = {
  otherSide: string
  assumptions: string[]
  whereItHolds: string
  sharperLine: string
  subject: string
}

// Three beliefs every new desk starts with, so RQ can be tried immediately.
// Their examinations are pre-written, so examining a sample is free and works
// even before the server has an Anthropic API key.
export const SAMPLES: { text: string; exam: Examination }[] = [
  {
    text: 'Working from home makes people less productive.',
    exam: {
      subject: 'Work',
      otherSide:
        'Several large studies find remote workers complete as much or more work, with fewer interruptions and no commute eating into the day. Where productivity drops, the cause is usually poor management or unclear goals, which follow people back into the office.',
      assumptions: [
        'Productivity is the same thing as visible activity.',
        'The office is a neutral baseline, not its own source of distraction.',
        'Every kind of work depends equally on being in the same room.',
        'The people you have watched are representative of everyone.',
      ],
      whereItHolds:
        'It holds for new hires who learn by watching, for work that depends on fast unplanned collaboration, and for people without a quiet place to work at home.',
      sharperLine:
        'Working from home costs some teams the quick, unplanned collaboration they depend on, especially for people still learning the job.',
    },
  },
  {
    text: 'You should never carry a balance on a credit card.',
    exam: {
      subject: 'Money',
      otherSide:
        'A 0% introductory offer can be cheaper than any other short-term borrowing, and in a real emergency a card balance can be the least bad option available. A rule with no exceptions can push someone toward payday loans or missed rent instead.',
      assumptions: [
        'Card interest is always the most expensive borrowing available.',
        'Everyone has savings that can cover surprises.',
        'Discipline is the only reason people carry balances.',
      ],
      whereItHolds:
        'It holds for everyday spending at standard rates, which is how most balances begin and how most card debt grows.',
      sharperLine:
        'Do not carry a balance at a standard card rate on everyday spending; use one only as a planned, short, low-cost bridge.',
    },
  },
  {
    text: 'Eight hours of sleep is what everyone needs.',
    exam: {
      subject: 'Health',
      otherSide:
        'Sleep need varies with age and between individuals; most adults fall somewhere between seven and nine hours, and some do well at the edges of that range. Fixating on a single number can itself make sleep worse.',
      assumptions: [
        'Sleep need is the same for every adult.',
        'Hours in bed equal hours asleep.',
        'Quality and timing matter less than quantity.',
      ],
      whereItHolds:
        'It holds as a reasonable default for many adults, and most people who sleep far less than seven hours are short of what they need.',
      sharperLine:
        'Most adults need seven to nine hours of good sleep, and consistently getting under seven is a warning sign.',
    },
  },
]
