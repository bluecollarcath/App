import express, { type Express } from 'express'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Serve the built app from `ridges/dist` (or STATIC_DIR) when it exists, with a fallback to
 * index.html for client-side routes like /lesson/x. Does nothing in development, where Vite serves it.
 */
export function serveApp(app: Express) {
  const dir = path.resolve(process.env.STATIC_DIR || path.join(__dirname, '..', '..', 'dist'))
  const index = path.join(dir, 'index.html')
  if (!existsSync(index)) return

  app.use(
    express.static(dir, {
      index: false,
      setHeaders(res, file) {
        // Vite fingerprints files in assets/, so they can be cached for good; everything else
        // (index.html, the service worker, the manifest) must be rechecked so updates reach users.
        if (file.startsWith(path.join(dir, 'assets') + path.sep)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        } else {
          res.setHeader('Cache-Control', 'no-cache')
        }
      },
    }),
  )
  app.get('/{*path}', (req, res) => {
    // A missing file (e.g. an old /assets/x.js) is a 404, not the app page served as JavaScript.
    if (/\.[a-z0-9]+$/i.test(req.path)) {
      res.status(404).end()
      return
    }
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(index)
  })
  console.log(`Serving the app from ${dir}`)
}
