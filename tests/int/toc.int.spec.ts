import { describe, expect, it } from 'vitest'
import { slugifyHeading } from '@/lib/anchor'
import { collectHeadings } from '@/components/blocks/toc'

describe('slugifyHeading', () => {
  it('lowercases and hyphenates', () => {
    expect(slugifyHeading('What is JoSAA Counselling?')).toBe('what-is-josaa-counselling')
  })

  it('drops apostrophes instead of turning them into separators', () => {
    expect(slugifyHeading("JoSAA's Choice Filling")).toBe('josaas-choice-filling')
  })

  it('returns an empty string for missing text', () => {
    expect(slugifyHeading(null)).toBe('')
  })
})

describe('collectHeadings', () => {
  it('builds entries from block headings, in order', () => {
    const entries = collectHeadings([
      { blockType: 'keyTakeawaysBlock', heading: 'Key takeaways' },
      { blockType: 'contentBlock', heading: 'What is JoSAA?' },
      { blockType: 'faqBlock', title: 'Frequently Asked Questions' },
    ])

    expect(entries).toEqual([
      { label: 'Key takeaways', anchor: 'key-takeaways' },
      { label: 'What is JoSAA?', anchor: 'what-is-josaa' },
      { label: 'Frequently Asked Questions', anchor: 'frequently-asked-questions' },
    ])
  })

  it('skips the TOC block itself and blocks without a heading', () => {
    const entries = collectHeadings([
      { blockType: 'tocBlock', heading: 'On this page' },
      { blockType: 'ctaBlock', heading: 'Talk to an expert' },
      { blockType: 'paragraphBlock', heading: 'Not rendered' },
      { blockType: 'contentBlock', heading: 'Real section' },
    ])

    expect(entries).toEqual([{ label: 'Real section', anchor: 'real-section' }])
  })

  it('deduplicates repeated headings', () => {
    const entries = collectHeadings([
      { blockType: 'contentBlock', heading: 'Eligibility' },
      { blockType: 'stepsBlock', heading: 'Eligibility' },
    ])

    expect(entries).toHaveLength(1)
  })

  it('tolerates a missing blocks array', () => {
    expect(collectHeadings(null)).toEqual([])
    expect(collectHeadings(undefined)).toEqual([])
  })
})
