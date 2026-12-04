import { queryRecords, type RecordFilter } from './data'
import { degreesForTab, type Degree } from './institute-meta'
import type { PredictionResult, PredictRequest } from './types'

/**
 * Upper bound on rows returned in one prediction.
 *
 * A single rank can match well over 100k published rows (every year, round,
 * quota, seat type and gender at once). Returning them all would be a multi-MB
 * response the browser cannot filter or paginate, so results are sorted by
 * closing rank ascending and truncated here. `total` still reports the true
 * match count, and Year / Round / Quota filters narrow the query server-side.
 */
export const MAX_RESULTS = 5000

/** Accepts both the form's labels and the raw JoSAA seat types. */
const CATEGORY_ALIAS: Record<string, string> = {
  'general': 'OPEN',
  'gen': 'OPEN',
  'gn': 'OPEN',
  'open': 'OPEN',
  'op': 'OPEN',
  'general pwd': 'OPEN (PwD)',
  'general ph': 'OPEN (PwD)',
  'gn-ph': 'OPEN (PwD)',
  'gn pwd': 'OPEN (PwD)',
  'open (pwd)': 'OPEN (PwD)',
  'open pwd': 'OPEN (PwD)',
  'obc': 'OBC-NCL',
  'obc-ncl': 'OBC-NCL',
  'obc pwd': 'OBC-NCL (PwD)',
  'obc-ncl pwd': 'OBC-NCL (PwD)',
  'obc-ncl (pwd)': 'OBC-NCL (PwD)',
  'obc-ncl ph': 'OBC-NCL (PwD)',
  'obc-ph': 'OBC-NCL (PwD)',
  'sc': 'SC',
  'scheduled caste': 'SC',
  'sc pwd': 'SC (PwD)',
  'sc (pwd)': 'SC (PwD)',
  'scheduled caste pwd': 'SC (PwD)',
  'sc-ph': 'SC (PwD)',
  'st': 'ST',
  'scheduled tribe': 'ST',
  'st pwd': 'ST (PwD)',
  'st (pwd)': 'ST (PwD)',
  'scheduled tribe pwd': 'ST (PwD)',
  'st-ph': 'ST (PwD)',
  'ews': 'EWS',
  'ews pwd': 'EWS (PwD)',
  'ews-ph': 'EWS (PwD)',
  'ews (pwd)': 'EWS (PwD)',
}

/** Accepts friendly quota labels as well as JoSAA's two-letter codes. */
const QUOTA_ALIAS: Record<string, string> = {
  'all india': 'AI',
  'aiq': 'AI',
  'ai': 'AI',
  'home state': 'HS',
  'hs': 'HS',
  'other state': 'OS',
  'os': 'OS',
  'andhra pradesh': 'AP',
  'ap': 'AP',
  'goa': 'GO',
  'go': 'GO',
  'jammu & kashmir': 'JK',
  'jammu and kashmir': 'JK',
  'jk': 'JK',
  'ladakh': 'LA',
  'la': 'LA',
}

const GENDER_ALIAS: Record<string, string> = {
  'neutral': 'Gender-Neutral',
  'gender neutral': 'Gender-Neutral',
  'gender-neutral': 'Gender-Neutral',
  'male': 'Gender-Neutral',
  'female': 'Female-only (including Supernumerary)',
  'female only': 'Female-only (including Supernumerary)',
  'female-only': 'Female-only (including Supernumerary)',
  'na': 'NA',
}

const DEGREE_VALUES: Degree[] = ['B.Tech', 'B.Arch', 'B.Planning', 'Other']

function normalizeValue(val: string, aliasMap: Record<string, string>): string {
  const trimmed = val.trim()
  // Fall back to the value as given (not lowercased): JoSAA seat types and
  // gender labels are matched verbatim against the dataset, so lowercasing an
  // unmapped value would silently match nothing.
  return aliasMap[trimmed.toLowerCase()] ?? trimmed
}

export function predict(request: PredictRequest): {
  results: PredictionResult[]
  total: number
} {
  // The singular fields are the legacy contract (`POST /api/predict` used to
  // take one value per filter); both shapes resolve to the same arrays here.
  const req = request as PredictRequest & {
    category?: string | string[]
    quota?: string | string[]
    state?: string | string[]
    program?: string | string[]
    collegeType?: string | string[]
    year?: number | number[]
    round?: number | number[]
    gender?: string | string[]
  }

  const always = <T,>(value: T | T[] | undefined): T[] =>
    value === undefined ? [] : Array.isArray(value) ? value : [value]

  const filter: RecordFilter = {
    categories: always(req.categories ?? req.category).map((c) => normalizeValue(c, CATEGORY_ALIAS)),
    minClosingRank: req.rank,
    limit: MAX_RESULTS,
  }

  if (req.courseGroup) {
    filter.degrees = degreesForTab(req.courseGroup as 'main' | 'arch' | 'plan')
  }

  const programValues = always(req.programs ?? req.program)
  if (programValues.length > 0) {
    // A bare degree name ("B.Tech") narrows the degree bucket; anything else is
    // matched against the full academic programme name.
    const degreeNames = programValues.filter((p): p is Degree =>
      DEGREE_VALUES.includes(p.trim() as Degree),
    )
    const programNames = programValues.filter((p) => !DEGREE_VALUES.includes(p.trim() as Degree))

    if (degreeNames.length > 0) {
      const wanted = degreeNames.map((d) => d.trim() as Degree)
      filter.degrees = filter.degrees
        ? filter.degrees.filter((d) => wanted.includes(d))
        : wanted
    }
    if (programNames.length > 0) filter.programs = programNames.map((p) => p.trim())
  }

  const quotas = always(req.quotas ?? req.quota)
  const states = always(req.states ?? req.state)
  const collegeTypes = always(req.collegeTypes ?? req.collegeType)
  const years = always(req.years ?? req.year)
  const rounds = always(req.rounds ?? req.round)
  const genders = always(req.genders ?? req.gender)

  if (quotas.length > 0) filter.quotas = quotas.map((q) => normalizeValue(q, QUOTA_ALIAS))
  if (states.length > 0) filter.states = states.map((s) => s.trim())
  if (collegeTypes.length > 0) filter.collegeTypes = collegeTypes.map((t) => t.trim())
  if (years.length > 0) filter.years = years
  if (rounds.length > 0) filter.rounds = rounds
  if (genders.length > 0) {
    filter.genders = genders.map((g) => normalizeValue(g, GENDER_ALIAS))
  }

  const { records, total } = queryRecords(filter)

  const results: PredictionResult[] = records.map((r) => ({
    institute: r.institute,
    state: r.state,
    collegeType: r.collegeType,
    degree: r.degree,
    program: r.program,
    quota: r.quota,
    category: r.category,
    gender: r.gender,
    openingRank: r.openingRank,
    closingRank: r.closingRank,
    round: r.round,
    year: r.year,
  }))

  return { results, total }
}

/** Exposed so the API route can echo the canonical seat type it resolved to. */
export function resolveCategory(category: string): string {
  return normalizeValue(category, CATEGORY_ALIAS)
}
