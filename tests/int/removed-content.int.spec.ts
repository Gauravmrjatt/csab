import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  REMOVED_COUNSELLING_SLUGS,
  REMOVED_PREDICTOR_SLUGS,
  isRemovedCounsellingSlug,
} from '@/lib/removed-content'

const nextConfig = readFileSync(path.join(process.cwd(), 'next.config.ts'), 'utf8')

describe('removed content', () => {
  it('flags the removed counselling slugs only', () => {
    for (const slug of REMOVED_COUNSELLING_SLUGS) {
      expect(isRemovedCounsellingSlug(slug)).toBe(true)
    }
    expect(isRemovedCounsellingSlug('jee-ug-counselling-2026-maharashtra-guide')).toBe(false)
    expect(isRemovedCounsellingSlug(null)).toBe(false)
    expect(isRemovedCounsellingSlug(undefined)).toBe(false)
  })

  it('301-redirects every removed counselling slug to /counselling', () => {
    for (const slug of REMOVED_COUNSELLING_SLUGS) {
      expect(nextConfig).toContain(`source: '/counselling/${slug}'`)
    }
  })

  it('301-redirects the removed predictor variants to /predictor', () => {
    expect(REMOVED_PREDICTOR_SLUGS).toEqual(['obc', 'arch', 'plan'])
    // next.config maps REMOVED_PREDICTOR_SLUGS, so assert the literal list it
    // must stay in sync with.
    expect(nextConfig).toContain(`['${REMOVED_PREDICTOR_SLUGS.join("', '")}']`)
    expect(nextConfig).toContain("source: `/predictor/${slug}`")
  })
})
