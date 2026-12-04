'use client'

import React, { useState, useCallback, useMemo } from 'react'
import Link from 'next/link'
import {
  Loader2, AlertTriangle, Cpu, DraftingCompass, Map,
  Target, Info,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import type { PredictResponse } from '@/lib/predictor/types'
import type { FilterOptions } from '@/lib/predictor/filters'
import { degreesForTab, type Degree } from '@/lib/predictor/institute-meta'
import { MultiSelect } from './MultiSelect'
import dynamic from 'next/dynamic'

const PredictorResults = dynamic(() => import('./PredictorResults').then((m) => ({ default: m.PredictorResults })), {
  ssr: false,
})
import { PredictorLeaveWarning, useLeaveWarning } from './PredictorLeaveWarning'

interface PredictorFormProps {
  filterOptions: FilterOptions
}

type FormStatus = 'idle' | 'loading' | 'error'

type CourseGroup = 'main' | 'arch' | 'plan'

const COURSE_GROUPS: { id: CourseGroup; label: string; shortLabel: string; icon: React.ElementType }[] = [
  { id: 'main', label: 'B.Tech (Paper 1)', shortLabel: 'B.Tech', icon: Cpu },
  { id: 'arch', label: 'B.Arch (Paper 2A)', shortLabel: 'B.Arch', icon: DraftingCompass },
  { id: 'plan', label: 'B.Planning (Paper 2B)', shortLabel: 'B.Plan', icon: Map },
]

const EMPTY: string[] = []

/** Unions a degree-bucketed option list across the degrees a tab covers. */
function unionAcrossDegrees(
  source: Record<Degree, string[]>,
  degrees: Degree[],
): string[] {
  const seen = new Set<string>()
  for (const degree of degrees) {
    for (const value of source[degree] ?? EMPTY) seen.add(value)
  }
  return [...seen]
}

export function PredictorForm({ filterOptions }: PredictorFormProps) {
  const [courseGroup, setCourseGroup] = useState<CourseGroup>('main')

  const [rank, setRank] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [programs, setPrograms] = useState<string[]>([])
  const [quotas, setQuotas] = useState<string[]>([])
  const [states, setStates] = useState<string[]>([])
  const [collegeTypes, setCollegeTypes] = useState<string[]>([])
  const [years, setYears] = useState<string[]>([])
  const [rounds, setRounds] = useState<string[]>([])
  const [genders, setGenders] = useState<string[]>([])

  const [status, setStatus] = useState<FormStatus>('idle')
  const [error, setError] = useState('')
  const [response, setResponse] = useState<PredictResponse | null>(null)
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null)
  const [showLeaveWarning, setShowLeaveWarning] = useState(false)
  const [prevCourseGroup, setPrevCourseGroup] = useState<CourseGroup>(courseGroup)
  if (prevCourseGroup !== courseGroup) {
    setPrevCourseGroup(courseGroup)
    setCategories([])
    setPrograms([])
    setQuotas([])
  }

  const hasResults = response !== null
  useLeaveWarning(hasResults)

  React.useEffect(() => {
    if (!hasResults) return
    window.history.pushState(null, '', window.location.href)
    const handlePopState = () => setShowLeaveWarning(true)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [hasResults])

  const activeDegrees = useMemo(() => degreesForTab(courseGroup), [courseGroup])

  const availableCategories = useMemo(
    () => unionAcrossDegrees(filterOptions.categoriesByDegree, activeDegrees),
    [filterOptions.categoriesByDegree, activeDegrees],
  )

  const availableQuotas = useMemo(
    () => unionAcrossDegrees(filterOptions.quotasByDegree, activeDegrees),
    [filterOptions.quotasByDegree, activeDegrees],
  )

  const availablePrograms = useMemo(
    () => unionAcrossDegrees(filterOptions.programsByDegree, activeDegrees),
    [filterOptions.programsByDegree, activeDegrees],
  )

  const availableCollegeTypes = useMemo(
    () => unionAcrossDegrees(filterOptions.collegeTypesByDegree, activeDegrees),
    [filterOptions.collegeTypesByDegree, activeDegrees],
  )

  // State quota seats only exist on the B.Tech (Paper 1) tab.
  const availableStates = useMemo(() => {
    if (courseGroup !== 'main') return EMPTY
    return filterOptions.states
  }, [courseGroup, filterOptions.states])

  const availableYears = useMemo(
    () => [...filterOptions.years].sort((a, b) => b - a),
    [filterOptions.years],
  )

  // Rounds differ per year (2017–2019 had 7, 2024 and 2026 only 5), so the
  // options follow whichever years are selected — every round when none is.
  const availableRounds = useMemo(() => {
    if (years.length === 0) return filterOptions.rounds
    const set = new Set<number>()
    for (const year of years) {
      for (const round of filterOptions.roundsByYear[Number(year)] ?? []) set.add(round)
    }
    return [...set].sort((a, b) => a - b)
  }, [years, filterOptions.rounds, filterOptions.roundsByYear])

  const handleYearsChange = useCallback(
    (next: string[]) => {
      setYears(next)
      if (next.length === 0) return
      const allowed = new Set<number>()
      for (const year of next) {
        for (const round of filterOptions.roundsByYear[Number(year)] ?? []) allowed.add(round)
      }
      setRounds((prev) => prev.filter((round) => allowed.has(Number(round))))
    },
    [filterOptions.roundsByYear],
  )

  const availableGenders = useMemo(
    () => filterOptions.genders,
    [filterOptions.genders],
  )

  const handleConfirmLeave = useCallback(() => {
    setShowLeaveWarning(false)
    setResponse(null)
  }, [])

  const handleCancelLeave = useCallback(() => {
    setShowLeaveWarning(false)
  }, [])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setStatus('loading')
      setError('')
      setResponse(null)
      setCreditsRemaining(null)

      const rankNum = parseInt(rank, 10)
      if (!rank || isNaN(rankNum) || rankNum < 1 || rankNum > 1500000) {
        setError('Please enter a valid JEE Main All India Rank (1 – 15,00,000).')
        setStatus('idle')
        return
      }

      if (categories.length === 0) {
        setError('Please select your category.')
        setStatus('idle')
        return
      }

      try {
        const body: Record<string, unknown> = { rank: rankNum, categories, courseGroup }
        if (programs.length) body.programs = programs
        if (quotas.length) body.quotas = quotas
        if (states.length) body.states = states
        if (collegeTypes.length) body.collegeTypes = collegeTypes
        if (years.length) body.years = years.map(Number)
        if (rounds.length) body.rounds = rounds.map(Number)
        if (genders.length) body.genders = genders

        const res = await fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          if (res.status === 403 && data.code === 'PREDICTOR_ALREADY_USED') {
            setCreditsRemaining(0)
            setStatus('idle')
            return
          }
          throw new Error(data.error || 'Failed to get predictions.')
        }

        const data: PredictResponse = await res.json()
        setResponse(data)
        setCreditsRemaining(data.creditsRemaining)
        setStatus('idle')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
        setStatus('idle')
      }
    },
    [rank, categories, programs, quotas, states, collegeTypes, years, rounds, genders, courseGroup],
  )

  const handleReset = useCallback(() => {
    setResponse(null)
    setError('')
    setStatus('idle')
    setCreditsRemaining(null)
  }, [])

  if (creditsRemaining !== null && creditsRemaining <= 0 && !response) {
    return (
      <div className="rounded-2xl border border-border bg-card shadow-lg">
        <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
            <AlertTriangle className="h-7 w-7 text-amber-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-primary-navy">
              No Predictions Remaining
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              You have used all your prediction credits. To predict again, please
              purchase a new plan.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="bg-button-gold hover:bg-button-gold-hover text-primary-navy font-bold"
            >
              <Link href="/pricing">View Plans</Link>
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              className="border-primary-navy/20 text-primary-navy hover:bg-primary-navy/5"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (response) {
    return (
      <>
        <PredictorLeaveWarning
          open={showLeaveWarning}
          onOpenChange={(open) => {
            if (!open) handleCancelLeave()
          }}
          onConfirmLeave={handleConfirmLeave}
        />
        <PredictorResults response={response} onReset={handleReset} />
      </>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden">
      {/* Header */}
      <div className="border-b border-border bg-gradient-to-br from-primary-navy/[0.03] to-transparent px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-navy/10">
            <Target className="h-5 w-5 text-primary-navy" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-primary-navy">
              JEE College Predictor
            </h2>
            <p className="text-xs text-muted-foreground">
              Enter your rank to find colleges from official JoSAA 2016–2026 opening &amp; closing ranks.
            </p>
          </div>
        </div>
      </div>

      {/* Course Group Tabs */}
      <div className="border-b border-border bg-muted/20 px-6 pt-4 pb-0">
        <Tabs value={courseGroup} onValueChange={(v) => setCourseGroup(v as CourseGroup)}>
          <TabsList className="h-auto w-full gap-0 bg-transparent p-0">
            {COURSE_GROUPS.map((group) => {
              const Icon = group.icon
              const isActive = courseGroup === group.id
              return (
                <TabsTrigger
                  key={group.id}
                  value={group.id}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 rounded-t-lg rounded-b-none border-b-2 px-4 py-3 text-xs font-medium transition-all sm:text-sm',
                    isActive
                      ? 'border-primary-navy bg-card text-primary-navy shadow-sm'
                      : 'border-transparent text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{group.label}</span>
                  <span className="sm:hidden">{group.shortLabel}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        {/* Rank Input */}
        <div className="mb-5">
          <Label htmlFor="rank" className="text-sm font-semibold text-primary-navy">
            JEE All India Rank <span className="text-destructive">*</span>
          </Label>
          <div className="relative mt-1.5">
            <Input
              id="rank"
              type="number"
              min="1"
              max="1500000"
              placeholder="e.g. 50000"
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              className="h-11 pl-4 pr-12 text-base tabular-nums"
              required
              disabled={status === 'loading'}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              AIR
            </span>
          </div>
        </div>

        {/* Filters Section */}
        <div className="mb-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Filters
            </span>
            <div className="group relative">
              <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground/50 transition-colors hover:text-muted-foreground" />
              <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-lg border border-border bg-popover p-3 text-xs text-muted-foreground shadow-md opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100">
                Category is required. Every other filter is optional and supports multiple selections (matching any selected value).
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label htmlFor="category" className="text-xs font-medium text-muted-foreground">
                Category <span className="text-destructive">*</span>
              </Label>
              <MultiSelect
                id="category"
                label="Your category"
                placeholder="Select Category"
                options={availableCategories}
                selected={categories}
                onChange={setCategories}
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <Label htmlFor="program" className="text-xs font-medium text-muted-foreground">
                Academic Program
              </Label>
              <MultiSelect
                id="program"
                label="Academic Program"
                placeholder="All Programmes"
                options={availablePrograms}
                selected={programs}
                onChange={setPrograms}
                searchable
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <Label htmlFor="quota" className="text-xs font-medium text-muted-foreground">
                Quota
              </Label>
              <MultiSelect
                id="quota"
                label="Quota"
                placeholder="All Quotas"
                options={availableQuotas}
                selected={quotas}
                onChange={setQuotas}
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <Label htmlFor="year" className="text-xs font-medium text-muted-foreground">
                Year
              </Label>
              <MultiSelect
                id="year"
                label="Counselling year"
                placeholder="All Years (2016–2026)"
                options={availableYears.map(String)}
                selected={years}
                onChange={handleYearsChange}
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <Label htmlFor="round" className="text-xs font-medium text-muted-foreground">
                Round
              </Label>
              <MultiSelect
                id="round"
                label="Counselling round"
                placeholder="All Rounds"
                options={availableRounds.map(String)}
                optionLabel={(value) => `Round ${value}`}
                selected={rounds}
                onChange={setRounds}
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <Label htmlFor="gender" className="text-xs font-medium text-muted-foreground">
                Gender
              </Label>
              <MultiSelect
                id="gender"
                label="Gender"
                placeholder="All Genders"
                options={availableGenders}
                selected={genders}
                onChange={setGenders}
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <Label htmlFor="instituteType" className="text-xs font-medium text-muted-foreground">
                Institute Type
              </Label>
              <MultiSelect
                id="instituteType"
                label="Institute Type"
                placeholder="All Institute Types"
                options={availableCollegeTypes}
                selected={collegeTypes}
                onChange={setCollegeTypes}
                disabled={status === 'loading'}
              />
            </div>

            {courseGroup === 'main' && (
              <div>
                <Label htmlFor="state" className="text-xs font-medium text-muted-foreground">
                  State
                </Label>
                <MultiSelect
                  id="state"
                  label="State"
                  placeholder="All States"
                  options={availableStates}
                  selected={states}
                  onChange={setStates}
                  disabled={status === 'loading'}
                />
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            className="mb-4 flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/5 p-3.5 text-sm text-destructive"
            role="alert"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="submit"
            disabled={status === 'loading'}
            className="h-12 w-full bg-button-gold text-sm font-bold text-primary-navy shadow-sm hover:bg-button-gold-hover hover:shadow active:scale-[0.97] sm:w-auto sm:px-10"
          >
            {status === 'loading' ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analyzing your chances...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Target className="h-4 w-4" />
                Predict My College
              </span>
            )}
          </Button>
          {creditsRemaining !== null && creditsRemaining > 0 && (
            <span className="text-xs text-muted-foreground">
              {creditsRemaining} prediction{creditsRemaining !== 1 ? 's' : ''} remaining
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
