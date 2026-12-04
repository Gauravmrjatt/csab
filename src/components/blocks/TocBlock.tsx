import React from 'react'
import { BlockFrame } from './BlockFrame'
import type { TocEntry } from './toc'

interface TocBlockProps {
  heading?: string | null
  /** Built by BlockRenderer from the article's other block headings. */
  toc?: TocEntry[]
  embedded?: boolean
}

export function TocBlock({ heading = 'On this page', toc, embedded }: TocBlockProps) {
  // A two-item contents list adds noise instead of navigation.
  if (!toc || toc.length < 2) return null

  const label = heading?.trim() || 'On this page'

  return (
    <BlockFrame embedded={embedded}>
      <nav aria-label="Table of contents" className="rounded-xl border border-border bg-muted/30 p-6">
        <h2 className="mb-3 text-lg font-semibold">{label}</h2>
        <ol className="space-y-2 text-sm">
          {toc.map((entry) => (
            <li key={entry.anchor}>
              <a
                href={`#${entry.anchor}`}
                className="text-primary-navy underline-offset-4 hover:underline"
              >
                {entry.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </BlockFrame>
  )
}
