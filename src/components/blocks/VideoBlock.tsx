import React from 'react'
import { Media } from '@/payload-types'
import { slugifyHeading } from '@/lib/anchor'
import { BlockFrame } from './BlockFrame'

interface VideoBlockProps {
  title?: string | null
  videoUrl: string
  thumbnail?: (string | null) | Media
  description?: string | null
  embedded?: boolean
}

function getEmbedUrl(url: string): string | null {
  if (!url) return null

  const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/)
  if (youtubeMatch) return `https://www.youtube.com/embed/${youtubeMatch[1]}`

  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`

  return url
}

export function VideoBlock({ title, videoUrl, thumbnail, description, embedded }: VideoBlockProps) {
  const embedUrl = getEmbedUrl(videoUrl)

  return (
    <BlockFrame embedded={embedded} maxWidth="max-w-4xl">
      {title && (
        <div className="mb-8 text-center">
          <h2
            id={slugifyHeading(title) || undefined}
            className="text-3xl font-bold tracking-tight sm:text-4xl scroll-mt-24"
          >
            {title}
          </h2>
        </div>
      )}
      <div className="aspect-video overflow-hidden rounded-lg">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted">
            <p className="text-muted-foreground">Video not available</p>
          </div>
        )}
      </div>
      {description && <p className="mt-4 text-center text-muted-foreground">{description}</p>}
    </BlockFrame>
  )
}
