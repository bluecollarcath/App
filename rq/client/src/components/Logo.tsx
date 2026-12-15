// The RQ mark, drawn in a knife-cut skate style: every stroke is a single tapered
// wedge, leaning forward. The Q's tail is the accent colour.
// public/mark.svg and the app icons are drawn from the same polygons (scripts/gen-icons.mjs).

export const STROKES = [
  '23.6,0.9 13,91.8 15,92.2 36.4,3.1',
  '12.3,16.5 71.3,7.9 68.7,-3.9 11.7,13.5',
  '63.3,-0.8 28.8,49.1 31.2,50.9 72.7,6.8',
  '25.3,44.9 61.2,93.5 62.8,92.5 34.7,39.1',
  '87.1,-1.1 77,71.6 81,72.4 98.9,1.1',
  '80.2,10.5 134.9,5.4 133.1,-5.4 79.8,7.5',
  '124.1,-1.1 116.5,63.7 119.5,64.3 135.9,1.1',
  '70.3,69 125,63.9 123,52.1 69.7,65',
]
export const TAIL = '99.4,51.8 142.2,95.6 143.8,94.4 108.6,44.2'
export const VIEWBOX = '10 -7 136 104'

export function MarkPaths({ ink = '#2a1a33', dot = '#d9521f' }: { ink?: string; dot?: string }) {
  return (
    <>
      <g fill={ink}>
        {STROKES.map((p) => (
          <polygon key={p} points={p} />
        ))}
      </g>
      <polygon points={TAIL} fill={dot} />
    </>
  )
}

/** The wordmark on its own, sized by height. */
export function Mark({ height = 28, ink, dot }: { height?: number; ink?: string; dot?: string }) {
  return (
    <svg height={height} width={(height * 136) / 104} viewBox={VIEWBOX} role="img" aria-label="RQ">
      <MarkPaths ink={ink} dot={dot} />
    </svg>
  )
}

/** Square app-icon version: cream mark on plum. */
export function MarkTile({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RQ">
      <rect width="64" height="64" fill="#2a1a33" />
      <g transform="translate(4.5 16) scale(0.353)">
        <MarkPaths ink="#f8f3e9" />
      </g>
    </svg>
  )
}
