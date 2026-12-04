import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * Exercises the /api/predict HTTP contract without a database: the auth,
 * credit and rate-limit layers are mocked so only the predictor logic and the
 * request validation are under test.
 */
vi.mock('@/lib/auth', () => ({ getCurrentUser: vi.fn() }))
vi.mock('@/lib/queries', () => ({
  getTotalCredits: vi.fn(),
  decrementCredits: vi.fn(),
}))
vi.mock('@/lib/rate-limit', () => ({
  checkLimit: vi.fn(() => ({ allowed: true, remaining: 14, retryAfterSeconds: 0 })),
  extractClientIp: vi.fn(() => '127.0.0.1'),
}))

import { getCurrentUser } from '@/lib/auth'
import { getTotalCredits, decrementCredits } from '@/lib/queries'
import { POST } from '@/app/api/predict/route'
import { MAX_RESULTS } from '@/lib/predictor/engine'

function post(body: unknown): Request {
  return new Request('http://localhost/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function call(body: unknown) {
  const res = await POST(post(body))
  return { status: res.status, data: await res.json() }
}

describe('POST /api/predict', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    vi.mocked(getTotalCredits).mockResolvedValue(0)
    vi.mocked(decrementCredits).mockResolvedValue(false)
  })

  it('rejects a missing category', async () => {
    const { status, data } = await call({ rank: 50000 })
    expect(status).toBe(400)
    expect(data.error).toMatch(/category/i)
  })

  it('rejects a missing rank', async () => {
    const { status, data } = await call({ category: 'OPEN' })
    expect(status).toBe(400)
    expect(data.error).toMatch(/rank/i)
  })

  it('rejects a rank above the JEE Main maximum', async () => {
    const { status, data } = await call({ rank: 9_000_000, category: 'OPEN' })
    expect(status).toBe(400)
    expect(data.error).toMatch(/rank/i)
  })

  it('returns every matching row to anonymous visitors', async () => {
    const { status, data } = await call({ rank: 50000, category: 'OPEN', courseGroup: 'main' })

    expect(status).toBe(200)
    expect(data.premium).toBe(false)
    expect(data.creditsRemaining).toBe(0)
    expect(data.total).toBeGreaterThan(1)
    // The list is free: everyone gets the full (capped) payload, not a teaser.
    expect(data.results).toHaveLength(Math.min(data.total, MAX_RESULTS))
    expect(data.results.length).toBeGreaterThan(1)
    expect(data.results[0].closingRank).toBeGreaterThanOrEqual(50000)
  })

  it('returns the full (capped) list to a credited user', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1', role: 'admin' } as never)
    vi.mocked(getTotalCredits).mockResolvedValue(5)

    const { status, data } = await call({ rank: 50000, category: 'OPEN', courseGroup: 'main' })

    expect(status).toBe(200)
    expect(data.premium).toBe(true)
    expect(data.creditsRemaining).toBe(4)
    expect(decrementCredits).toHaveBeenCalledWith('user-1')
    expect(data.results.length).toBeGreaterThan(1)
    expect(data.results.length).toBeLessThanOrEqual(MAX_RESULTS)
    expect(data.results.length).toBeLessThanOrEqual(data.total)
  })

  it('sorts results by closing rank ascending', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1' } as never)
    vi.mocked(getTotalCredits).mockResolvedValue(5)

    const { data } = await call({ rank: 100000, category: 'OPEN', courseGroup: 'main' })

    for (let i = 1; i < data.results.length; i++) {
      expect(data.results[i].closingRank).toBeGreaterThanOrEqual(data.results[i - 1].closingRank)
    }
  })

  it('applies year, round, quota and gender filters from the request body', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1' } as never)
    vi.mocked(getTotalCredits).mockResolvedValue(5)

    const { status, data } = await call({
      rank: 1,
      category: 'OPEN',
      courseGroup: 'main',
      year: 2026,
      round: 1,
      quota: 'AI',
      gender: 'Gender-Neutral',
    })

    expect(status).toBe(200)
    expect(data.total).toBeGreaterThan(0)
    for (const r of data.results) {
      expect(r.year).toBe(2026)
      expect(r.round).toBe(1)
      expect(r.quota).toBe('AI')
      expect(r.gender).toBe('Gender-Neutral')
    }
  })

  it('accepts multi-value filters as arrays', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1' } as never)
    vi.mocked(getTotalCredits).mockResolvedValue(5)

    const { status, data } = await call({
      rank: 1000,
      categories: ['OPEN', 'EWS'],
      courseGroup: 'main',
      years: [2025, 2026],
      rounds: [1],
      quotas: ['AI', 'OS'],
      collegeTypes: ['Govt-IIT', 'Govt-NIT'],
      genders: ['Gender-Neutral'],
    })

    expect(status).toBe(200)
    expect(data.total).toBeGreaterThan(0)
    for (const r of data.results) {
      expect(['OPEN', 'EWS']).toContain(r.category)
      expect([2025, 2026]).toContain(r.year)
      expect(r.round).toBe(1)
      expect(['AI', 'OS']).toContain(r.quota)
      expect(['Govt-IIT', 'Govt-NIT']).toContain(r.collegeType)
      expect(r.gender).toBe('Gender-Neutral')
    }
  })

  it('rejects an empty categories array', async () => {
    const { status, data } = await call({ rank: 50000, categories: [] })
    expect(status).toBe(400)
    expect(data.error).toMatch(/category/i)
  })

  it('answers with an empty result set for an unknown category', async () => {
    const { status, data } = await call({ rank: 50000, category: 'nonsense' })
    expect(status).toBe(200)
    expect(data.total).toBe(0)
    expect(data.results).toEqual([])
  })
})
