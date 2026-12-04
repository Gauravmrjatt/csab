import React from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react'

// Vitest runs without `globals: true`, so Testing Library cannot register its
// own auto-cleanup hook — without this, renders accumulate across tests.
afterEach(() => {
  cleanup()
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), refresh: vi.fn() }),
}))

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

import { PredictorForm } from '@/components/predictor/PredictorForm'
import { PredictorResults } from '@/components/predictor/PredictorResults'
import type { FilterOptions } from '@/lib/predictor/data'
import type { PredictResponse, PredictionResult } from '@/lib/predictor/types'

const DEGREES = ['B.Tech', 'B.Arch', 'B.Planning', 'Other'] as const

const filterOptions: FilterOptions = {
  categories: ['OPEN', 'OBC-NCL', 'SC'],
  quotas: ['AI', 'HS', 'OS'],
  states: ['Maharashtra', 'Karnataka'],
  programs: ['Computer Science and Engineering (4 Years, Bachelor of Technology)'],
  collegeTypes: ['Govt-IIT', 'Govt-NIT'],
  genders: ['Gender-Neutral', 'Female-only (including Supernumerary)'],
  institutes: ['Indian Institute of Technology Bombay'],
  years: [2026, 2025],
  rounds: [1, 2, 3],
  degrees: [...DEGREES],
  programsByDegree: {
    'B.Tech': ['Computer Science and Engineering (4 Years, Bachelor of Technology)'],
    'B.Arch': ['Architecture (5 Years, Bachelor of Architecture)'],
    'B.Planning': ['Planning (4 Years, Bachelor of Planning)'],
    Other: [],
  },
  categoriesByDegree: {
    'B.Tech': ['OPEN', 'OBC-NCL'],
    'B.Arch': ['OPEN'],
    'B.Planning': ['OPEN'],
    Other: ['OPEN'],
  },
  quotasByDegree: {
    'B.Tech': ['AI', 'HS', 'OS'],
    'B.Arch': ['AI'],
    'B.Planning': ['AI'],
    Other: ['AI'],
  },
  collegeTypesByDegree: {
    'B.Tech': ['Govt-IIT', 'Govt-NIT'],
    'B.Arch': ['Govt-IIT', 'Govt-NIT'],
    'B.Planning': ['Govt-NIT'],
    Other: ['Govt-IIT'],
  },
  roundsByYear: { 2026: [1, 2], 2025: [1, 2, 3] },
}

function makeResult(overrides: Partial<PredictionResult>): PredictionResult {
  return {
    institute: 'Indian Institute of Technology Bombay',
    state: 'Maharashtra',
    collegeType: 'Govt-IIT',
    degree: 'B.Tech',
    program: 'Computer Science and Engineering (4 Years, Bachelor of Technology)',
    quota: 'AI',
    category: 'OPEN',
    gender: 'Gender-Neutral',
    openingRank: 100,
    closingRank: 500,
    round: 1,
    year: 2026,
    ...overrides,
  }
}

function makeResponse(results: PredictionResult[]): PredictResponse {
  return { premium: true, creditsRemaining: 3, total: results.length, results }
}

describe('PredictorForm', () => {
  it('renders the JoSAA filter set and no score input', () => {
    render(<PredictorForm filterOptions={filterOptions} />)

    expect(screen.getByLabelText(/JEE All India Rank/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Your category' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Academic Program' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Quota' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Counselling year' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Counselling round' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Gender' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Institute Type' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'State' })).toBeTruthy()

    // "By Score" was removed: JoSAA publishes ranks only.
    expect(screen.queryByText('By Score')).toBeNull()
    expect(screen.queryByLabelText('JEE Score (out of 300)')).toBeNull()
    expect(screen.getAllByText(/JoSAA 2016–2026/).length).toBeGreaterThan(0)
  })

  it('only offers programmes belonging to the active tab', () => {
    render(<PredictorForm filterOptions={filterOptions} />)

    fireEvent.click(screen.getByRole('button', { name: 'Academic Program' }))
    expect(screen.getByRole('checkbox', { name: /Computer Science/ })).toBeTruthy()
    expect(screen.queryByRole('checkbox', { name: /Bachelor of Architecture/ })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Your category' }))
    expect(screen.getByRole('checkbox', { name: 'OPEN' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { name: 'OBC-NCL' })).toBeTruthy()
  })

  it('allows selecting several values in one filter at once', () => {
    render(<PredictorForm filterOptions={filterOptions} />)

    fireEvent.click(screen.getByRole('button', { name: 'Counselling year' }))
    fireEvent.click(screen.getByRole('checkbox', { name: '2026' }))
    fireEvent.click(screen.getByRole('checkbox', { name: '2025' }))

    expect(screen.getByRole('button', { name: 'Counselling year' }).textContent).toContain('2 selected')
  })

  it('offers every round, and narrows the rounds to the selected years', () => {
    render(<PredictorForm filterOptions={filterOptions} />)

    fireEvent.click(screen.getByRole('button', { name: 'Counselling round' }))
    expect(screen.getByRole('checkbox', { name: 'Round 1' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { name: 'Round 2' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { name: 'Round 3' })).toBeTruthy()

    fireEvent.click(screen.getByRole('checkbox', { name: 'Round 3' }))
    expect(screen.getByRole('button', { name: 'Counselling round' }).textContent).toContain('Round 3')

    // 2026 only had rounds 1–2, so the stale Round 3 selection is dropped.
    fireEvent.click(screen.getByRole('button', { name: 'Counselling year' }))
    fireEvent.click(screen.getByRole('checkbox', { name: '2026' }))

    expect(screen.queryByRole('checkbox', { name: 'Round 3' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Counselling round' }).textContent).toContain('All Rounds')
  })

  it('asks for a category when submitting without one', async () => {
    render(<PredictorForm filterOptions={filterOptions} />)

    fireEvent.change(screen.getByLabelText(/JEE All India Rank/), { target: { value: '50000' } })
    // Dispatch submit directly: the native `required` on the category select
    // would block a real click-based submission before React's handler runs.
    fireEvent.submit(document.querySelector('form')!)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toMatch(/select your category/i)
  })

  it('requests predictions and renders the results table on success', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => makeResponse([makeResult({ institute: 'Predicted College' })]),
    })
    vi.stubGlobal('fetch', fetchMock)

    try {
      render(<PredictorForm filterOptions={filterOptions} />)

      fireEvent.change(screen.getByLabelText(/JEE All India Rank/), { target: { value: '50000' } })
      fireEvent.click(screen.getByRole('button', { name: 'Your category' }))
      fireEvent.click(screen.getByRole('checkbox', { name: 'OPEN' }))
      fireEvent.click(screen.getByRole('button', { name: 'Counselling round' }))
      fireEvent.click(screen.getByRole('checkbox', { name: 'Round 1' }))
      fireEvent.click(screen.getByRole('button', { name: /Predict My College/ }))

      expect(await screen.findByText('Predicted College')).toBeTruthy()

      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
      expect(JSON.parse(String(init.body))).toMatchObject({
        rank: 50000,
        categories: ['OPEN'],
        rounds: [1],
      })
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/predict',
        expect.objectContaining({ method: 'POST' }),
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('PredictorResults', () => {
  const results = [
    makeResult({ institute: 'College A', year: 2026, closingRank: 500 }),
    makeResult({ institute: 'College B', year: 2025, closingRank: 300 }),
    makeResult({ institute: 'College C', year: 2026, closingRank: 900 }),
  ]

  it('renders the JoSAA columns and omits the removed score column', () => {
    render(<PredictorResults response={makeResponse(results)} onReset={vi.fn()} />)

    const table = screen.getByRole('table')
    expect(within(table).getByRole('columnheader', { name: /Institute/ })).toBeTruthy()
    expect(within(table).getByRole('columnheader', { name: /Programme/ })).toBeTruthy()
    expect(within(table).getByRole('columnheader', { name: /Seat Type/ })).toBeTruthy()
    expect(within(table).getByRole('columnheader', { name: /Year/ })).toBeTruthy()
    expect(within(table).getByRole('columnheader', { name: /Round/ })).toBeTruthy()
    expect(within(table).getByRole('columnheader', { name: /Closing/ })).toBeTruthy()
    expect(within(table).queryByRole('columnheader', { name: /Score/ })).toBeNull()
  })

  it('defaults to closing rank sorted lowest to highest', () => {
    render(<PredictorResults response={makeResponse(results)} onReset={vi.fn()} />)

    const closing = screen.getByRole('columnheader', { name: /Closing/ })
    expect(closing.getAttribute('aria-sort')).toBe('ascending')

    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    // The institute cell also carries a mobile-only state line, so read the
    // first child div which holds just the institute name.
    const institutes = rows.map((row) => row.querySelector('td:nth-child(2) > div')?.textContent)
    expect(institutes).toEqual(['College B', 'College A', 'College C'])
  })

  it('toggles the sort direction when the same header is clicked again', () => {
    render(<PredictorResults response={makeResponse(results)} onReset={vi.fn()} />)

    const closing = screen.getByRole('columnheader', { name: /Closing/ })
    fireEvent.click(within(closing).getByRole('button'))
    expect(closing.getAttribute('aria-sort')).toBe('descending')
  })

  it('filters rows with the year pills', () => {
    render(<PredictorResults response={makeResponse(results)} onReset={vi.fn()} />)

    expect(screen.getByRole('button', { name: '2026' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '2025' }))

    expect(screen.queryByText('College A')).toBeNull()
    expect(screen.queryByText('College C')).toBeNull()
    expect(screen.getByText('College B')).toBeTruthy()
  })

  it('shows the premium notice and the refine panel', () => {
    render(<PredictorResults response={makeResponse(results)} onReset={vi.fn()} />)

    expect(screen.getByText('3 predictions remaining')).toBeTruthy()
    expect(screen.getByText('Refine Your Results')).toBeTruthy()
  })

  it('shows every college to non-premium users without an upsell', () => {
    render(
      <PredictorResults
        response={{ ...makeResponse(results), premium: false, creditsRemaining: 0 }}
        onReset={vi.fn()}
      />,
    )

    expect(screen.getByText('College A')).toBeTruthy()
    expect(screen.getByText('College B')).toBeTruthy()
    expect(screen.getByText('College C')).toBeTruthy()
    expect(screen.getAllByText(/free, no sign-up needed/).length).toBeGreaterThan(0)

    expect(screen.queryByText(/Purchase a plan/)).toBeNull()
    expect(screen.queryByText(/View Pricing Plans/)).toBeNull()
    expect(screen.queryByText(/Unlock Full Results/)).toBeNull()
  })

  it('shows an empty state when nothing matches', () => {
    render(<PredictorResults response={makeResponse([])} onReset={vi.fn()} />)

    expect(screen.getByText('No Matching Colleges Found')).toBeTruthy()
    expect(screen.queryByRole('table')).toBeNull()
  })
})
