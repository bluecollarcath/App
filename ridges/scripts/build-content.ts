/**
 * Splits content/ into:
 *   src/data/catalog.generated.json   shipped in the app: every module and lesson's title, summary
 *                                     and opening block, plus full text of free lessons only
 *   server/content/lessons.json       premium lesson bodies, served by the API to subscribers
 *
 * Run with `npm run content` (also runs before every build). catalog.test.ts fails if the
 * committed files are out of date.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { modules } from '../content/modules'
import type { Module } from '../content/types'
import type { CatalogModule, LessonBody } from '../content/catalogTypes'

/** Free tier rule: whole free modules, the first lesson of every module, and lessons marked free. */
export const isFree = (m: Module, index: number) => Boolean(m.free || index === 0 || m.lessons[index].free)

export function buildContent(source: Module[] = modules) {
  const premium: Record<string, LessonBody> = {}
  const catalog: CatalogModule[] = source.map(({ lessons, ...m }) => ({
    ...m,
    lessons: lessons.map((l, i) => {
      const body: LessonBody = { blocks: l.blocks, takeaway: l.takeaway, quiz: l.quiz }
      const free = isFree({ ...m, lessons }, i)
      if (!free) premium[l.id] = body
      return {
        id: l.id,
        title: l.title,
        minutes: l.minutes,
        summary: l.summary,
        free,
        preview: l.blocks.slice(0, 1),
        ...(free ? { body } : {}),
      }
    }),
  }))
  const ids = source.flatMap((m) => m.lessons.map((l) => l.id))
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (dupes.length) throw new Error(`Duplicate lesson ids: ${dupes.join(', ')}`)
  return { catalog, premium }
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const outputs = {
  catalog: join(root, 'src/data/catalog.generated.json'),
  premium: join(root, 'server/content/lessons.json'),
}
export const serialize = (v: unknown) => JSON.stringify(v, null, 2) + '\n'

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { catalog, premium } = buildContent()
  for (const [file, data] of [
    [outputs.catalog, catalog],
    [outputs.premium, premium],
  ] as const) {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, serialize(data))
  }
  const lessons = catalog.flatMap((m) => m.lessons)
  console.log(`content: ${lessons.length} lessons (${lessons.filter((l) => l.free).length} free, ${Object.keys(premium).length} premium)`)
}
