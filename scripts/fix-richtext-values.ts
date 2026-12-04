/**
 * Repairs rich text fields that were imported as plain strings.
 *
 * Payload's Lexical editor crashes on a string value ("Cannot read properties of
 * undefined (reading 'type')") because `""` is not null, so it is handed to the
 * editor as `editorState: '""'`. Any document created through the JSON importer
 * before the fix in `src/components/admin/importerConfig.ts` may be affected.
 *
 * Usage:
 *   pnpm fix:richtext           # dry run — reports what would change
 *   pnpm fix:richtext --apply   # write the fixes
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.js'
import {
  IMPORTER_CONFIGS,
  normalizeRichTextFields,
} from '../src/components/admin/importerConfig.js'

const APPLY = process.argv.includes('--apply')
const COLLECTIONS = ['pages', 'blogs', 'counselling', 'district-content'] as const

type Summary = {
  scanned: number
  affected: number
  fixed: number
  failed: number
}

async function run() {
  const payload = await getPayload({ config })
  const totals: Summary = { scanned: 0, affected: 0, fixed: 0, failed: 0 }

  for (const slug of COLLECTIONS) {
    const importer = IMPORTER_CONFIGS[slug]
    if (!importer) continue

    const hasDrafts = Boolean(
      payload.config.collections.find((c) => c.slug === slug)?.versions?.drafts,
    )

    const summary: Summary = { scanned: 0, affected: 0, fixed: 0, failed: 0 }
    let page = 1
    let hasNextPage = true

    while (hasNextPage) {
      const result = await payload.find({
        collection: slug as any,
        depth: 0,
        limit: 100,
        page,
        draft: hasDrafts,
        overrideAccess: true,
      })

      for (const doc of result.docs as any[]) {
        summary.scanned++

        const patch: Record<string, unknown> = {}
        for (const field of importer.basicFields) {
          if (field.type === 'richText' && field.name in doc) patch[field.name] = doc[field.name]
        }
        if (importer.blocksField in doc) {
          patch[importer.blocksField] = structuredClone(doc[importer.blocksField])
        }

        const fixed = normalizeRichTextFields(importer, patch)
        if (fixed.length === 0) continue

        summary.affected++
        const label = doc.title || doc.slug || doc.id
        console.log(`  ${slug}/${doc.id} (${label}) → ${fixed.join(', ')}`)

        if (!APPLY) continue

        try {
          await payload.update({
            collection: slug as any,
            id: doc.id,
            data: patch as any,
            draft: doc._status === 'draft',
            overrideAccess: true,
          })
          summary.fixed++
        } catch (error) {
          summary.failed++
          console.error(`  ✗ failed to update ${slug}/${doc.id}:`, error)
        }
      }

      hasNextPage = result.hasNextPage ?? false
      page++
    }

    totals.scanned += summary.scanned
    totals.affected += summary.affected
    totals.fixed += summary.fixed
    totals.failed += summary.failed

    console.log(
      `${slug}: scanned ${summary.scanned}, affected ${summary.affected}` +
        (APPLY ? `, fixed ${summary.fixed}, failed ${summary.failed}` : ''),
    )
  }

  console.log(
    `\n${APPLY ? 'Applied' : 'Dry run'} — scanned ${totals.scanned}, affected ${totals.affected}` +
      (APPLY ? `, fixed ${totals.fixed}, failed ${totals.failed}` : ''),
  )
  if (!APPLY && totals.affected > 0) {
    console.log('Re-run with --apply to write these changes.')
  }

  process.exit(totals.failed > 0 ? 1 : 0)
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
