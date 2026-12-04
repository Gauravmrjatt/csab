'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MultiSelectProps {
  id: string
  /** Accessible name for the trigger, e.g. "Academic Program". */
  label: string
  /** Shown when nothing is selected, e.g. "All Programmes". */
  placeholder: string
  options: string[]
  /** Display text for a value, when the raw value isn't presentable. */
  optionLabel?: (value: string) => string
  selected: string[]
  onChange: (next: string[]) => void
  /** Adds a filter box — useful for the 400+ programme list. */
  searchable?: boolean
  /** Number of options above which the filter box appears automatically. */
  searchThreshold?: number
  disabled?: boolean
  className?: string
}

/**
 * Checkbox dropdown that allows selecting several values at once.
 *
 * A native `<select multiple>` needs ctrl/cmd-click and hides the current
 * selection, so this keeps the exact look of the single-value selects while
 * supporting multi-selection: click the trigger, tick any number of options,
 * click outside (or Done) to close.
 */
export function MultiSelect({
  id,
  label,
  placeholder,
  options,
  selected,
  onChange,
  optionLabel,
  searchable = false,
  searchThreshold = 12,
  disabled = false,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    setSearch('')
  }, [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, close])

  const visibleOptions = useMemo(() => {
    if (!search.trim()) return options
    const q = search.trim().toLowerCase()
    return options.filter((option) => option.toLowerCase().includes(q))
  }, [options, search])

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value],
    )
  }

  const display = (value: string) => (optionLabel ? optionLabel(value) : value)

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length === 1
        ? display(selected[0])
        : `${selected.length} selected`

  const showSearch = searchable || options.length > searchThreshold

  return (
    <div ref={containerRef} className={cn('relative mt-1', className)}>
      <button
        type="button"
        id={id}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="true"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-left text-xs shadow-sm transition-colors',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          selected.length > 0 ? 'text-foreground' : 'text-muted-foreground',
          open && 'ring-1 ring-ring',
        )}
      >
        <span className="truncate" title={selected.length === 1 ? display(selected[0]) : summary}>
          {summary}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {selected.length > 0 && (
            <span className="rounded-full bg-primary-navy/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary-navy tabular-nums">
              {selected.length}
            </span>
          )}
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform',
              open && 'rotate-180',
            )}
          />
        </span>
      </button>

      {open && (
        <div
          role="group"
          aria-label={`${label} options`}
          className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-border bg-popover shadow-lg"
        >
          {showSearch && (
            <div className="relative border-b border-border p-2">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}…`}
                aria-label={`Search ${label}`}
                className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-2 text-xs outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          )}

          <div className="max-h-60 overflow-y-auto py-1">
            {visibleOptions.length === 0 && (
              <p className="px-3 py-3 text-xs text-muted-foreground">No matches</p>
            )}
            {visibleOptions.map((option) => {
              const checked = selected.includes(option)
              return (
                <label
                  key={option}
                  className="flex cursor-pointer items-start gap-2 px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted/60"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(option)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--color-primary-navy,#0b2a4a)]"
                  />
                  <span className="leading-snug">{display(option)}</span>
                  {checked && <Check className="ml-auto mt-0.5 h-3 w-3 shrink-0 text-primary-navy" />}
                </label>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/30 px-3 py-2">
            <button
              type="button"
              onClick={() => onChange([])}
              disabled={selected.length === 0}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {selected.length} selected
            </span>
            <button
              type="button"
              onClick={close}
              className="text-[11px] font-semibold text-primary-navy transition-colors hover:underline"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
