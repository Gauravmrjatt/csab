import React from 'react'
import { Media } from '@/payload-types'
import { slugifyHeading } from '@/lib/anchor'
import { BlockFrame } from './BlockFrame'

interface Feature {
  title: string
  description?: string | null
  icon?: (string | null) | Media
  id?: string | null
}

interface FeatureBlockProps {
  heading?: string | null
  items?: Feature[] | null
  embedded?: boolean
}

export function FeatureBlock({ heading, items, embedded }: FeatureBlockProps) {
  if (!items?.length) return null

  return (
    <BlockFrame embedded={embedded}>
      {heading && (
        <div className="mb-12 text-center">
          <h2
            id={slugifyHeading(heading) || undefined}
            className="text-3xl font-bold tracking-tight sm:text-4xl scroll-mt-24"
          >
            {heading}
          </h2>
        </div>
      )}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const iconUrl = typeof item.icon === 'object' ? item.icon?.url : null
          return (
            <div key={item.id || index} className="rounded-lg border p-6 transition hover:shadow-lg">
              {iconUrl && (
                <img src={iconUrl} alt="" className="mb-4 h-12 w-12" />
              )}
              <h3 className="text-xl font-semibold">{item.title}</h3>
              {item.description && (
                <p className="mt-2 text-muted-foreground">{item.description}</p>
              )}
            </div>
          )
        })}
      </div>
    </BlockFrame>
  )
}
