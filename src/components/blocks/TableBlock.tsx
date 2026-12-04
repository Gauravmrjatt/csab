import React from 'react'
import { BlockFrame } from './BlockFrame'
import { slugifyHeading } from '@/lib/anchor'

interface TableColumn {
  label: string
  id?: string | null
}

interface TableCell {
  value?: string | null
  id?: string | null
}

interface TableRow {
  cells?: TableCell[] | null
  id?: string | null
}

interface TableBlockProps {
  heading?: string | null
  caption?: string | null
  columns?: TableColumn[] | null
  rows?: TableRow[] | null
  embedded?: boolean
}

export function TableBlock({ heading, caption, columns, rows, embedded }: TableBlockProps) {
  if (!columns?.length || !rows?.length) return null

  const anchor = slugifyHeading(heading)

  return (
    <BlockFrame embedded={embedded}>
      {heading && (
        <h2
          id={anchor || undefined}
          className="mb-6 text-3xl font-bold tracking-tight scroll-mt-24"
        >
          {heading}
        </h2>
      )}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-primary-navy text-white">
              {columns.map((column, index) => (
                <th key={column.id || index} className="px-4 py-3 text-left font-semibold">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={row.id || rowIndex}
                className={rowIndex % 2 === 0 ? 'bg-card' : 'bg-muted/30'}
              >
                {columns.map((column, cellIndex) => (
                  <td key={column.id || cellIndex} className="px-4 py-3 align-top">
                    {row.cells?.[cellIndex]?.value || ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <p className="mt-3 text-sm text-muted-foreground">{caption}</p>}
    </BlockFrame>
  )
}
