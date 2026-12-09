import { createRequire } from 'node:module'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import type { Database } from 'better-sqlite3'

// The app package also collects this file. Skip there when the server dependency isn't installed.
const require = createRequire(import.meta.url)
let sqlite = true
try {
  require.resolve('better-sqlite3')
} catch {
  sqlite = false
}

type Api = {
  applyTransfer: typeof import('./revenuecat.js').applyTransfer
  getLocalSubscription: typeof import('./revenuecat.js').getLocalSubscription
  db: Database
}

let api: Api

beforeAll(async () => {
  if (!sqlite) return
  const dir = mkdtempSync(path.join(tmpdir(), 'ridges-rc-'))
  process.env.DATABASE_PATH = path.join(dir, 'test.sqlite')
  process.env.NODE_ENV = 'test'
  const { applyTransfer, getLocalSubscription } = await import('./revenuecat.js')
  const { db } = await import('./db.js')
  const insert = db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)')
  insert.run('from-user', 'from@example.com', 'x')
  insert.run('to-user', 'to@example.com', 'x')
  db.prepare(
    `INSERT INTO subscriptions (user_id, premium, entitlement, expires_at) VALUES ('from-user', 1, 'ridges_premium', '2099-01-01T00:00:00.000Z')`,
  ).run()
  api = { applyTransfer, getLocalSubscription, db }
})

const exists = (id: string) => Boolean(api.db.prepare('SELECT 1 FROM users WHERE id = ?').get(id))

describe.skipIf(!sqlite)('applyTransfer', () => {
  it('grants the receiving account and revokes the sending account', () => {
    const touched = api.applyTransfer(
      {
        entitlement_ids: ['ridges_premium'],
        expiration_at_ms: Date.parse('2099-01-01T00:00:00.000Z'),
        transferred_to: ['to-user', 'stranger'],
        transferred_from: ['from-user'],
      },
      exists,
    )
    expect(touched.sort()).toEqual(['from-user', 'to-user'])
    expect(api.getLocalSubscription('to-user').premium).toBe(true)
    expect(api.getLocalSubscription('from-user').premium).toBe(false)
  })

  it('ignores a transfer of some other entitlement', () => {
    api.db.prepare(`UPDATE subscriptions SET premium = 0 WHERE user_id = 'to-user'`).run()
    const touched = api.applyTransfer({ entitlement_ids: ['something_else'], transferred_to: ['to-user'] }, () => true)
    expect(touched).toEqual([])
    expect(api.getLocalSubscription('to-user').premium).toBe(false)
  })
})
