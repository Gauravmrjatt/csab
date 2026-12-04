import type { Degree } from './institute-meta'

/** One published JoSAA opening/closing rank row. */
export interface AllotmentRecord {
  institute: string
  state: string
  collegeType: string
  degree: Degree
  /** Academic programme, e.g. "Computer Science and Engineering (4 Years, Bachelor of Technology)". */
  program: string
  /** JoSAA quota: AI, HS, OS, AP, GO, JK, LA. */
  quota: string
  /** JoSAA seat type, e.g. OPEN, OBC-NCL, SC (PwD). */
  category: string
  gender: string
  openingRank: number
  closingRank: number
  round: number
  year: number
}

export interface PredictionResult {
  institute: string
  state: string
  collegeType: string
  degree: Degree
  program: string
  quota: string
  category: string
  gender: string
  openingRank: number
  closingRank: number
  round: number
  year: number
  chance?: 'Safe' | 'Likely' | 'Risky'
  probability?: number
}

export interface PredictRequest {
  /** JEE All India Rank (1 – 15,00,000). */
  rank: number
  /** Required JoSAA seat types, e.g. ["OPEN", "EWS"]. */
  categories: string[]
  /** Multi-value filters: a row matches when it matches ANY selected value. */
  quotas?: string[]
  states?: string[]
  programs?: string[]
  collegeTypes?: string[]
  years?: number[]
  rounds?: number[]
  genders?: string[]
  courseGroup?: string
}

export interface PredictResponse {
  premium: boolean
  creditsRemaining: number
  /** Number of rows matching the query, before any response cap. */
  total: number
  /** Rows returned to the client, capped at MAX_RESULTS and sorted ascending. */
  results: PredictionResult[]
}
