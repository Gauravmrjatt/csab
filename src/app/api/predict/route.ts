import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getTotalCredits, decrementCredits } from '@/lib/queries'
import { checkLimit, extractClientIp } from '@/lib/rate-limit'
import { predict } from '@/lib/predictor/engine'
import type { PredictRequest, PredictResponse } from '@/lib/predictor/types'

const ANON_LIMIT = { limit: 15, windowMs: 60 * 60 * 1000 }
const AUTH_LIMIT = { limit: 120, windowMs: 60 * 60 * 1000 }

const MAX_BODY_BYTES = 16384
const MAX_RANK = 1_500_000
const MAX_STRING_LEN = 128
const MAX_LIST_ITEMS = 64

function sanitize(val: unknown, maxLen = MAX_STRING_LEN): string | undefined {
  if (typeof val !== 'string') return undefined
  const trimmed = val.trim().slice(0, maxLen)
  return trimmed.length > 0 ? trimmed : undefined
}

/** Accepts a single value or an array, returns a de-duplicated list. */
function sanitizeList(val: unknown, maxLen = MAX_STRING_LEN): string[] {
  const raw = Array.isArray(val) ? val : typeof val === 'string' ? [val] : []
  const out: string[] = []
  for (const item of raw.slice(0, MAX_LIST_ITEMS)) {
    const value = sanitize(item, maxLen)
    if (value && !out.includes(value)) out.push(value)
  }
  return out
}

function sanitizeInt(val: unknown, min: number, max: number): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val)) return undefined
  const n = Math.floor(val)
  if (n < min || n > max) return undefined
  return n
}

function sanitizeIntList(val: unknown, min: number, max: number): number[] {
  const raw = Array.isArray(val) ? val : typeof val === 'number' ? [val] : []
  const out: number[] = []
  for (const item of raw.slice(0, MAX_LIST_ITEMS)) {
    const value = sanitizeInt(item, min, max)
    if (value !== undefined && !out.includes(value)) out.push(value)
  }
  return out
}

export async function POST(request: Request) {
  try {
    const clientIp = extractClientIp(request)
    const user = await getCurrentUser()
    const { limit, windowMs } = user ? AUTH_LIMIT : ANON_LIMIT
    const rl = checkLimit(`predict:${user?.id ?? clientIp}`, { limit, windowMs })

    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rl.retryAfterSeconds),
            'X-RateLimit-Limit': String(limit),
            'X-RateLimit-Remaining': String(rl.remaining),
          },
        },
      )
    }

    const contentLength = request.headers.get('content-length')
    if (contentLength && parseInt(contentLength, 10) > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request body too large.' }, { status: 413 })
    }

    const body = (await request.json()) as Record<string, unknown>

    // Plural array fields are the canonical contract; the legacy singular
    // fields stay accepted so older clients keep working.
    const categories = sanitizeList(body.categories ?? body.category)
    if (categories.length === 0) {
      return NextResponse.json({ error: 'Category is required.' }, { status: 400 })
    }

    const rank = sanitizeInt(body.rank, 1, MAX_RANK)
    if (rank === undefined) {
      return NextResponse.json(
        { error: `A valid JEE Main rank (1–${MAX_RANK.toLocaleString('en-IN')}) is required.` },
        { status: 400 },
      )
    }

    const quotas = sanitizeList(body.quotas ?? body.quota)
    const states = sanitizeList(body.states ?? body.state)
    const programs = sanitizeList(body.programs ?? body.program)
    const genders = sanitizeList(body.genders ?? body.gender)
    const collegeTypes = sanitizeList(body.collegeTypes ?? body.collegeType)
    const courseGroup = sanitize(body.courseGroup, 16)
    const years = sanitizeIntList(body.years ?? body.year, 2016, 2100)
    const rounds = sanitizeIntList(body.rounds ?? body.round, 1, 30)

    const query: PredictRequest = { rank, categories }
    if (quotas.length > 0) query.quotas = quotas
    if (states.length > 0) query.states = states
    if (programs.length > 0) query.programs = programs
    if (genders.length > 0) query.genders = genders
    if (collegeTypes.length > 0) query.collegeTypes = collegeTypes
    if (courseGroup) query.courseGroup = courseGroup
    if (years.length > 0) query.years = years
    if (rounds.length > 0) query.rounds = rounds

    const { results, total } = predict(query)

    let isPremium = false
    let creditsRemaining = 0
    if (user) {
      creditsRemaining = await getTotalCredits(user.id)
      if (creditsRemaining > 0) {
        isPremium = true
      }
    }

    if (isPremium && results.length > 0) {
      await decrementCredits(user!.id)
      creditsRemaining = Math.max(0, creditsRemaining - 1)
    }

    const response: PredictResponse = {
      premium: isPremium,
      creditsRemaining,
      total,
      results,
    }

    return NextResponse.json(response, {
      headers: {
        'X-RateLimit-Limit': String(limit),
        'X-RateLimit-Remaining': String(rl.remaining),
      },
    })
  } catch (error) {
    console.error('Prediction error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 },
    )
  }
}
