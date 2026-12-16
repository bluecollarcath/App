import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// `vite build --mode site` builds the website version: a claude.ai artifact with no server
// (see src/lib/site.ts). It loads its files by relative path and has no service worker.
const siteHtml: Plugin = {
  name: 'rq-site-html',
  transformIndexHtml(html) {
    return html
      .replace(/<title>.*<\/title>/, `<title>RQ</title>
    <meta name="claude:search" content="RQ is a belief examiner. You write a belief in one sentence and get back the strongest case against it, the assumptions under it, where it holds, and a sharper line to use instead. Beliefs stay on a private desk with a score for how examined it is, a searchable repository, and credit plans. Warm sand pages with deep plum ink, like a debate hall." />`)
      .replace(/\s*<link rel="apple-touch-icon"[^>]*>/, '')
      .replace(/\s*<meta name="apple-mobile-web-app[^>]*>/g, '')
      .replace(/\s*<meta (property|name)="(og|twitter):[^>]*>/g, '')
  },
}

export default defineConfig(({ mode }) => {
  if (mode === 'site') {
    return {
      base: './',
      plugins: [react(), siteHtml],
      resolve: { alias: { '@revenuecat/purchases-js': new URL('./src/lib/revenuecat-stub.ts', import.meta.url).pathname } },
      build: { outDir: 'dist-site' },
    }
  }
  return {
    server: {
      proxy: {
        '/api': 'http://localhost:8788',
      },
    },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'icons/*.png', 'og.png'],
        manifest: {
          name: 'RQ — examine what you believe',
          short_name: 'RQ',
          description: 'Write a belief in one sentence. Get back the strongest case against it, its assumptions, where it holds, and a sharper line.',
          theme_color: '#2a1a33',
          background_color: '#f1e9d8',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/desk',
          scope: '/',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
          navigateFallbackDenylist: [/^\/api/],
        },
      }),
    ],
  }
})
