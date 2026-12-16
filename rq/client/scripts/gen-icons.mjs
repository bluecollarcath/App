// Draws the sliced RQ mark into public/: favicon.svg, mark.svg, the PWA icons, and the share card (og.png).
// Run: node scripts/gen-icons.mjs  (needs Playwright + Chromium). Keep the paths in sync with src/components/Logo.tsx.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')

const PLUM = '#2a1a33', CREAM = '#f8f3e9', SAND = '#f1e9d8', TANG = '#d9521f'
// Same shapes as LETTERS, TOP_CLIP, BOTTOM_CLIP and SHIFT in Logo.tsx.
const LETTERS = 'M14 98 V8 H46 A22 22 0 0 1 46 52 H14 M38 52 L66 98 M88 8 H122 A10 10 0 0 1 132 18 V88 A10 10 0 0 1 122 98 H88 A10 10 0 0 1 78 88 V18 A10 10 0 0 1 88 8 Z M106 72 L140 106'
let clipN = 0
const lig = (ink) => {
  const n = ++clipN
  const g = `<path d="${LETTERS}" fill="none" stroke="${ink}" stroke-width="17" stroke-linejoin="miter" stroke-linecap="butt"/>`
  return `<defs><clipPath id="t${n}"><polygon points="-20,-20 170,-20 170,22 -20,82"/></clipPath><clipPath id="b${n}"><polygon points="-20,88 170,28 170,140 -20,140"/></clipPath></defs><g clip-path="url(#b${n})">${g}</g><g clip-path="url(#t${n})" transform="translate(7 -3)">${g}</g>`
}

const tile = (n) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 64 64"><rect width="64" height="64" fill="${PLUM}"/><g transform="translate(9 16.1) scale(0.295)">${lig(CREAM)}</g></svg>`

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${SAND}"/>
<rect y="400" width="1200" height="230" fill="${PLUM}"/>
<g transform="translate(90 86) scale(2)">${lig(PLUM)}</g>
<text x="90" y="485" font-family="Georgia, serif" font-size="58" font-weight="600" fill="${CREAM}">Say what you believe.</text>
<text x="90" y="558" font-family="Georgia, serif" font-size="58" font-style="italic" fill="${TANG}">Then hear the other side.</text>
</svg>`

writeFileSync('public/favicon.svg', tile(64))
writeFileSync('public/mark.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 156 124">${lig(PLUM)}</svg>`)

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
