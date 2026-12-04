import { describe, expect, it } from 'vitest'
import { formatDate } from '@/lib/utils'

describe('formatDate', () => {
  it('formats valid dates', () => {
    expect(formatDate('2026-11-25T13:08:09.947Z')).toBe('25 November 2026')
    expect(formatDate(new Date('2026-01-02T00:00:00.000Z'))).toBe('2 January 2026')
  })

  // Counselling/blog records imported without a publish date render cards with
  // null here; `Intl.format(new Date(undefined))` used to throw and 500 the page.
  it('returns an empty string instead of throwing for missing dates', () => {
    expect(formatDate(undefined)).toBe('')
    expect(formatDate(null)).toBe('')
    expect(formatDate('')).toBe('')
  })

  it('returns an empty string for unparseable dates', () => {
    expect(formatDate('not-a-date')).toBe('')
  })
})
