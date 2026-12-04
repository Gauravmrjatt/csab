import { describe, expect, it } from 'vitest'
import { Blogs } from '@/collections/Blogs'
import { Counselling } from '@/collections/Counselling'
import { DistrictContent } from '@/collections/DistrictContent'
import { Pages } from '@/collections/Pages'
import {
  IMPORTER_CONFIGS,
  blockImportability,
  buildAiPrompt,
  buildJsonSkeleton,
  normalizeRichTextFields,
  validateImportPayload,
} from '@/components/admin/importerConfig'

const COLLECTIONS: Record<string, any> = {
  pages: Pages,
  blogs: Blogs,
  counselling: Counselling,
  'district-content': DistrictContent,
}

function blocksFieldOf(collection: any, name: string) {
  const field = (collection.fields || []).find((f: any) => f.name === name && f.type === 'blocks')
  if (!field) throw new Error(`Collection ${collection.slug} has no blocks field "${name}"`)
  return field
}

describe('importer config <-> collection schema', () => {
  for (const [key, config] of Object.entries(IMPORTER_CONFIGS)) {
    describe(key, () => {
      const collection = COLLECTIONS[key]
      const schemaBlocks: any[] = blocksFieldOf(collection, config.blocksField).blocks

      it('declares every block the collection supports', () => {
        expect(config.blocks.map((b) => b.type).sort()).toEqual(
          schemaBlocks.map((b) => b.slug).sort(),
        )
      })

      it('declares the exact fields of every block', () => {
        for (const block of config.blocks) {
          const schema = schemaBlocks.find((b) => b.slug === block.type)
          expect(schema, `missing schema for ${block.type}`).toBeTruthy()

          expect(block.fields.map((f) => f.name).sort()).toEqual(
            schema.fields.map((f: any) => f.name).sort(),
          )

          for (const field of block.fields) {
            const schemaField = schema.fields.find((f: any) => f.name === field.name)
            expect(field.type, `${block.type}.${field.name} type`).toBe(schemaField.type)
            if (field.type === 'array') {
              expect(field.itemFields?.map((f) => f.name).sort()).toEqual(
                schemaField.fields.map((f: any) => f.name).sort(),
              )
            }
          }
        }
      })

      it('defaults to importable blocks only', () => {
        for (const type of config.defaultBlocks) {
          const block = config.blocks.find((b) => b.type === type)
          expect(block, `unknown default block ${type}`).toBeTruthy()
          expect(blockImportability(block!).importable, `${type} must be importable`).toBe(true)
        }
      })

      it('generates a skeleton that passes its own validation', () => {
        const skeleton = JSON.parse(buildJsonSkeleton(config, config.defaultBlocks))
        expect(validateImportPayload(config, skeleton)).toBeNull()
        expect(Array.isArray(skeleton[config.blocksField])).toBe(true)
        expect(
          skeleton[config.blocksField].map((b: any) => b.blockType).sort(),
        ).toEqual([...config.defaultBlocks].sort())
      })

      it('skeleton contains only the selected blocks', () => {
        const one = config.defaultBlocks[0]
        const skeleton = JSON.parse(buildJsonSkeleton(config, [one]))
        expect(skeleton[config.blocksField]).toHaveLength(1)
        expect(skeleton[config.blocksField][0].blockType).toBe(one)
      })

      it('prompt documents only the selected blocks', () => {
        const one = config.defaultBlocks[0]
        const other = config.blocks.find(
          (b) => b.type !== one && blockImportability(b).importable,
        )
        const prompt = buildAiPrompt(config, [one])
        expect(prompt).toContain(`**${one}**`)
        if (other) expect(prompt).not.toContain(`**${other.type}**`)
      })

      it('prompt carries the usage guidance of every selected block', () => {
        const blocks = config.blocks.filter((b) => blockImportability(b).importable)
        const prompt = buildAiPrompt(
          config,
          blocks.map((b) => b.type),
        )
        for (const block of blocks) {
          expect(block.guidance.length).toBeGreaterThan(40)
          expect(prompt).toContain(`How to use: ${block.guidance}`)
        }
      })

      it('prompt omits guidance for blocks that were not selected', () => {
        const selected = config.defaultBlocks[0]
        const skipped = config.blocks.find(
          (b) => b.type !== selected && blockImportability(b).importable,
        )
        if (!skipped) return
        const prompt = buildAiPrompt(config, [selected])
        expect(prompt).not.toContain(skipped.guidance)
      })

      it('rejects unknown block types', () => {
        const data = JSON.parse(buildJsonSkeleton(config, config.defaultBlocks))
        data[config.blocksField].push({ blockType: 'totallyMadeUpBlock' })
        const error = validateImportPayload(config, data)
        expect(error).toContain('unknown block "totallyMadeUpBlock"')
      })

      it('rejects fields the schema would silently drop', () => {
        const data = JSON.parse(buildJsonSkeleton(config, config.defaultBlocks))
        data[config.blocksField][0].notARealField = 'lost'
        const error = validateImportPayload(config, data)
        expect(error).toContain('notARealField')
      })

      it('rejects a missing required field', () => {
        const block = config.blocks.find((b) =>
          b.fields.some((f) => f.required && f.type !== 'array'),
        )
        if (!block) return
        const required = block.fields.find((f) => f.required && f.type !== 'array')!
        const data = JSON.parse(buildJsonSkeleton(config, [block.type]))
        delete data[config.blocksField][0][required.name]
        const error = validateImportPayload(config, data)
        expect(error).toContain(`missing required field "${required.name}"`)
      })

      it('rejects blocks sent under the wrong key', () => {
        if (config.blocksField !== 'content') return
        const data: any = { title: 'x', blocks: [] }
        expect(validateImportPayload(config, data)).toContain('expects its blocks in "content"')
      })
    })
  }
})

describe('normalizeRichTextFields', () => {
  const config = IMPORTER_CONFIGS.blogs

  it('drops empty rich text strings instead of storing them', () => {
    const data: any = {
      content: '',
      blocks: [{ blockType: 'contentBlock', heading: 'Heading', body: '' }],
    }

    const fixed = normalizeRichTextFields(config, data)

    expect(fixed).toEqual(['content', 'blocks[0].body'])
    expect('content' in data).toBe(false)
    expect('body' in data.blocks[0]).toBe(false)
  })

  it('converts plain text into a valid Lexical document', () => {
    const data: any = {
      blocks: [
        { blockType: 'contentBlock', heading: 'Heading', body: 'First para.\n\nSecond para.' },
      ],
    }

    normalizeRichTextFields(config, data)

    const body = data.blocks[0].body
    expect(body.root.type).toBe('root')
    expect(body.root.children).toHaveLength(2)
    expect(body.root.children[0].type).toBe('paragraph')
    expect(body.root.children[0].children[0].text).toBe('First para.')
    expect(body.root.children[1].children[0].text).toBe('Second para.')
  })

  it('leaves an existing Lexical value untouched', () => {
    const body = {
      root: {
        type: 'root',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', text: 'Already lexical', version: 1 }],
          },
        ],
      },
    }
    const data: any = { blocks: [{ blockType: 'contentBlock', heading: 'Heading', body }] }

    expect(normalizeRichTextFields(config, data)).toEqual([])
    expect(data.blocks[0].body).toBe(body)
  })

  it('keeps a valid empty document for required rich text', () => {
    const data: any = { blocks: [{ blockType: 'alertBlock', content: '' }] }

    normalizeRichTextFields(config, data)

    expect(data.blocks[0].content.root.type).toBe('root')
    expect(data.blocks[0].content.root.children).toEqual([])
  })

  it('never stores a string in a rich text field', () => {
    for (const [key, cfg] of Object.entries(IMPORTER_CONFIGS)) {
      const types = cfg.blocks.filter((b) => blockImportability(b).importable).map((b) => b.type)
      const data = JSON.parse(buildJsonSkeleton(cfg, types))
      normalizeRichTextFields(cfg, data)

      for (const field of cfg.basicFields) {
        if (field.type !== 'richText' || !(field.name in data)) continue
        expect(typeof data[field.name], `${key}.${field.name}`).not.toBe('string')
      }

      for (const block of data[cfg.blocksField] as any[]) {
        const def = cfg.blocks.find((b) => b.type === block.blockType)!
        for (const field of def.fields) {
          if (field.type !== 'richText' || !(field.name in block)) continue
          expect(typeof block[field.name], `${key}.${block.blockType}.${field.name}`).not.toBe(
            'string',
          )
          expect(block[field.name].root.type).toBe('root')
        }
      }
    }
  })
})

describe('markdown -> Lexical', () => {
  const config = IMPORTER_CONFIGS.blogs

  function body(markdown: string) {
    const data: any = { blocks: [{ blockType: 'contentBlock', heading: 'H', body: markdown }] }
    normalizeRichTextFields(config, data)
    return data.blocks[0].body.root.children
  }

  it('parses paragraphs with inline formatting', () => {
    const children = body('A **bold** and *italic* word.')
    expect(children).toHaveLength(1)
    expect(children[0].type).toBe('paragraph')
    expect(children[0].children.map((n: any) => [n.text, n.format])).toEqual([
      ['A ', 0],
      ['bold', 1],
      [' and ', 0],
      ['italic', 2],
      [' word.', 0],
    ])
  })

  it('parses bullet and numbered lists', () => {
    const [bullets, numbered] = body('- one\n- two\n\n1. first\n2. second')
    expect(bullets.type).toBe('list')
    expect(bullets.listType).toBe('bullet')
    expect(bullets.children).toHaveLength(2)
    expect(numbered.listType).toBe('number')
  })

  it('parses links and keeps internal paths', () => {
    const [paragraph] = body('See [the predictor](/predictor).')
    const link = paragraph.children.find((n: any) => n.type === 'link')
    expect(link.fields.url).toBe('/predictor')
    expect(link.children[0].text).toBe('the predictor')
  })

  it('clamps headings to h3 so the block heading stays the only H2', () => {
    const children = body('# Title\n\n## Section\n\n### Sub')
    expect(children.map((n: any) => n.tag)).toEqual(['h3', 'h3', 'h3'])
  })

  it('parses blockquotes', () => {
    const [quote] = body('> A quote worth pulling out.')
    expect(quote.type).toBe('quote')
  })
})

describe('article structure prompt', () => {
  const config = IMPORTER_CONFIGS.blogs
  const allTypes = config.blocks
    .filter((b) => blockImportability(b).importable)
    .map((b) => b.type)

  it('documents where every importable block belongs', () => {
    for (const block of config.blocks) {
      if (!blockImportability(block).importable) continue
      expect(block.placement, `${block.type} needs a placement`).toBeTruthy()
    }

    const prompt = buildAiPrompt(config, allTypes)
    expect(prompt).toContain('### Recommended Structure')
    for (const block of config.blocks) {
      if (!blockImportability(block).importable) continue
      expect(prompt).toContain(`**${block.type}** — ${block.placement}`)
    }
  })

  it('orders the structure section the way an article reads', () => {
    const prompt = buildAiPrompt(config, allTypes)
    const structure = prompt.slice(
      prompt.indexOf('### Recommended Structure'),
      prompt.indexOf('### SEO Group'),
    )
    const order = [...structure.matchAll(/\*\*(\w+)\*\*/g)].map((m) => m[1])

    expect(order.indexOf('keyTakeawaysBlock')).toBeLessThan(order.indexOf('contentBlock'))
    expect(order.indexOf('contentBlock')).toBeLessThan(order.indexOf('faqBlock'))
    expect(order.indexOf('faqBlock')).toBeLessThan(order.indexOf('ctaBlock'))
  })

  it('targets the current year instead of a hardcoded one', () => {
    const prompt = buildAiPrompt(config, allTypes)
    const year = new Date().getFullYear()

    expect(prompt).toContain(`| JEE Counselling ${year}"`)
    expect(prompt).not.toContain('JEE Counselling 2025')
  })
})

describe('faqBlock', () => {
  // Production documents already store FAQ blocks; the block and its field names
  // must keep existing on every collection that renders them.
  for (const key of ['pages', 'blogs', 'counselling'] as const) {
    it(`stays available on ${key} with its original field names`, () => {
      const config = IMPORTER_CONFIGS[key]
      expect(config.blocks.some((b) => b.type === 'faqBlock')).toBe(true)

      const schemaBlock = (blocksFieldOf(COLLECTIONS[key], config.blocksField).blocks as any[]).find(
        (b) => b.slug === 'faqBlock',
      )
      expect(schemaBlock).toBeTruthy()

      const customFields = (schemaBlock.fields as any[]).filter((f) => !f.name?.startsWith?.('_'))
      expect(customFields.map((f) => f.name)).toEqual(['title', 'items'])
      expect(customFields[1].fields.map((f: any) => f.name)).toEqual(['question', 'answer'])
    })
  }
})
