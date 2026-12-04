import React from 'react'
import { Media } from '@/payload-types'
import { BlockFrame } from './BlockFrame'

interface ImageBlockProps {
  image: string | Media
  caption?: string | null
  alignment?: 'left' | 'center' | 'right' | null
  embedded?: boolean
}

export function ImageBlock({ image, caption, alignment = 'center', embedded }: ImageBlockProps) {
  const media = typeof image === 'object' ? image : null
  if (!media?.url) return null

  const alignmentClasses = {
    left: 'mr-auto',
    center: 'mx-auto',
    right: 'ml-auto',
  }

  return (
    <BlockFrame embedded={embedded} maxWidth="max-w-4xl">
      <figure className={alignmentClasses[alignment || 'center']}>
        <div className="overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media.url}
            alt={media.alt || caption || ''}
            loading="lazy"
            className="h-auto w-full"
          />
        </div>
        {caption && (
          <figcaption className="mt-3 text-center text-sm text-muted-foreground">
            {caption}
          </figcaption>
        )}
      </figure>
    </BlockFrame>
  )
}
