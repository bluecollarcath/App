// The RQ mark: sharp, cut letters in one stroke weight, white on black,
// with a thin bar cutting across both letters and the Q's tail leaving the letter.
// To use your own artwork instead, replace public/mark.svg and set USE_FILE to true.
const USE_FILE = false

export function Mark({ size = 36, tile = true }: { size?: number; tile?: boolean }) {
  if (USE_FILE) return <img src="/mark.svg" width={size} height={size} alt="RQ" />
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RQ">
      {tile && <rect width="64" height="64" rx="12" fill="#000" stroke="#232b26" />}
      <MarkPaths x={6} y={16} scale={0.44} />
    </svg>
  )
}

export function MarkPaths({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="miter" strokeLinecap="square">
        <path d="M10 64 V6 H42 L52 16 V30 L42 40 H10 M34 40 L54 64" />
        <path d="M76 6 H104 L114 16 V54 L104 64 H76 L66 54 V16 Z" />
        <path d="M98 50 L118 70" />
      </g>
      {/* the cut */}
      <rect x="-4" y="33" width="128" height="3.5" fill="#000" />
    </g>
  )
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark size={34} />
      <span className="sr-only">RQ</span>
    </span>
  )
}
