/**
 * Stable anchor for a heading, used by the table-of-contents block and by the
 * heading elements it links to.
 */
export function slugifyHeading(text?: string | null): string {
  if (!text) return ''
  return text
    .toLowerCase()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
