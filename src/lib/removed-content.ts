/**
 * Pages removed from the site **without touching the production database**.
 *
 * The Payload documents still exist. Their URLs 301-redirect (see
 * `next.config.ts`) and the slugs are filtered out of every listing and the
 * sitemap, so the site never links to, renders or submits them for indexing.
 *
 * Removing the records in `/admin` later is optional — these guards can then be
 * deleted in a follow-up commit. Keep the lists in sync with `next.config.ts`.
 */

/** Duplicate/stale Maharashtra counselling guides. */
export const REMOVED_COUNSELLING_SLUGS = [
  'jee-ug-counselling-2025-maharashtra-guidde',
  'jee-ug-counselling-2025-maharashtra-guide',
] as const

/** Standalone predictor category pages; the tabs on /predictor replace them. */
export const REMOVED_PREDICTOR_SLUGS = ['obc', 'arch', 'plan'] as const

export function isRemovedCounsellingSlug(slug?: string | null): boolean {
  return !!slug && (REMOVED_COUNSELLING_SLUGS as readonly string[]).includes(slug)
}
