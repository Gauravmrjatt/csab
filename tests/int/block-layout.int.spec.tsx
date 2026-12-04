import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'

afterEach(() => {
  cleanup()
})

import { BlockRenderer } from '@/components/blocks'

const cta = (heading: string) => ({
  blockType: 'ctaBlock',
  heading,
  buttonText: 'Talk to a counsellor',
  buttonLink: '/contact',
})

describe('BlockRenderer layout', () => {
  it('wraps page blocks in the collapsed page flow and marks padded sections', () => {
    const { container } = render(<BlockRenderer blocks={[cta('One'), cta('Two')]} />)

    const flow = container.querySelector('.cms-page-flow')
    expect(flow).not.toBeNull()
    expect(flow?.children).toHaveLength(2)

    // Both are padded standalone sections, so CSS can collapse the doubled gap.
    expect(container.querySelectorAll('section.cms-block-section')).toHaveLength(2)

    // Page mode keeps the historical Section > Container chrome.
    expect(container.querySelectorAll('section > div')).toHaveLength(2)
  })

  it('renders article blocks inline without Section chrome or page flow', () => {
    const { container } = render(<BlockRenderer blocks={[cta('One'), cta('Two')]} layout="article" />)

    expect(container.querySelector('.cms-page-flow')).toBeNull()
    expect(container.querySelector('section')).toBeNull()
    expect(container.querySelector('.cms-block-section')).toBeNull()
    expect(container.querySelector('.space-y-12')).not.toBeNull()
  })

  it('keeps full-bleed hero blocks out of the collapsed rhythm', () => {
    const { container } = render(
      <BlockRenderer
        blocks={[{ blockType: 'hero', heading: 'Welcome', subheading: 'About us' }, cta('Two')]}
      />,
    )

    const flow = container.querySelector('.cms-page-flow')
    expect(flow?.children).toHaveLength(2)

    // The hero has no vertical padding of its own, so it must not be marked.
    expect(container.querySelectorAll('.cms-block-section')).toHaveLength(1)
    expect(container.querySelector('section')?.classList.contains('cms-block-section')).toBe(false)
  })

  it('returns nothing when there are no blocks', () => {
    const { container } = render(<BlockRenderer blocks={[]} />)
    expect(container.innerHTML).toBe('')
  })
})
