// Draws the RQ skate-style mark into public/: favicon.svg, mark.svg, the PWA icons, and the share card (og.png).
// Run: node scripts/gen-icons.mjs  (needs Playwright + Chromium). Keep the paths in sync with src/components/Logo.tsx.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')

const PLUM = '#2a1a33', CREAM = '#f8f3e9', SAND = '#f1e9d8', TANG = '#d9521f'
// Same polygons as STROKES and TAIL in Logo.tsx.
const STROKES = ['23.6,0.9 13,91.8 15,92.2 36.4,3.1', '12.3,16.5 71.3,7.9 68.7,-3.9 11.7,13.5', '63.3,-0.8 28.8,49.1 31.2,50.9 72.7,6.8', '25.3,44.9 61.2,93.5 62.8,92.5 34.7,39.1', '87.1,-1.1 77,71.6 81,72.4 98.9,1.1', '80.2,10.5 134.9,5.4 133.1,-5.4 79.8,7.5', '124.1,-1.1 116.5,63.7 119.5,64.3 135.9,1.1', '70.3,69 125,63.9 123,52.1 69.7,65']
const TAIL = '99.4,51.8 142.2,95.6 143.8,94.4 108.6,44.2'
const lig = (ink, dot = TANG) =>
  `<g fill="${ink}">${STROKES.map((p) => `<polygon points="${p}"/>`).join('')}</g><polygon points="${TAIL}" fill="${dot}"/>`

const tile = (n) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 64 64"><rect width="64" height="64" fill="${PLUM}"/><g transform="translate(4.5 16) scale(0.353)">${lig(CREAM)}</g></svg>`

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${SAND}"/>
<rect y="400" width="1200" height="230" fill="${PLUM}"/>
<g transform="translate(66 87) scale(2.4)">${lig(PLUM)}</g>
<text x="90" y="485" font-family="Georgia, serif" font-size="58" font-weight="600" fill="${CREAM}">Say what you believe.</text>
<text x="90" y="558" font-family="Georgia, serif" font-size="58" font-style="italic" fill="${TANG}">Then hear the other side.</text>
</svg>`

writeFileSync('public/favicon.svg', tile(64))
writeFileSync('public/mark.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 -7 136 104">${lig(PLUM)}</svg>`)

const browser = await chromium.launch()
const page = await browser.newPage()
async function render(svg, w, h, out) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`)
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: w, height: h } })
}
await render(tile(192), 192, 192, 'public/icons/icon-192.png')
await render(tile(512), 512, 512, 'public/icons/icon-512.png')
await render(tile(180), 180, 180, 'public/icons/apple-touch-icon.png')
await render(og, 1200, 630, 'public/og.png')
await browser.close()
console.log('icons written')
