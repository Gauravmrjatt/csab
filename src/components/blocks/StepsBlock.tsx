import React from 'react'
import { BlockFrame } from './BlockFrame'
import { slugifyHeading } from '@/lib/anchor'

interface Step {
  title: string
  description?: string | null
  note?: string | null
  id?: string | null
}

interface StepsBlockProps {
  heading?: string | null
  intro?: string | null
  steps?: Step[] | null
  embedded?: boolean
}

export function StepsBlock({ heading, intro, steps, embedded }: StepsBlockProps) {
  if (!steps?.length) return null

  const anchor = slugifyHeading(heading)

  return (
    <BlockFrame embedded={embedded}>
      {heading && (
        <h2
          id={anchor || undefined}
          className="mb-4 text-3xl font-bold tracking-tight scroll-mt-24"
        >
          {heading}
        </h2>
      )}
      {intro && <p className="mb-8 text-muted-foreground">{intro}</p>}
      <ol className="space-y-6">
        {steps.map((step, index) => (
          <li key={step.id || index} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-navy text-sm font-semibold text-white"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">{step.title}</h3>
              {step.description && (
                <p className="mt-1 text-muted-foreground">{step.description}</p>
              )}
              {step.note && (
                <p className="mt-2 text-sm italic text-muted-foreground">{step.note}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </BlockFrame>
  )
}
