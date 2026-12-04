import React from 'react'
import { BlockFrame } from './BlockFrame'
import { slugifyHeading } from '@/lib/anchor'

interface Takeaway {
  text: string
  id?: string | null
}

interface KeyTakeawaysBlockProps {
  heading?: string | null
  items?: Takeaway[] | null
  embedded?: boolean
}

export function KeyTakeawaysBlock({
  heading = 'Key takeaways',
  items,
  embedded,
}: KeyTakeawaysBlockProps) {
  if (!items?.length) return null

  const label = heading?.trim() || 'Key takeaways'
  const anchor = slugifyHeading(label)

  return (
    <BlockFrame embedded={embedded}>
      <div className="rounded-xl border border-border bg-muted/30 p-6 sm:p-8">
        <h2
          id={anchor || undefined}
          className="mb-4 text-2xl font-bold tracking-tight scroll-mt-24"
        >
          {label}
        </h2>
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={item.id || index} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary-navy"
              />
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </BlockFrame>
  )
}
