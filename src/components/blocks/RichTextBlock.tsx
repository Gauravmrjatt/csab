import React from 'react'
import { RichText } from '@/components/shared/RichText'
import { slugifyHeading } from '@/lib/anchor'
import { BlockFrame } from './BlockFrame'

interface RichTextBlockProps {
  heading?: string
  body?: any
  content?: any
  embedded?: boolean
}

export function RichTextBlock({ heading, body, content, embedded }: RichTextBlockProps) {
  const richTextContent = content || body
  if (!richTextContent) return null

  return (
    <BlockFrame embedded={embedded} maxWidth="max-w-4xl">
      {heading && (
        <h2 id={slugifyHeading(heading) || undefined} className="mb-6 text-3xl font-bold scroll-mt-24">
          {heading}
        </h2>
      )}
      <div className="prose prose-lg max-w-none">
        <RichText content={richTextContent} />
      </div>
    </BlockFrame>
  )
}
