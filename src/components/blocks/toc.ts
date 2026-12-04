import { slugifyHeading } from '@/lib/anchor'

export type TocEntry = {
  label: string
  anchor: string
}

/**
 * Block types whose heading is rendered with an `id`, so the TOC can link to it.
 * Keep this list in sync with the components that call `slugifyHeading`.
 */
const TOC_BLOCKS = new Set([
  'contentBlock',
  'features',
  'faqBlock',
  'tableBlock',
  'stepsBlock',
  'keyTakeawaysBlock',
  'videoBlock',
  'testimonials',
])

/**
 * Builds table-of-contents entries from the article's block headings.
 *
 * Only block-level headings are included — sub-headings inside a rich text body
 * have no stable id, so they are deliberately skipped.
 */
export function collectHeadings(blocks: any[] | null | undefined): TocEntry[] {
  if (!Array.isArray(blocks)) return []

  const seen = new Set<string>()
  const entries: TocEntry[] = []

  for (const block of blocks) {
    if (!block || !TOC_BLOCKS.has(block.blockType)) continue

    const label = block.heading ?? block.title
    const anchor = slugifyHeading(label)

    if (!anchor || seen.has(anchor)) continue

    seen.add(anchor)
    entries.push({ label, anchor })
  }

  return entries
}
