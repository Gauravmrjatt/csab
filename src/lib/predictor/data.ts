/**
 * Runtime access layer for the JoSAA opening/closing rank dataset.
 *
 * `src/data/josaa-cutoffs.json` holds every published JoSAA seat- allotment rank
 * from 2016 to 2026 (~588k rows) in a dictionary-encoded form. Reading it with
 * `fs` (rather than a static `import`) keeps the 18 MB file out of the Next.js
 * bundle and lets us parse it lazily, once per server process.
 *
 * Rows stay in their compact 9-number tuple form in memory; full
 * `AllotmentRecord` objects are only materialised for the rows a query actually
 * matches. A filter pass over all 588k rows takes ~5ms.
 *
 * NOTE: this module is server-only. The client receives plain JSON over
 * `/api/predict`; only `FilterOptions` is imported on the client, and that as a
 * type-only import.
 */
import fs from 'fs'
import path from 'path'
import type { AllotmentRecord } from './types'
import {
  getCollegeType,
  getDegree,
  getState,
  findUnmappedInstitutes,
  type Degree,
} from './institute-meta'

// Tuple layout of `rows[i]`
const Y = 0 // year
const R = 1 // round
const I = 2 // institute index
const P = 3 // program index
const Q = 4 // quota index
const S = 5 // seat type index
const G = 6 // gender index
const O = 7 // opening rank
const C = 8 // closing rank

interface CompactFile {
  version: number
  generatedAt: string
  source: string
  institutes: string[]
  programs: string[]
  seats: string[]
  quotas: string[]
  genders: string[]
  rows: number[][]
}

interface LoadedDataset {
  file: CompactFile
  states: string[] // index-aligned with file.institutes
  collegeTypes: string[] // index-aligned with file.institutes
  degrees: Degree[] // index-aligned with file.programs
}

/** Filter options surfaced to the predictor form and to the results refine panel. */
export interface FilterOptions {
  categories: string[] // JoSAA seat types
  quotas: string[]
  states: string[]
  programs: string[]
  collegeTypes: string[]
  genders: string[]
  institutes: string[]
  years: number[]
  rounds: number[]
  degrees: Degree[]
  /** Degree-bucketed subsets, so a tab never offers an option with no data. */
  programsByDegree: Record<Degree, string[]>
  categoriesByDegree: Record<Degree, string[]>
  quotasByDegree: Record<Degree, string[]>
  collegeTypesByDegree: Record<Degree, string[]>
  /** Round numbers that exist for a given year (2017-2019 had 7, 2024/2026 have 5). */
  roundsByYear: Record<number, number[]>
}

/** Everything a query may restrict on. All string values are exact JoSAA values. */
export interface RecordFilter {
  /** Degree buckets the row's programme must belong to. */
  degrees?: Degree[]
  years?: number[]
  rounds?: number[]
  quotas?: string[]
  categories?: string[]
  genders?: string[]
  states?: string[]
  collegeTypes?: string[]
  programs?: string[]
  institutes?: string[]
  /** Eligibility: keep rows whose closing rank is at least this good. */
  minClosingRank?: number
  /** Hard ceiling on materialised rows, applied after sorting ascending. */
  limit?: number
}

const DATA_FILE = path.join(process.cwd(), 'src', 'data', 'josaa-cutoffs.json')

let cached: LoadedDataset | null = null
let cachedOptions: FilterOptions | null = null
let warnedMissingState = false

function loadDataset(): LoadedDataset {
  if (cached) return cached

  if (!fs.existsSync(DATA_FILE)) {
    throw new Error(
      `JoSAA dataset not found at ${DATA_FILE}. ` +
        `Run "pnpm generate:josaa" to build it from the source CSV.`,
    )
  }

  const file = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) as CompactFile

  if (!file.rows?.length || !file.institutes?.length) {
    throw new Error(`JoSAA dataset at ${DATA_FILE} is empty or malformed. Re-run "pnpm generate:josaa".`)
  }

  const states = file.institutes.map(getState)
  const collegeTypes = file.institutes.map(getCollegeType)
  const degrees = file.programs.map(getDegree)

  if (!warnedMissingState) {
    const unmapped = findUnmappedInstitutes(file.institutes)
    if (unmapped.length > 0) {
      warnedMissingState = true
      console.warn(
        `[predictor] ${unmapped.length} institute(s) have no state mapping and will show a blank state:\n` +
          unmapped.map((n) => `  - ${n}`).join('\n'),
      )
    }
  }

  cached = { file, states, collegeTypes, degrees }
  return cached
}

function sortNumbers(a: number, b: number): number {
  return a - b
}

function sortStrings(a: string, b: string): number {
  if (a === 'AI') return -1
  if (b === 'AI') return 1
  return a.localeCompare(b)
}

/** Builds the dropdown options for the predictor form. Cached with the dataset. */
export function getFilterOptions(): FilterOptions {
  if (cachedOptions) return cachedOptions
  const ds = loadDataset()
  const { file, degrees } = ds

  const categories = new Set<string>()
  const quotas = new Set<string>()
  const states = new Set<string>()
  const collegeTypes = new Set<string>()
  const genders = new Set<string>()
  const institutes = new Set<string>()
  const years = new Set<number>()
  const rounds = new Set<number>()

  const programsByDegree: Record<Degree, Set<string>> = {
    'B.Tech': new Set(),
    'B.Arch': new Set(),
    'B.Planning': new Set(),
    Other: new Set(),
  }
  const categoriesByDegree: Record<Degree, Set<string>> = {
    'B.Tech': new Set(),
    'B.Arch': new Set(),
    'B.Planning': new Set(),
    Other: new Set(),
  }
  const quotasByDegree: Record<Degree, Set<string>> = {
    'B.Tech': new Set(),
    'B.Arch': new Set(),
    'B.Planning': new Set(),
    Other: new Set(),
  }
  const collegeTypesByDegree: Record<Degree, Set<string>> = {
    'B.Tech': new Set(),
    'B.Arch': new Set(),
    'B.Planning': new Set(),
    Other: new Set(),
  }
  const roundsByYear = new Map<number, Set<number>>()

  for (const institute of file.institutes) {
    institutes.add(institute)
  }
  for (const program of file.programs) {
    programsByDegree[getDegree(program)].add(program)
  }

  for (let i = 0; i < ds.states.length; i++) {
    if (ds.states[i]) states.add(ds.states[i])
    if (ds.collegeTypes[i]) collegeTypes.add(ds.collegeTypes[i])
  }

  const rows = file.rows
  for (let n = 0; n < rows.length; n++) {
    const row = rows[n]
    const degree = degrees[row[P]]
    const year = row[Y]
    const round = row[R]

    years.add(year)
    rounds.add(round)
    quotas.add(file.quotas[row[Q]])
    categories.add(file.seats[row[S]])
    genders.add(file.genders[row[G]])

    quotasByDegree[degree].add(file.quotas[row[Q]])
    categoriesByDegree[degree].add(file.seats[row[S]])
    collegeTypesByDegree[degree].add(ds.collegeTypes[row[I]])

    let byYear = roundsByYear.get(year)
    if (!byYear) {
      byYear = new Set()
      roundsByYear.set(year, byYear)
    }
    byYear.add(round)
  }

  const flatten = (m: Record<Degree, Set<string>>): Record<Degree, string[]> => ({
    'B.Tech': [...m['B.Tech']].sort(sortStrings),
    'B.Arch': [...m['B.Arch']].sort(sortStrings),
    'B.Planning': [...m['B.Planning']].sort(sortStrings),
    Other: [...m.Other].sort(sortStrings),
  })

  const roundsByYearOut: Record<number, number[]> = {}
  for (const [year, set] of roundsByYear) {
    roundsByYearOut[year] = [...set].sort(sortNumbers)
  }

  const options: FilterOptions = {
    categories: [...categories].sort(sortStrings),
    quotas: [...quotas].sort(sortStrings),
    states: [...states].sort(),
    programs: [...programsByDegree['B.Tech'], ...programsByDegree['B.Arch'], ...programsByDegree['B.Planning'], ...programsByDegree.Other].sort(),
    collegeTypes: [...collegeTypes].sort(sortStrings),
    genders: [...genders].sort(),
    institutes: [...institutes].sort(),
    years: [...years].sort(sortNumbers),
    rounds: [...rounds].sort(sortNumbers),
    degrees: ['B.Tech', 'B.Arch', 'B.Planning', 'Other'],
    programsByDegree: flatten(programsByDegree),
    categoriesByDegree: flatten(categoriesByDegree),
    quotasByDegree: flatten(quotasByDegree),
    collegeTypesByDegree: flatten(collegeTypesByDegree),
    roundsByYear: roundsByYearOut,
  }

  cachedOptions = options
  return options
}

/**
 * Runs a filter pass over the compact rows and materialises the matches,
 * sorted by closing rank ascending (lowest to highest) — the table default.
 */
export function queryRecords(filter: RecordFilter): { records: AllotmentRecord[]; total: number } {
  const ds = loadDataset()
  const { file, states, collegeTypes, degrees } = ds
  const rows = file.rows

  const {
    degrees: wantDegrees,
    years: wantYears,
    rounds: wantRounds,
    quotas: wantQuotas,
    categories: wantCategories,
    genders: wantGenders,
    states: wantStates,
    collegeTypes: wantTypes,
    programs: wantPrograms,
    institutes: wantInstitutes,
    minClosingRank,
    limit,
  } = filter

  const degreeSet = wantDegrees && wantDegrees.length > 0 ? new Set(wantDegrees) : null
  const yearSet = wantYears && wantYears.length > 0 ? new Set(wantYears) : null
  const roundSet = wantRounds && wantRounds.length > 0 ? new Set(wantRounds) : null
  const quotaSet = wantQuotas && wantQuotas.length > 0 ? new Set(wantQuotas) : null
  const categorySet = wantCategories && wantCategories.length > 0 ? new Set(wantCategories) : null
  const genderSet = wantGenders && wantGenders.length > 0 ? new Set(wantGenders) : null
  const stateSet = wantStates && wantStates.length > 0 ? new Set(wantStates) : null
  const typeSet = wantTypes && wantTypes.length > 0 ? new Set(wantTypes) : null
  const programSet = wantPrograms && wantPrograms.length > 0 ? new Set(wantPrograms) : null
  const instituteSet = wantInstitutes && wantInstitutes.length > 0 ? new Set(wantInstitutes) : null
  const minClosing = typeof minClosingRank === 'number' ? minClosingRank : null

  const matched: number[][] = []

  for (let n = 0; n < rows.length; n++) {
    const row = rows[n]

    if (minClosing !== null && row[C] < minClosing) continue
    if (yearSet && !yearSet.has(row[Y])) continue
    if (roundSet && !roundSet.has(row[R])) continue
    if (quotaSet && !quotaSet.has(file.quotas[row[Q]])) continue
    if (categorySet && !categorySet.has(file.seats[row[S]])) continue
    if (genderSet && !genderSet.has(file.genders[row[G]])) continue
    if (degreeSet && !degreeSet.has(degrees[row[P]])) continue
    if (programSet && !programSet.has(file.programs[row[P]])) continue
    if (instituteSet && !instituteSet.has(file.institutes[row[I]])) continue
    if (stateSet && !stateSet.has(states[row[I]])) continue
    if (typeSet && !typeSet.has(collegeTypes[row[I]])) continue

    matched.push(row)
  }

  const total = matched.length

  // Lowest closing rank first, so the tightest-fitting colleges lead the table.
  matched.sort((a, b) => a[C] - b[C])

  const slice = typeof limit === 'number' && limit < matched.length ? matched.slice(0, limit) : matched

  const records: AllotmentRecord[] = new Array(slice.length)
  for (let n = 0; n < slice.length; n++) {
    const row = slice[n]
    const institute = file.institutes[row[I]]
    const program = file.programs[row[P]]
    records[n] = {
      institute,
      state: states[row[I]],
      collegeType: collegeTypes[row[I]],
      degree: degrees[row[P]],
      program,
      quota: file.quotas[row[Q]],
      category: file.seats[row[S]],
      gender: file.genders[row[G]],
      openingRank: row[O],
      closingRank: row[C],
      round: row[R],
      year: row[Y],
    }
  }

  return { records, total }
}
