// Renders the PWA icons and the share card (og.png) from the RQ mark.
// Run: node scripts/gen-icons.mjs  (needs Playwright + Chromium)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { readFileSync } from 'node:fs'

const mark = (s) => `<g transform="translate(${s.x} ${s.y}) scale(${s.k})"><g fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="miter" stroke-linecap="square"><path d="M10 64 V6 H42 L52 16 V30 L42 40 H10 M34 40 L54 64"/><path d="M76 6 H104 L114 16 V54 L104 64 H76 L66 54 V16 Z"/><path d="M98 50 L118 70"/></g><rect x="-4" y="33" width="128" height="3.5" fill="#000"/></g>`

const icon = (n) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 64 64"><rect width="64" height="64" fill="#000"/>${mark({ x: 9, y: 18, k: 0.39 })}</svg>`

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="g" cx="50%" cy="0%" r="70%"><stop offset="0" stop-color="#3ddc84" stop-opacity=".28"/><stop offset="1" stop-color="#050605" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="#050605"/><rect width="1200" height="630" fill="url(#g)"/>
${mark({ x: 420, y: 150, k: 3 })}
<text x="600" y="470" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="44" font-weight="600" fill="#ecefe9">Examine what you believe.</text>
<text x="600" y="520" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="26" fill="#8b958e">The other side, the assumptions, where it holds, and a sharper line.</text>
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
