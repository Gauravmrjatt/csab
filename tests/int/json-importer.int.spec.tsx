import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

afterEach(() => {
  cleanup()
})

import { JsonImporter } from '@/components/admin/JsonImporter'

function skeleton() {
  return document.getElementById('json-structure-preview') as HTMLTextAreaElement
}

function promptText() {
  return document.getElementById('ai-prompt-preview') as HTMLTextAreaElement
}

describe('JsonImporter', () => {
  it('only shows the default blocks in the skeleton and prompt', () => {
    render(<JsonImporter configKey="blogs" />)

    expect(skeleton().value).toContain('"contentBlock"')
    expect(skeleton().value).toContain('"faqBlock"')
    expect(skeleton().value).toContain('"ctaBlock"')

    // Not ticked by default — and not silently added.
    expect(skeleton().value).not.toContain('"features"')
    expect(skeleton().value).not.toContain('"quoteBlock"')
    expect(skeleton().value).not.toContain('"videoBlock"')

    expect(promptText().value).toContain('**faqBlock**')
    expect(promptText().value).not.toContain('**videoBlock**')
  })

  it('adds blocks the user ticks and never offers unimportable ones', () => {
    render(<JsonImporter configKey="blogs" />)

    fireEvent.click(screen.getByRole('button', { name: 'Select all' }))

    expect(skeleton().value).toContain('"features"')
    expect(skeleton().value).toContain('"quoteBlock"')
    expect(skeleton().value).toContain('"videoBlock"')

    // Blocks needing uploads / relationships stay out.
    expect(skeleton().value).not.toContain('"imageBlock"')
    expect(skeleton().value).not.toContain('"relatedPostsBlock"')
    expect(skeleton().value).not.toContain('"savedContentBlock"')

    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(skeleton().value).not.toContain('"contentBlock"')
  })

  it('rejects unknown blocks before hitting the API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<JsonImporter configKey="blogs" />)

    const paste = screen.getByPlaceholderText(/My Blogs/) as HTMLTextAreaElement
    fireEvent.change(paste, {
      target: {
        value: JSON.stringify({
          title: 'Test post',
          blocks: [{ blockType: 'hero', heading: 'Not a blog block' }],
        }),
      },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create Blogs' }))

    expect(await screen.findByText(/unknown block "hero"/)).toBeTruthy()
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('never posts plain-string rich text', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as any)

    render(<JsonImporter configKey="blogs" />)

    const paste = screen.getByPlaceholderText(/My Blogs/) as HTMLTextAreaElement
    fireEvent.change(paste, {
      target: {
        value: JSON.stringify({
          title: 'Test post',
          content: '',
          blocks: [{ blockType: 'contentBlock', heading: 'Heading', body: '' }],
        }),
      },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create Blogs' }))
    expect(await screen.findByText('blog post created!')).toBeTruthy()

    const init = fetchSpy.mock.calls[0][1] as RequestInit
    const body = JSON.parse(String(init.body))
    expect('content' in body).toBe(false)
    expect('body' in body.blocks[0]).toBe(false)

    fetchSpy.mockRestore()
  })

  it('accepts the generated skeleton', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as any)

    render(<JsonImporter configKey="blogs" />)

    const paste = screen.getByPlaceholderText(/My Blogs/) as HTMLTextAreaElement
    fireEvent.change(paste, { target: { value: skeleton().value } })

    fireEvent.click(screen.getByRole('button', { name: 'Create Blogs' }))

    expect(await screen.findByText('blog post created!')).toBeTruthy()
    fetchSpy.mockRestore()
  })
})
