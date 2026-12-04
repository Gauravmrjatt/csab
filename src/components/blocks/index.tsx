import React from 'react'
import { HeroBlock } from './HeroBlock'
import { FeatureBlock } from './FeatureBlock'
import { CTABlock } from './CTABlock'
import { PricingBlock } from './PricingBlock'
import { FAQBlock } from './FAQBlock'
import { TestimonialBlock } from './TestimonialBlock'
import { RichTextBlock } from './RichTextBlock'
import { VideoBlock } from './VideoBlock'
import { CounsellorBlock } from './CounsellorBlock'
import { HelpdeskBlock } from './HelpdeskBlock'
import { ImageBlock } from './ImageBlock'
import { QuoteBlock } from './QuoteBlock'
import { AlertBlock } from './AlertBlock'
import { ComparisonTableBlock } from './ComparisonTableBlock'
import { RelatedPostsBlock } from './RelatedPostsBlock'
import { SavedContentBlock } from './SavedContentBlock'
import { TableBlock } from './TableBlock'
import { StepsBlock } from './StepsBlock'
import { KeyTakeawaysBlock } from './KeyTakeawaysBlock'
import { TocBlock } from './TocBlock'
import { collectHeadings } from './toc'

const blockComponents: Record<string, React.ComponentType<any>> = {
  hero: HeroBlock,
  features: FeatureBlock,
  cta: CTABlock,
  contentBlock: RichTextBlock,
  testimonials: TestimonialBlock,
  'pricing-block': PricingBlock,
  'faq-block': FAQBlock,
  faqBlock: FAQBlock,
  'feature-block': FeatureBlock,
  'video-block': VideoBlock,
  videoBlock: VideoBlock,
  'counsellor-block': CounsellorBlock,
  'helpdesk-block': HelpdeskBlock,
  'rich-text-block': RichTextBlock,
  imageBlock: ImageBlock,
  'quote-block': QuoteBlock,
  quoteBlock: QuoteBlock,
  'cta-block': CTABlock,
  ctaBlock: CTABlock,
  'alert-block': AlertBlock,
  alertBlock: AlertBlock,
  comparisonTable: ComparisonTableBlock,
  'comparison-table': ComparisonTableBlock,
  'related-posts-block': RelatedPostsBlock,
  relatedPostsBlock: RelatedPostsBlock,
  savedContentBlock: SavedContentBlock,
  tableBlock: TableBlock,
  stepsBlock: StepsBlock,
  keyTakeawaysBlock: KeyTakeawaysBlock,
  tocBlock: TocBlock,
}

export function BlockRenderer({
  blocks,
  layout = 'page',
}: {
  blocks: any[]
  /** `article` renders blocks inline with prose: no nested Section/Container, uniform 48px gaps. */
  layout?: 'page' | 'article'
}) {
  if (!blocks || blocks.length === 0) return null

  const embedded = layout === 'article'
  const toc = collectHeadings(blocks)

  const rendered = blocks.map((block, index) => {
    const Component = blockComponents[block.blockType]
    if (!Component) return null
    return <Component {...block} embedded={embedded} toc={toc} key={block.id || index} />
  })

  if (embedded) {
    return <div className="space-y-12">{rendered}</div>
  }

  // Page blocks are authored as standalone sections, each carrying its own
  // vertical padding. Stacked back to back that doubles the rhythm (96px + 96px
  // at lg). `cms-page-flow` collapses adjacent paddings to a single step while
  // leaving the first/last block's outer spacing and every background intact.
  return <div className="cms-page-flow">{rendered}</div>
}
