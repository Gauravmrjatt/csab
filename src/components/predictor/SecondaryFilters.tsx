'use client'

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { Search, ChevronDown, ChevronUp, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { PredictionResult } from '@/lib/predictor/types'

interface SecondaryFiltersProps {
  results: PredictionResult[]
  onFilterChange: (filtered: PredictionResult[]) => void
}

type FilterTab = 'seatType' | 'quota' | 'state' | 'program' | 'collegeType' | 'gender'

interface FilterState {
  seatType: string[]
  quota: string[]
  state: string[]
  program: string[]
  collegeType: string[]
  gender: string[]
}

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'seatType', label: 'Seat Type' },
  { id: 'quota', label: 'Quota' },
  { id: 'state', label: 'State' },
  { id: 'program', label: 'Programme' },
  { id: 'collegeType', label: 'College Type' },
  { id: 'gender', label: 'Gender' },
]

/** Tabs long enough to need a filter box rather than a plain checkbox grid. */
const SEARCHABLE: FilterTab[] = ['state', 'program']

function createEmptyFilters(): FilterState {
  return {
    seatType: [],
    quota: [],
    state: [],
    program: [],
    collegeType: [],
    gender: [],
  }
}

const QUOTA_SORT = (a: string, b: string) => {
  if (a === 'AI') return -1
  if (b === 'AI') return 1
  return a.localeCompare(b)
}


export function SecondaryFilters({ results, onFilterChange }: SecondaryFiltersProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('seatType')
  const [selectedFilters, setSelectedFilters] = useState<FilterState>(createEmptyFilters)
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [pendingFilters, setPendingFilters] = useState<FilterState>(createEmptyFilters)
  const [prevSelectedFilters, setPrevSelectedFilters] = useState(selectedFilters)
  if (prevSelectedFilters !== selectedFilters) {
    setPrevSelectedFilters(selectedFilters)
    setPendingFilters(selectedFilters)
  }

  const filterOptions = useMemo(() => {
    const seatTypes = new Set<string>()
    const quotas = new Set<string>()
    const states = new Set<string>()
    const programs = new Set<string>()
    const collegeTypes = new Set<string>()
    const genders = new Set<string>()

    for (const r of results) {
      if (r.category) seatTypes.add(r.category)
      if (r.quota) quotas.add(r.quota)
      if (r.state) states.add(r.state)
      if (r.program) programs.add(r.program)
      if (r.collegeType) collegeTypes.add(r.collegeType)
      if (r.gender) genders.add(r.gender)
    }

    return {
      seatTypes: Array.from(seatTypes).sort(),
      quotas: Array.from(quotas).sort(QUOTA_SORT),
      states: Array.from(states).sort(),
      programs: Array.from(programs).sort(),
      collegeTypes: Array.from(collegeTypes).sort(),
      genders: Array.from(genders).sort(),
    }
  }, [results])

  const optionsFor = useCallback(
    (tab: FilterTab): string[] => {
      switch (tab) {
        case 'seatType': return filterOptions.seatTypes
        case 'quota': return filterOptions.quotas
        case 'state': return filterOptions.states
        case 'program': return filterOptions.programs
        case 'collegeType': return filterOptions.collegeTypes
        case 'gender': return filterOptions.genders
      }
    },
    [filterOptions],
  )

  const searchedOptions = useMemo(() => {
    const options = optionsFor(activeTab)
    if (!SEARCHABLE.includes(activeTab) || !search.trim()) return options
    const q = search.toLowerCase()
    return options.filter((o) => o.toLowerCase().includes(q))
  }, [activeTab, search, optionsFor])

  useEffect(() => {
    const anySelected = Object.values(selectedFilters).some((arr) => arr.length > 0)
    if (!anySelected) {
      onFilterChange(results)
      return
    }

    const filtered = results.filter((r) => {
      if (selectedFilters.seatType.length > 0 && !selectedFilters.seatType.includes(r.category)) return false
      if (selectedFilters.quota.length > 0 && !selectedFilters.quota.includes(r.quota)) return false
      if (selectedFilters.state.length > 0 && !selectedFilters.state.includes(r.state)) return false
      if (selectedFilters.program.length > 0 && !selectedFilters.program.includes(r.program)) return false
      if (selectedFilters.collegeType.length > 0 && !selectedFilters.collegeType.includes(r.collegeType)) return false
      if (selectedFilters.gender.length > 0 && !selectedFilters.gender.includes(r.gender)) return false
      return true
    })

    onFilterChange(filtered)
  }, [selectedFilters, results, onFilterChange])

  const toggleFilter = useCallback((tab: FilterTab, value: string) => {
    setPendingFilters((prev) => {
      const arr = prev[tab]
      const newArr = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]
      return { ...prev, [tab]: newArr }
    })
  }, [])

  const toggleAll = useCallback((tab: FilterTab) => {
    setPendingFilters((prev) => {
      const options = optionsFor(tab)
      const current = prev[tab]
      const allSelected = current.length === options.length && options.length > 0
      return { ...prev, [tab]: allSelected ? [] : [...options] }
    })
  }, [optionsFor])

  const clearAll = useCallback(() => {
    setPendingFilters(createEmptyFilters())
  }, [])

  const confirmSelections = useCallback(() => {
    setSelectedFilters(pendingFilters)
    setSearch('')
  }, [pendingFilters])

  const activeFilterCount = useMemo(
    () => Object.values(selectedFilters).reduce((sum, arr) => sum + arr.length, 0),
    [selectedFilters],
  )

  const handleTabChange = useCallback((tab: FilterTab) => {
    setActiveTab(tab)
    setSearch('')
  }, [])

  const renderCheckboxItems = useCallback((
    options: string[],
    selected: string[],
    tab: FilterTab,
  ) => {
    if (options.length === 0) {
      return (
        <p className="px-3 py-4 text-sm text-muted-foreground">No options available.</p>
      )
    }
    return options.map((option) => {
      const isSelected = selected.includes(option)
      return (
        <label
          key={option}
          className={cn(
            'flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
            isSelected ? 'bg-primary-navy/10 text-primary-navy' : 'hover:bg-muted/50',
          )}
        >
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleFilter(tab, option)}
            className="h-4 w-4 rounded border-gray-300 text-primary-navy focus:ring-primary-navy/20"
          />
          <span className="flex-1 truncate" title={option}>{option}</span>
        </label>
      )
    })
  }, [toggleFilter])

  const activeOptions = optionsFor(activeTab)
  const showSearch = SEARCHABLE.includes(activeTab)

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-lg">🔍</span>
          <span className="text-sm font-semibold text-primary-navy">Refine Your Results</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-primary-navy px-2 py-0.5 text-xs font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-border">
          <div className="flex overflow-x-auto border-b border-border">
            {TABS.map((tab) => {
              const count = pendingFilters[tab.id].length
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors',
                    activeTab === tab.id
                      ? 'text-primary-navy after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary-navy'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className="ml-1.5 rounded-full bg-primary-navy/10 px-1.5 py-0.5 text-xs font-bold text-primary-navy">
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="p-4">
            <div className="mb-3 flex items-center gap-2">
              {showSearch && (
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={`Search ${TABS.find((t) => t.id === activeTab)?.label.toLowerCase()}...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 text-sm"
                  />
                </div>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleAll(activeTab)}
                className="ml-auto text-xs"
              >
                {pendingFilters[activeTab].length === activeOptions.length && activeOptions.length > 0
                  ? 'Deselect All'
                  : 'Select All'}
              </Button>
            </div>

            <div
              className={
                showSearch
                  ? 'max-h-64 space-y-0.5 overflow-y-auto'
                  : 'grid max-h-64 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3'
              }
            >
              {renderCheckboxItems(searchedOptions, pendingFilters[activeTab], activeTab)}
            </div>

            <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-4">
              {activeFilterCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="text-xs text-muted-foreground"
                >
                  <X className="mr-1 h-3 w-3" />
                  Clear All
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={confirmSelections}
                className="bg-primary-navy text-white hover:bg-primary-navy-dark"
              >
                Confirm Selections
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
