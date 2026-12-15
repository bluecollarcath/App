// Draws the RQ ligature into public/: favicon.svg, mark.svg, the PWA icons, and the share card (og.png).
// Run: node scripts/gen-icons.mjs  (needs Playwright + Chromium). Keep the paths in sync with src/components/Logo.tsx.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')

const PLUM = '#2a1a33', CREAM = '#f8f3e9', SAND = '#f1e9d8', TANG = '#d9521f'
const lig = (ink, dot = TANG) =>
  `<g fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M16 12 V70"/><path d="M16 12 H36 C55 12 55 43 36 43 H16"/><ellipse cx="87" cy="40" rx="25" ry="28"/><path d="M31 43 C50 58 80 76 122 71"/></g><circle cx="129" cy="70" r="5.5" fill="${dot}"/>`

const tile = (n) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 64 64"><rect width="64" height="64" fill="${PLUM}"/><g transform="translate(3.5 15) scale(0.41)">${lig(CREAM)}</g></svg>`

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${SAND}"/>
<rect y="400" width="1200" height="230" fill="${PLUM}"/>
<g transform="translate(90 80) scale(2.6)">${lig(PLUM)}</g>
<text x="90" y="485" font-family="Georgia, serif" font-size="58" font-weight="600" fill="${CREAM}">Say what you believe.</text>
<text x="90" y="558" font-family="Georgia, serif" font-size="58" font-style="italic" fill="${TANG}">Then hear the other side.</text>
</svg>`

writeFileSync('public/favicon.svg', tile(64))
writeFileSync('public/mark.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 2 132 80">${lig(PLUM)}</svg>`)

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
