import React from 'react'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { cn } from '@/lib/utils'

type SectionTone = 'default' | 'cream' | 'navy' | 'muted'
type SectionDensity = 'normal' | 'tight' | 'roomy'

export interface BlockFrameProps {
  children: React.ReactNode
  /**
   * Render inside an article flow: no Section padding and no nested Container,
   * because the parent already provides both. Vertical rhythm is owned by
   * BlockRenderer's `layout="article"` wrapper.
   */
  embedded?: boolean
  maxWidth?: string
  tone?: SectionTone
  density?: SectionDensity
  sectionClassName?: string
  containerClassName?: string
  /** Extra classes for the embedded wrapper (background, rounding, inner padding). */
  className?: string
}

/**
 * Single source of truth for the chrome around a CMS block.
 *
 * Standalone (page) usage keeps the historical `<Section><Container>` shape so
 * existing pages render exactly as before. Embedded (article) usage renders a
 * bare wrapper so blocks line up with article prose instead of nesting a second
 * container and adding another 96px of vertical padding.
 */
export function BlockFrame({
  children,
  embedded = false,
  maxWidth,
  tone = 'default',
  density = 'normal',
  sectionClassName,
  containerClassName,
  className,
}: BlockFrameProps) {
  if (embedded) {
    return <div className={cn('w-full', className)}>{children}</div>
  }

  return (
    <Section
      tone={tone}
      density={density}
      // Only the default density has the padding the page-flow collapse is
      // calibrated against, so only those sections join the collapsed rhythm.
      className={cn(density === 'normal' && 'cms-block-section', sectionClassName)}
    >
      <Container className={cn(maxWidth, containerClassName)}>{children}</Container>
    </Section>
  )
}
