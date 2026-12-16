import { useId } from 'react'

// The RQ mark: a heavy R and Q cut by one diagonal slice, with the top half pushed along the cut,
// as if the belief has been opened up. One colour.
// public/mark.svg and the app icons are drawn from the same shapes (scripts/gen-icons.mjs).

export const LETTERS =
  'M14 98 V8 H46 A22 22 0 0 1 46 52 H14 M38 52 L66 98 ' +
  'M88 8 H122 A10 10 0 0 1 132 18 V88 A10 10 0 0 1 122 98 H88 A10 10 0 0 1 78 88 V18 A10 10 0 0 1 88 8 Z M106 72 L140 106'
export const TOP_CLIP = '-20,-20 170,-20 170,22 -20,82'
export const BOTTOM_CLIP = '-20,88 170,28 170,140 -20,140'
export const SHIFT = 'translate(7 -3)'
export const VIEWBOX = '0 -8 156 124'

export function MarkPaths({ ink = '#2a1a33' }: { ink?: string }) {
  const id = useId().replace(/:/g, '')
  const letters = (
    <path d={LETTERS} fill="none" stroke={ink} strokeWidth="17" strokeLinejoin="miter" strokeLinecap="butt" />
  )
  return (
    <>
      <defs>
        <clipPath id={`${id}t`}>
          <polygon points={TOP_CLIP} />
        </clipPath>
        <clipPath id={`${id}b`}>
          <polygon points={BOTTOM_CLIP} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}b)`}>{letters}</g>
      <g clipPath={`url(#${id}t)`} transform={SHIFT}>
        {letters}
      </g>
    </>
  )
}

/** The wordmark on its own, sized by height. */
export function Mark({ height = 28, ink }: { height?: number; ink?: string }) {
  return (
    <svg height={height} width={(height * 156) / 124} viewBox={VIEWBOX} role="img" aria-label="RQ">
      <MarkPaths ink={ink} />
    </svg>
  )
}

/** Square app-icon version: cream mark on plum. */
export function MarkTile({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RQ">
      <rect width="64" height="64" fill="#2a1a33" />
      <g transform="translate(9 16.1) scale(0.295)">
        <MarkPaths ink="#f8f3e9" />
      </g>
    </svg>
  )
}
