// Renders the PWA icons and the share card (og.png) from the RQ mark.
// Run: node scripts/gen-icons.mjs  (needs Playwright + Chromium)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { readFileSync } from 'node:fs'

const mark = (s) => `<g transform="translate(${s.x} ${s.y}) scale(${s.k})"><g fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="miter" stroke-linecap="square"><path d="M10 64 V6 H42 L52 16 V30 L42 40 H10 M34 40 L54 64"/><path d="M76 6 H104 L114 16 V54 L104 64 H76 L66 54 V16 Z"/><path d="M98 50 L118 70"/></g><rect x="-4" y="33" width="128" height="3.5" fill="#000"/></g>`

const icon = (n) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 64 64"><rect width="64" height="64" fill="#000"/>${mark({ x: 9, y: 18, k: 0.39 })}</svg>`

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0b0b0a"/>
<rect x="60" y="60" width="1080" height="510" fill="none" stroke="#2c2a27" stroke-width="2"/>
<rect x="60" y="60" width="10" height="510" fill="#e23b26"/>
<text x="110" y="118" font-family="Menlo, monospace" font-size="22" letter-spacing="4" fill="#e23b26">FILE 000 · RQ</text>
${mark({ x: 110, y: 170, k: 1.9 })}
<line x1="110" y1="370" x2="1090" y2="370" stroke="#2c2a27" stroke-width="2"/>
<text x="110" y="440" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="56" font-weight="700" fill="#ebe5d8">Put what you believe on the record.</text>
<text x="110" y="500" font-family="Menlo, monospace" font-size="22" letter-spacing="2" fill="#8d877c">AGAINST · ASSUMES · HOLDS WHERE · SHARPER LINE</text>
</svg>`

const browser = await chromium.launch()
const page = await browser.newPage()
async function render(svg, w, h, out) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`)
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: w, height: h } })
}
await render(icon(192), 192, 192, 'public/icons/icon-192.png')
await render(icon(512), 512, 512, 'public/icons/icon-512.png')
await render(icon(180), 180, 180, 'public/icons/apple-touch-icon.png')
await render(og, 1200, 630, 'public/og.png')
await browser.close()
console.log('icons written', readFileSync('public/og.png').length)
