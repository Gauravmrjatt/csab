import { describe, it, expect } from 'vitest'
import { getFilterOptions, queryRecords } from '@/lib/predictor/data'
import { predict, MAX_RESULTS } from '@/lib/predictor/engine'
import { INSTITUTE_STATE, getCollegeType, getDegree } from '@/lib/predictor/institute-meta'

/**
 * The predictor reads the generated JoSAA dataset (src/data/josaa-cutoffs.json)
 * straight from disk, so these tests need no database. They cover the data
 * pipeline itself: option derivation, filtering, alias resolution and the
 * table's default sort order.
 */
describe('JoSAA predictor dataset', () => {
  describe('filter options', () => {
    it('derives the full 2016-2026 option set from the data', () => {
      const opts = getFilterOptions()

      expect(opts.years).toEqual([2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])
      expect(opts.rounds).toEqual([1, 2, 3, 4, 5, 6, 7])
      expect(opts.quotas).toEqual(['AI', 'AP', 'GO', 'HS', 'JK', 'LA', 'OS'])
      expect(opts.categories).toEqual([
        'EWS', 'EWS (PwD)', 'OBC-NCL', 'OBC-NCL (PwD)', 'OPEN', 'OPEN (PwD)',
        'SC', 'SC (PwD)', 'ST', 'ST (PwD)',
      ])
      expect(opts.genders).toEqual(['Female-only (including Supernumerary)', 'Gender-Neutral', 'NA'])
      expect(opts.collegeTypes).toEqual([
        'Govt-Central', 'Govt-GFTI', 'Govt-IIIT', 'Govt-IIT', 'Govt-NIT', 'Govt-SPA',
      ])
      expect(opts.institutes).toHaveLength(151)
      expect(opts.states.length).toBeGreaterThan(25)
    })

    it('offers only the rounds that exist for each year', () => {
      const opts = getFilterOptions()
      expect(opts.roundsByYear[2024]).toEqual([1, 2, 3, 4, 5])
      expect(opts.roundsByYear[2026]).toEqual([1, 2, 3, 4, 5])
      expect(opts.roundsByYear[2017]).toEqual([1, 2, 3, 4, 5, 6, 7])
    })

    it('buckets programmes and quotas per degree tab', () => {
      const opts = getFilterOptions()

      expect(opts.programsByDegree['B.Arch']).toHaveLength(3)
      expect(opts.programsByDegree['B.Planning']).toHaveLength(1)
      expect(opts.programsByDegree['B.Tech'].length).toBeGreaterThan(150)

      // B.Arch is counselling through AI/HS/OS only.
      expect(opts.quotasByDegree['B.Arch']).toEqual(['AI', 'HS', 'OS'])
      expect(opts.categoriesByDegree['B.Arch']).toContain('EWS')
    })
  })

  describe('institute metadata', () => {
    it('maps every institute in the dataset to a state', () => {
      const opts = getFilterOptions()
      const unmapped = opts.institutes.filter((name) => !INSTITUTE_STATE[name])
      expect(unmapped).toEqual([])
      expect(opts.states).not.toContain('')
    })

    it('classifies institutes by name', () => {
      expect(getCollegeType('Indian Institute of Technology Bombay')).toBe('Govt-IIT')
      expect(getCollegeType('National Institute of Technology, Rourkela')).toBe('Govt-NIT')
      // Must not be misfiled as an IIT.
      expect(getCollegeType('Indian Institute of Information Technology, Allahabad')).toBe('Govt-IIIT')
      expect(getCollegeType('School of Planning & Architecture, New Delhi')).toBe('Govt-SPA')
      expect(getCollegeType('Birla Institute of Technology, Mesra, Ranchi')).toBe('Govt-GFTI')
    })

    it('derives the degree bucket from the programme name', () => {
      expect(getDegree('Computer Science and Engineering (4 Years, Bachelor of Technology)')).toBe('B.Tech')
      expect(getDegree('Architecture (5 Years, Bachelor of Architecture)')).toBe('B.Arch')
      expect(getDegree('Planning (4 Years, Bachelor of Planning)')).toBe('B.Planning')
      expect(getDegree('Applied Geology (5 Years, Integrated Master of Science)')).toBe('Other')
    })
  })

  describe('predict', () => {
    it('returns rows sorted by closing rank ascending (lowest to highest)', () => {
      const { results } = predict({ rank: 50000, categories: ['OPEN'], courseGroup: 'main' })

      expect(results.length).toBeGreaterThan(1)
      for (let i = 1; i < results.length; i++) {
        expect(results[i].closingRank).toBeGreaterThanOrEqual(results[i - 1].closingRank)
      }
    })

    it('only returns colleges the rank can actually reach', () => {
      const rank = 50000
      const { results, total } = predict({ rank, categories: ['OPEN'], courseGroup: 'main' })

      expect(total).toBeGreaterThan(results.length)
      for (const r of results) expect(r.closingRank).toBeGreaterThanOrEqual(rank)
      expect(results.length).toBeLessThanOrEqual(MAX_RESULTS)
    })

    it('resolves the legacy category aliases onto JoSAA seat types', () => {
      const direct = predict({ rank: 20000, categories: ['OPEN'], courseGroup: 'main' })
      const viaAlias = predict({ rank: 20000, categories: ['general'], courseGroup: 'main' })
      const viaAlias2 = predict({ rank: 20000, categories: ['GN'], courseGroup: 'main' })

      expect(viaAlias.total).toBe(direct.total)
      expect(viaAlias2.total).toBe(direct.total)
      expect(direct.results[0].category).toBe('OPEN')

      const obc = predict({ rank: 20000, categories: ['obc'], courseGroup: 'main' })
      expect(obc.results.every((r) => r.category === 'OBC-NCL')).toBe(true)
    })

    it('resolves friendly quota labels onto JoSAA quota codes', () => {
      const viaLabel = predict({ rank: 20000, categories: ['OPEN'], quotas: ['All India'], courseGroup: 'main' })
      const viaCode = predict({ rank: 20000, categories: ['OPEN'], quotas: ['AI'], courseGroup: 'main' })

      expect(viaLabel.total).toBe(viaCode.total)
      expect(viaLabel.total).toBeGreaterThan(0)
      expect(viaLabel.results.every((r) => r.quota === 'AI')).toBe(true)
    })

    it('filters by year', () => {
      const { results, total } = predict({ rank: 100000, categories: ['OPEN'], years: [2026], courseGroup: 'main' })

      expect(total).toBeGreaterThan(0)
      expect(results.every((r) => r.year === 2026)).toBe(true)
    })

    it('filters by round', () => {
      const { results, total } = predict({ rank: 100000, categories: ['OPEN'], rounds: [1], courseGroup: 'main' })

      expect(total).toBeGreaterThan(0)
      expect(results.every((r) => r.round === 1)).toBe(true)
    })

    it('filters by quota, state and seat type', () => {
      const byQuota = predict({ rank: 100000, categories: ['OPEN'], quotas: ['OS'], courseGroup: 'main' })
      expect(byQuota.results.every((r) => r.quota === 'OS')).toBe(true)

      const byState = predict({ rank: 1, categories: ['OPEN'], states: ['Karnataka'], courseGroup: 'main' })
      expect(byState.total).toBeGreaterThan(0)
      expect(byState.results.every((r) => r.state === 'Karnataka')).toBe(true)

      const pwd = predict({ rank: 100000, categories: ['OPEN (PwD)'], courseGroup: 'main' })
      expect(pwd.results.every((r) => r.category === 'OPEN (PwD)')).toBe(true)
    })

    it('matches ANY of the selected categories', () => {
      const open = predict({ rank: 100000, categories: ['OPEN'], courseGroup: 'main' })
      const ews = predict({ rank: 100000, categories: ['EWS'], courseGroup: 'main' })
      const both = predict({ rank: 100000, categories: ['OPEN', 'EWS'], courseGroup: 'main' })

      expect(both.total).toBe(open.total + ews.total)
      expect(both.results.every((r) => r.category === 'OPEN' || r.category === 'EWS')).toBe(true)
    })

    it('matches ANY of the selected quotas, years and institute types', () => {
      const quotas = predict({ rank: 100000, categories: ['OPEN'], quotas: ['AI', 'HS'], courseGroup: 'main' })
      expect(quotas.total).toBeGreaterThan(0)
      expect(quotas.results.every((r) => r.quota === 'AI' || r.quota === 'HS')).toBe(true)

      const years = predict({ rank: 100000, categories: ['OPEN'], years: [2025, 2026], courseGroup: 'main' })
      expect(years.total).toBeGreaterThan(0)
      expect(years.results.every((r) => r.year === 2025 || r.year === 2026)).toBe(true)

      const types = predict({
        rank: 1,
        categories: ['OPEN'],
        collegeTypes: ['Govt-IIT', 'Govt-NIT'],
        courseGroup: 'main',
      })
      expect(types.total).toBeGreaterThan(0)
      expect(types.results.every((r) => r.collegeType === 'Govt-IIT' || r.collegeType === 'Govt-NIT')).toBe(true)
    })

    it('matches ANY of the selected programmes', () => {
      const cse = 'Computer Science and Engineering (4 Years, Bachelor of Technology)'
      const ece = 'Electronics and Communication Engineering (4 Years, Bachelor of Technology)'
      const { results, total } = predict({
        rank: 200000,
        categories: ['OPEN'],
        programs: [cse, ece],
        courseGroup: 'main',
      })

      expect(total).toBeGreaterThan(0)
      expect(results.every((r) => r.program === cse || r.program === ece)).toBe(true)
    })

    it('intersects selections across different filters', () => {
      const { results, total } = predict({
        rank: 1000,
        categories: ['OPEN'],
        years: [2025, 2026],
        rounds: [1],
        quotas: ['AI', 'OS'],
        courseGroup: 'main',
      })

      expect(total).toBeGreaterThan(0)
      for (const r of results) {
        expect(r.year === 2025 || r.year === 2026).toBe(true)
        expect(r.round).toBe(1)
        expect(r.quota === 'AI' || r.quota === 'OS').toBe(true)
      }
    })

    it('keeps each degree tab on its own programmes', () => {
      const arch = predict({ rank: 1, categories: ['OPEN'], courseGroup: 'arch' })
      expect(arch.total).toBeGreaterThan(0)
      expect(arch.results.every((r) => r.degree === 'B.Arch')).toBe(true)

      const plan = predict({ rank: 1, categories: ['OPEN'], courseGroup: 'plan' })
      expect(plan.total).toBeGreaterThan(0)
      expect(plan.results.every((r) => r.degree === 'B.Planning')).toBe(true)

      const main = predict({ rank: 1, categories: ['OPEN'], courseGroup: 'main' })
      expect(main.results.every((r) => r.degree !== 'B.Arch' && r.degree !== 'B.Planning')).toBe(true)
    })

    it('filters by exact programme name', () => {
      const program = 'Computer Science and Engineering (4 Years, Bachelor of Technology)'
      const { results, total } = predict({ rank: 200000, categories: ['OPEN'], programs: [program], courseGroup: 'main' })

      expect(total).toBeGreaterThan(0)
      expect(results.every((r) => r.program === program)).toBe(true)
    })

    it('filters by gender', () => {
      const { results, total } = predict({
        rank: 100000,
        categories: ['OPEN'],
        genders: ['Female-only (including Supernumerary)'],
        courseGroup: 'main',
      })

      expect(total).toBeGreaterThan(0)
      expect(results.every((r) => r.gender === 'Female-only (including Supernumerary)')).toBe(true)
    })

    it('passes raw JoSAA seat types through unchanged', () => {
      // Regression: normalization used to lowercase unmapped values, so raw
      // seat types like "OBC-NCL (PwD)" silently matched nothing.
      for (const category of ['OBC-NCL (PwD)', 'SC (PwD)', 'ST (PwD)', 'EWS (PwD)']) {
        const { results, total } = predict({ rank: 1, categories: [category], courseGroup: 'main' })
        expect(total, `seat type ${category}`).toBeGreaterThan(0)
        expect(results.every((r) => r.category === category)).toBe(true)
      }

      const female = predict({
        rank: 1,
        categories: ['OPEN'],
        genders: ['Female-only (including Supernumerary)'],
        courseGroup: 'main',
      })
      expect(female.total).toBeGreaterThan(0)
      expect(female.results.every((r) => r.gender === 'Female-only (including Supernumerary)')).toBe(true)

      const neutral = predict({ rank: 1, categories: ['OPEN'], genders: ['Gender-Neutral'], courseGroup: 'main' })
      expect(neutral.total).toBeGreaterThan(0)
      expect(neutral.results.every((r) => r.gender === 'Gender-Neutral')).toBe(true)
    })

    it('returns nothing for an unknown category instead of matching everything', () => {
      const { results, total } = predict({ rank: 50000, categories: ['not-a-category'], courseGroup: 'main' })
      expect(total).toBe(0)
      expect(results).toEqual([])
    })

    it('stamps every result with a state and a college type', () => {
      const { results } = predict({ rank: 100000, categories: ['OPEN'], courseGroup: 'main' })

      expect(results.length).toBeGreaterThan(0)
      for (const r of results) {
        expect(r.state).not.toBe('')
        expect(r.collegeType).not.toBe('')
        expect(r.institute).not.toBe('')
        expect(r.program).not.toBe('')
      }
    })
  })

  describe('queryRecords', () => {
    it('reports the full match count separately from the capped payload', () => {
      const { records, total } = queryRecords({
        categories: ['OPEN'],
        minClosingRank: 1,
        limit: 10,
      })

      expect(records).toHaveLength(10)
      expect(total).toBeGreaterThan(10)
      expect(records[0].closingRank).toBeLessThanOrEqual(records[9].closingRank)
    })
  })
})
