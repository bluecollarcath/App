// The RQ ligature: the R's leg sweeps down and becomes the Q's tail, ending in a
// full stop, because every belief on RQ is one sentence.
// public/mark.svg and the app icons are drawn from the same paths (scripts/gen-icons.mjs).

export const LEG = 'M31 43 C50 58 80 76 122 71'

export function LigaturePaths({ ink = '#2a1a33', dot = '#d9521f' }: { ink?: string; dot?: string }) {
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 12 V70" />
        <path d="M16 12 H36 C55 12 55 43 36 43 H16" />
        <ellipse cx="87" cy="40" rx="25" ry="28" />
        <path d={LEG} />
      </g>
      <circle cx="129" cy="70" r="5.5" fill={dot} />
    </>
  )
}

/** The wordmark on its own, sized by height. */
export function Mark({ height = 28, ink, dot }: { height?: number; ink?: string; dot?: string }) {
  return (
    <svg height={height} width={(height * 140) / 84} viewBox="4 2 132 80" role="img" aria-label="RQ">
      <LigaturePaths ink={ink} dot={dot} />
    </svg>
  )
}

/** Square app-icon version: cream mark on plum. */
export function MarkTile({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RQ">
      <rect width="64" height="64" fill="#2a1a33" />
      <g transform="translate(3.5 15) scale(0.41)">
        <LigaturePaths ink="#f8f3e9" />
      </g>
    </svg>
  )
}
