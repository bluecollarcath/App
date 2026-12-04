import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// `--mode native` builds the copy that ships inside the iOS/Android apps (see capacitor.config.ts).
export default defineConfig(({ mode }) => {
  const native = mode === 'native'
  if (native) {
    const env = loadEnv(mode, process.cwd(), '')
    if (!/^https:\/\//.test(env.VITE_API_URL ?? ''))
      throw new Error('Native builds need VITE_API_URL=https://<your server> (in .env.native or the environment).')
  }
  return {
    // Kept apart from dist/ (the website build) so neither overwrites the other.
    build: native ? { outDir: 'dist-native' } : undefined,
    server: {
      proxy: {
        '/api': 'http://localhost:8787',
      },
    },
    plugins: [
      react(),
      // The store apps are already installed and offline-capable; a service worker would only get in the way.
      !native && VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.png', 'icons/*.png', 'brand/*.png'],
        manifest: {
          name: 'Ridges — Money Like the Wealthy',
          short_name: 'Ridges',
          description:
            'Learn how wealthy people actually use credit, other people’s money, and taxes — with the guardrails that keep you from getting burned.',
          theme_color: '#063a2c',
          background_color: '#f6f5f0',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          navigateFallbackDenylist: [/^\/api/],
        },
      }),
    ],
  }
})
