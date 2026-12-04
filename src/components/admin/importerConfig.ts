/**
 * Single source of truth for the JSON import panels.
 *
 * Every block the collection supports is declared once, here. The AI prompt,
 * the JSON skeleton, the block picker and the import-time validation are all
 * generated from this catalog, so they can never drift from each other (or
 * from the collection schema) again.
 *
 * When you add/rename a block or field in `src/collections/*`, update the
 * matching entry below — `tests/int/importer-config.int.spec.ts` checks that
 * the catalog stays in sync with the collection config.
 */
import { markdownToLexical } from '../../lib/lexical/markdown-to-lexical'

export type ImporterFieldType =
  | 'text'
  | 'textarea'
  | 'richText'
  | 'select'
  | 'array'
  | 'upload'
  | 'relationship'
  | 'date'
  | 'checkbox'

export type ImporterBlockField = {
  name: string
  type: ImporterFieldType
  required?: boolean
  options?: string[]
  defaultValue?: string
  /** Extra instruction shown to the AI writer. */
  note?: string
  itemFields?: ImporterBlockField[]
}

export type ImporterBlock = {
  type: string
  label: string
  description: string
  /** How the AI writer should (and should not) use this block. */
  guidance: string
  /** Where the block belongs in the article. Rendered as the structure section. */
  placement?: string
  fields: ImporterBlockField[]
  /** Example value for one instance of this block (blockType is added automatically). */
  example: Record<string, unknown>
}

export type ImporterBasicField = {
  name: string
  type: 'text' | 'textarea' | 'select' | 'array' | 'richText'
  required?: boolean
  description: string
  options?: string[]
  example?: unknown
  itemFields?: ImporterBlockField[]
}

export type ImporterSelect = {
  field: string
  apiPath: string
  label: string
}

export type ImporterConfig = {
  apiSlug: string
  entityNoun: string
  /** Name of the blocks field on the collection (`content` on pages, `blocks` elsewhere). */
  blocksField: string
  basicFields: ImporterBasicField[]
  blocks: ImporterBlock[]
  /** Block types ticked by default in the picker. */
  defaultBlocks: string[]
  requiredFields: string[]
  /** Block types that render the document's single H1 (at most one allowed). */
  h1BlockTypes: string[]
  hasDrafts: boolean
  requireSelect?: ImporterSelect
}

/**
 * The writer is told to target the current year, never a hardcoded one. A prompt
 * that says "2025" keeps producing stale titles a year later.
 */
const CURRENT_YEAR = new Date().getFullYear()

/* -------------------------------------------------------------------------- */
/*                               Block catalog                                */
/* -------------------------------------------------------------------------- */

const CONTENT_BLOCK: ImporterBlock = {
  type: 'contentBlock',
  label: 'Rich text section',
  description: 'A headed prose section. Use 2-3 of these for the body copy.',
  guidance:
    'This is where the actual explanation goes: what the process is, how it works, who is eligible, what happens next. Write the body in Markdown: 2-3 blocks of 150-250 words each, one idea per block, ordered the way a student would ask the questions. Use ### for sub-headings and - for bullet lists; never use a table or an image here. Do not repeat the hero subheading or the block heading in the first sentence.',
  placement:
    'The backbone of the article — 2-3 of these for the main explanation, after the key takeaways and table of contents.',
  fields: [
    { name: 'heading', type: 'text', note: 'render as H2' },
    {
      name: 'body',
      type: 'richText',
      note: 'Markdown body, 150-250 words: paragraphs, **bold**, *italic*, `code`, - bullets, 1. numbered lists, > quotes, [links](/internal-path), ### sub-headings. Never use # or ## (the block heading is already the H2) and never leave this empty.',
    },
  ],
  example: {
    heading: 'What is JoSAA Counselling?',
    body: 'JoSAA is the **single window** through which IITs, NITs, IIITs and GFTIs allot seats. Your rank decides *where* you can go; your choice list decides **what you get**.\n\n- Registration and choice filling happen online\n- Choices can be added, removed or reordered until locking\n- Seat allotment runs in six rounds\n\n### What your rank actually controls\n\nYour rank sets the range of branches open to you in each round, not the final outcome.',
  },
}

const FAQ_BLOCK: ImporterBlock = {
  type: 'faqBlock',
  label: 'FAQ list',
  description: 'Question/answer pairs. Great for the "People also ask" style queries.',
  guidance:
    'Use once, near the end. Write 4-8 questions a student or parent would actually type into Google, phrased as real questions ending with "?". Answers are 1-3 sentences (max ~60 words) and must add something new — do not restate what a contentBlock already said. Do not use it as a summary of the article.',
  placement: 'Near the end, after the prose, before the closing call to action.',
  fields: [
    { name: 'title', type: 'text', note: 'render as H2' },
    {
      name: 'items',
      type: 'array',
      itemFields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
  example: {
    title: 'Frequently Asked Questions',
    items: [
      {
        question: 'When does JEE counselling start?',
        answer: 'JoSAA counselling typically begins within a few weeks of the JEE result declaration.',
      },
    ],
  },
}

const CTA_BLOCK = (type: string, label: string): ImporterBlock => ({
  type,
  label,
  description: 'Closing call to action. Use exactly one, at the end.',
  guidance:
    'Use exactly once, as the final block. The heading states a benefit the reader gets, not a command ("Get a Rank-Based College List", not "Contact Us"). description is 1-2 sentences, buttonText 2-4 words, and buttonLink must be an internal path starting with "/" such as /contact or /pricing — never an external URL.',
  placement: 'The final block, exactly once.',
  fields: [
    { name: 'heading', type: 'text', required: true, note: 'render as H2' },
    { name: 'description', type: 'textarea' },
    { name: 'buttonText', type: 'text', required: true },
    {
      name: 'buttonLink',
      type: 'text',
      required: true,
      note: 'internal path starting with "/" (e.g. "/contact")',
    },
  ],
  example: {
    heading: 'Need Help with JEE Counselling?',
    description: 'Our experts guide you through every step of the counselling process.',
    buttonText: 'Talk to an Expert',
    buttonLink: '/contact',
  },
})

const FEATURES_BLOCK: ImporterBlock = {
  type: 'features',
  label: 'Feature grid',
  description: 'A grid of short title/description cards — dates, documents, eligibility.',
  guidance:
    'Use for anything scannable: key dates, documents required, eligibility, steps, or reasons to choose an option. 3-6 items. title is 2-5 words and description is under 15 words — this is a card grid, not prose, so never write full sentences or paragraphs. Do not include an icon.',
  placement:
    'After the section that introduces the facts, as a scannable recap. Use it instead of a long bullet list, not as the whole article.',
  fields: [
    { name: 'heading', type: 'text', note: 'render as H2' },
    {
      name: 'items',
      type: 'array',
      itemFields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'icon', type: 'upload', note: 'skip — cannot be generated' },
      ],
    },
  ],
  example: {
    heading: 'Key Documents Required',
    items: [
      { title: 'Class 12 Marksheet', description: 'Original plus photocopies' },
      { title: 'JEE Admit Card', description: 'Admit card copy' },
    ],
  },
}

const COMPARISON_TABLE_BLOCK: ImporterBlock = {
  type: 'comparisonTable',
  label: 'Comparison table',
  description: 'Label + up to three value columns. Use for fees, cutoffs or timelines.',
  guidance:
    'Use only when genuinely comparing 2-3 things side by side (courses, quotas, institute types, rounds, timelines). 3-6 rows. label is under 5 words and every cell is under 6 words or a short number. Never use it for prose or for a single column of facts — that belongs in the features block. Leave columnC as an empty string "" when only two columns are needed.',
  placement:
    'Wherever two or three options are compared, in place of the prose. Prefer tableBlock when the cases need real column headers.',
  fields: [
    { name: 'heading', type: 'text', note: 'render as H2' },
    {
      name: 'rows',
      type: 'array',
      itemFields: [
        { name: 'label', type: 'text', required: true },
        { name: 'columnA', type: 'text' },
        { name: 'columnB', type: 'text' },
        { name: 'columnC', type: 'text' },
      ],
    },
  ],
  example: {
    heading: 'Counselling At a Glance',
    rows: [
      { label: 'Registration', columnA: 'June', columnB: 'July', columnC: 'August' },
      { label: 'Seat allotment', columnA: 'Round 1', columnB: 'Round 2', columnC: 'Round 3' },
    ],
  },
}

const SAVED_CONTENT_BLOCK: ImporterBlock = {
  type: 'savedContentBlock',
  label: 'Saved content',
  description: 'Embeds an existing saved-content document.',
  guidance:
    'Requires the ID of an existing saved-content document, so it cannot be generated. Leave it out of the JSON and insert it in the admin panel after importing.',
  placement: 'Only in the admin panel — never in generated JSON.',
  fields: [
    {
      name: 'savedContent',
      type: 'relationship',
      required: true,
      note: 'saved-content document ID',
    },
  ],
  example: { savedContent: 'SAVED_CONTENT_ID' },
}

const IMAGE_BLOCK: ImporterBlock = {
  type: 'imageBlock',
  label: 'Image',
  description: 'A single uploaded image with caption.',
  guidance:
    'Requires an uploaded media ID, so it cannot be generated. Leave it out of the JSON and add images in the admin panel after importing. Never invent a media ID or an image URL.',
  placement: 'Only in the admin panel — never in generated JSON.',
  fields: [
    { name: 'image', type: 'upload', required: true, note: 'media ID' },
    { name: 'caption', type: 'text' },
    { name: 'alignment', type: 'select', options: ['left', 'center', 'right'], defaultValue: 'center' },
  ],
  example: { image: 'MEDIA_ID', caption: 'Caption', alignment: 'center' },
}

const RELATED_POSTS_BLOCK: ImporterBlock = {
  type: 'relatedPostsBlock',
  label: 'Related posts',
  description: 'Links to other blogs / guides.',
  guidance:
    'Requires IDs of existing posts, so it cannot be generated. Leave it out of the JSON and add related posts in the admin panel after importing. Never invent a document ID or a URL.',
  placement: 'Near the end, after the FAQ, before the closing call to action.',
  fields: [
    { name: 'title', type: 'text', note: 'section heading' },
    {
      name: 'posts',
      type: 'array',
      itemFields: [{ name: 'post', type: 'relationship', required: true, note: 'document ID' }],
    },
  ],
  example: { title: 'Related Reading', posts: [{ post: 'DOCUMENT_ID' }] },
}

const VIDEO_BLOCK: ImporterBlock = {
  type: 'videoBlock',
  label: 'Video embed',
  description: 'Embeds a video by URL (YouTube etc.).',
  guidance:
    'Use at most once, and only when the topic brief supplies a real video URL. Never invent a video URL or ID — if none is given, omit this block entirely. title is the video name (under 60 chars) and description is one sentence on what the viewer learns.',
  placement: 'After the section the video illustrates, never at the very top.',
  fields: [
    { name: 'title', type: 'text' },
    { name: 'videoUrl', type: 'text', required: true, note: 'full URL' },
    { name: 'thumbnail', type: 'upload', note: 'skip — cannot be generated' },
    { name: 'description', type: 'textarea' },
  ],
  example: {
    title: 'How JoSAA Choice Filling Works',
    videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID',
    description: 'A short walkthrough of the choice-filling step.',
  },
}

const QUOTE_BLOCK: ImporterBlock = {
  type: 'quoteBlock',
  label: 'Quote',
  description: 'Pulled-out quotation.',
  guidance:
    'Use at most once, for a single memorable line worth pulling out of the body. quote is under 25 words. Omit author unless a real, attributable person was given in the brief — never invent a named student or counsellor. Keep style as "default" unless there is a reason to highlight it.',
  placement: 'In the middle of the article, right after the point it supports.',
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'author', type: 'text' },
    { name: 'style', type: 'select', options: ['default', 'highlight', 'border'], defaultValue: 'default' },
  ],
  example: {
    quote: 'Choice filling decides more outcomes than the rank itself.',
    author: 'JEE Counselling Team',
    style: 'default',
  },
}

const ALERT_BLOCK: ImporterBlock = {
  type: 'alertBlock',
  label: 'Alert notice',
  description: 'Highlighted notice box for a deadline or rule change.',
  guidance:
    'Use only for a genuinely time-sensitive notice (a deadline, a rule change, a correction). One short notice per entry, one or two sentences, Markdown allowed for emphasis. Do not use it for general advice or as a summary.',
  placement: 'Immediately after the opening, only when there is a live deadline or rule change.',
  fields: [
    {
      name: 'content',
      type: 'richText',
      required: true,
      note: 'Markdown, one or two sentences, e.g. "Last date: **15 July**"',
    },
    {
      name: 'type',
      type: 'select',
      options: ['info', 'warning', 'success', 'error'],
      defaultValue: 'info',
    },
  ],
  example: { content: 'Registration closes on **15 July**.', type: 'info' },
}

const HERO_BLOCK: ImporterBlock = {
  type: 'hero',
  label: 'Hero',
  description: 'Page header. It supplies the page H1, so use at most one.',
  guidance:
    'Use at most once, always as the first block. heading is the single H1: primary keyword + year + audience, under 70 characters, no clickbait and no site name. subheading is one sentence (under 160 characters) that expands the promise. ctaText is 2-4 words and ctaLink an internal path starting with "/". Do not add a second H1 anywhere else.',
  placement: 'First block, pages only.',
  fields: [
    { name: 'heading', type: 'text', required: true, note: 'the H1 — must include the primary keyword' },
    { name: 'subheading', type: 'textarea' },
    { name: 'backgroundImage', type: 'upload', note: 'skip — cannot be generated' },
    { name: 'ctaText', type: 'text' },
    { name: 'ctaLink', type: 'text', note: 'internal path starting with "/"' },
  ],
  example: {
    heading: `JEE Counselling ${CURRENT_YEAR}: Complete Guide for Tamil Nadu Students`,
    subheading:
      `Everything you need to know about TN JEE counselling ${CURRENT_YEAR} — registration, merit list and seat allotment.`,
    ctaText: 'Get Expert Guidance',
    ctaLink: '/contact',
  },
}

const TESTIMONIALS_BLOCK: ImporterBlock = {
  type: 'testimonials',
  label: 'Testimonials',
  description: 'Student/parent quotes with attribution.',
  guidance:
    'Use only with realistic, generic attributions (first name + initial, e.g. "Aarav S."). 2-4 items. quote is 1-2 sentences in the student\'s own voice, under 30 words, about the experience of counselling. Never invent specific ranks, scores, fees or college names, and never use a real person\'s full name.',
  placement: 'After the benefits or prose, before the closing call to action.',
  fields: [
    { name: 'heading', type: 'text', note: 'render as H2' },
    {
      name: 'testimonials',
      type: 'array',
      itemFields: [
        { name: 'name', type: 'text', required: true },
        { name: 'quote', type: 'textarea', required: true },
        { name: 'image', type: 'upload', note: 'skip — cannot be generated' },
        { name: 'designation', type: 'text' },
      ],
    },
  ],
  example: {
    heading: 'What Students Say',
    testimonials: [
      {
        name: 'Aarav S.',
        quote: 'The choice-filling session saved me from a costly mistake.',
        designation: `JEE Main ${CURRENT_YEAR}`,
      },
    ],
  },
}

/* -------------------------------------------------------------------------- */
/*                        Article structure blocks                            */
/* -------------------------------------------------------------------------- */

const KEY_TAKEAWAYS_BLOCK: ImporterBlock = {
  type: 'keyTakeawaysBlock',
  label: 'Key takeaways',
  description: '3-5 one-sentence answers, rendered as a highlighted box near the top.',
  guidance:
    'Use once, as the first or second block. 3-5 items, each a single flat sentence under 20 words that answers a question the reader actually arrived with. No links, no headings, no "in this article". Each item must stand on its own out of context, because this is the block search engines and AI assistants quote.',
  placement: 'First, before the table of contents and the prose.',
  fields: [
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'Key takeaways',
      note: 'render as H2 — keep the default unless there is a better label',
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      itemFields: [
        {
          name: 'text',
          type: 'textarea',
          required: true,
          note: 'one sentence, under 20 words, no links',
        },
      ],
    },
  ],
  example: {
    heading: 'Key takeaways',
    items: [
      { text: 'JoSAA is the single window for IIT, NIT, IIIT and GFTI seats.' },
      { text: 'Your rank sets the range of branches; your choice list decides what you get.' },
      { text: 'Locking choices is optional but freezes your order for later rounds.' },
    ],
  },
}

const TABLE_BLOCK: ImporterBlock = {
  type: 'tableBlock',
  label: 'Table',
  description: 'A table with real column headers. Use for comparisons, fees, dates and cutoffs.',
  guidance:
    'Use instead of prose whenever three or more facts line up across two or more things (JoSAA vs CSAB, fees by institute type, round-wise dates, seat matrix). 2-5 columns and 2-8 rows. The first column is the row label; every row must have exactly one cell per column, in the same order. Keep cells under 8 words. Never invent exact cutoffs, fees or dates — if the brief does not give the number, write a qualitative value such as "Varies by institute". caption is one line naming the source and year.',
  placement:
    'Wherever the reader has to compare things or read numbers — usually in the middle, after the section that introduces the topic.',
  fields: [
    { name: 'heading', type: 'text', note: 'render as H2' },
    { name: 'caption', type: 'text', note: `source line, e.g. "Source: JoSAA ${CURRENT_YEAR}"` },
    {
      name: 'columns',
      type: 'array',
      required: true,
      note: '2-5 columns, first is the row label',
      itemFields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'rows',
      type: 'array',
      required: true,
      note: '2-8 rows',
      itemFields: [
        {
          name: 'cells',
          type: 'array',
          required: true,
          note: 'exactly one {value} per column, same order as columns',
          itemFields: [{ name: 'value', type: 'text' }],
        },
      ],
    },
  ],
  example: {
    heading: 'JoSAA vs CSAB',
    caption: `Source: JoSAA and CSAB ${CURRENT_YEAR}`,
    columns: [{ label: 'Aspect' }, { label: 'JoSAA' }, { label: 'CSAB' }],
    rows: [
      {
        cells: [
          { value: 'Institutes' },
          { value: 'IITs, NITs, IIITs, GFTIs' },
          { value: 'NITs, IIITs, GFTIs' },
        ],
      },
      {
        cells: [
          { value: 'Rounds' },
          { value: 'Six' },
          { value: 'Two special rounds' },
        ],
      },
    ],
  },
}

const STEPS_BLOCK: ImporterBlock = {
  type: 'stepsBlock',
  label: 'Numbered steps',
  description: 'An ordered process — registration, choice filling, document verification.',
  guidance:
    'Use only when the reader has to do things in a fixed order. 3-8 steps, numbered by the renderer, so never write "Step 1" in the title. title is 3-6 words in the imperative ("Register on the JoSAA portal"); description is one or two sentences on what happens and what to keep ready; note is an optional short warning such as "Do not lock choices before checking the final round". If the content is an explanation rather than a sequence, use a contentBlock instead.',
  placement:
    'Where the article explains a process — usually after the overview, before the FAQ.',
  fields: [
    { name: 'heading', type: 'text', note: 'render as H2' },
    { name: 'intro', type: 'textarea', note: 'one sentence setting up the process' },
    {
      name: 'steps',
      type: 'array',
      required: true,
      note: '3-8 steps, in order',
      itemFields: [
        { name: 'title', type: 'text', required: true, note: 'imperative, 3-6 words' },
        { name: 'description', type: 'textarea', note: 'one or two sentences' },
        { name: 'note', type: 'text', note: 'optional warning or tip' },
      ],
    },
  ],
  example: {
    heading: 'JoSAA Registration in 5 Steps',
    intro: 'Registration opens right after the JEE Advanced result and closes before round 1.',
    steps: [
      {
        title: 'Create your JoSAA account',
        description: 'Use your JEE Main application number and date of birth to log in.',
      },
      {
        title: 'Fill your choices',
        description: 'Add every institute and branch you would accept, in order of preference.',
        note: 'Add more choices than you think you need — you can reorder them until locking.',
      },
    ],
  },
}

const TOC_BLOCK: ImporterBlock = {
  type: 'tocBlock',
  label: 'Table of contents',
  description: 'Jump links built automatically from the article’s other block headings.',
  guidance:
    'Use once, after the key takeaways and before the first contentBlock, only when the article has three or more headed blocks. It takes no content: the renderer builds the links from the other blocks’ headings, so make every block heading short and unique. Never list the sections yourself.',
  placement: 'Right after the key takeaways, before the prose.',
  fields: [
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'On this page',
      note: 'small label above the links',
    },
  ],
  example: { heading: 'On this page' },
}

/* -------------------------------------------------------------------------- */
/*                            Importability rules                             */
/* -------------------------------------------------------------------------- */

const UNGENERATABLE: ImporterFieldType[] = ['upload', 'relationship']

/**
 * A block can only be generated by the AI writer when every *required* field is
 * something it can produce: text, or Markdown (which the importer converts to
 * Lexical). Required uploads and relationships need an existing document ID, so
 * those blocks have to be added in the admin panel.
 */
export function blockImportability(block: ImporterBlock): {
  importable: boolean
  reason?: string
} {
  const check = (fields: ImporterBlockField[], path: string): string | null => {
    for (const f of fields) {
      const label = path ? `${path}[].${f.name}` : f.name
      if (f.required && UNGENERATABLE.includes(f.type)) {
        return `${label} is a required ${f.type === 'relationship' ? 'relationship' : f.type === 'upload' ? 'upload' : 'rich text'} field`
      }
      if (f.type === 'array' && f.itemFields) {
        const nested = check(f.itemFields, label)
        if (nested) return nested
      }
    }
    return null
  }
  const reason = check(block.fields, '')
  return reason ? { importable: false, reason } : { importable: true }
}

export function importableBlocks(config: ImporterConfig): ImporterBlock[] {
  return config.blocks.filter((b) => blockImportability(b).importable)
}

/* -------------------------------------------------------------------------- */
/*                          Prompt / skeleton builders                        */
/* -------------------------------------------------------------------------- */

/**
 * Rough reading order for an article. Used to order the block docs and the
 * structure section in the prompt; unlisted types sort last.
 */
const ARTICLE_ORDER = [
  'hero',
  'keyTakeawaysBlock',
  'tocBlock',
  'alertBlock',
  'contentBlock',
  'stepsBlock',
  'tableBlock',
  'comparisonTable',
  'features',
  'videoBlock',
  'quoteBlock',
  'testimonials',
  'imageBlock',
  'savedContentBlock',
  'faqBlock',
  'relatedPostsBlock',
  'cta',
  'ctaBlock',
]

function sortForArticle(blocks: ImporterBlock[]): ImporterBlock[] {
  const rank = (block: ImporterBlock) => {
    const index = ARTICLE_ORDER.indexOf(block.type)
    return index === -1 ? ARTICLE_ORDER.length : index
  }
  return [...blocks].sort((a, b) => rank(a) - rank(b))
}

const SEO_EXAMPLE = {
  metaTitle: `JEE Counselling ${CURRENT_YEAR}: Complete Guide | JEE`,
  metaDescription: `Complete guide to JEE counselling ${CURRENT_YEAR} — registration, merit list, choice filling and seat allotment explained for students and parents. Get expert help now.`,
  keywords: [{ keyword: `JEE counselling ${CURRENT_YEAR}` }, { keyword: 'JEE seat allotment' }],
  noIndex: false,
}

function describeField(field: ImporterBlockField, indent: string): string {
  const bits: string[] = [field.type]
  if (field.required) bits.push('required')
  if (field.type === 'select' && field.options?.length) {
    bits.push(`one of: ${field.options.map((o) => `"${o}"`).join(' | ')}`)
  }
  const note = field.note ? ` — ${field.note}` : ''
  const head = `${indent}- ${field.name} (${bits.join(', ')})${note}`
  if (field.type === 'array' && field.itemFields?.length) {
    const items = field.itemFields.map((item) => describeField(item, indent + '  ')).join('\n')
    return `${head}\n${items}`
  }
  return head
}

export function selectedBlocks(config: ImporterConfig, types: string[]): ImporterBlock[] {
  const byType = new Map(config.blocks.map((b) => [b.type, b]))
  return types
    .map((type) => byType.get(type))
    .filter((block): block is ImporterBlock => Boolean(block))
}

/** JSON skeleton containing exactly the ticked blocks. */
export function buildJsonSkeleton(config: ImporterConfig, types: string[]): string {
  const doc: Record<string, unknown> = {}

  for (const field of config.basicFields) {
    doc[field.name] =
      field.example !== undefined ? field.example : field.type === 'array' ? [] : ''
  }

  doc[config.blocksField] = selectedBlocks(config, types).map((block) => ({
    blockType: block.type,
    ...block.example,
  }))

  doc.seo = SEO_EXAMPLE

  return JSON.stringify(doc, null, 2)
}

/** AI prompt that documents only the ticked blocks. */
export function buildAiPrompt(config: ImporterConfig, types: string[]): string {
  // Document (and order) the blocks the way the finished article reads.
  const blocks = sortForArticle(selectedBlocks(config, types))

  const basicFields = config.basicFields
    .map((f) => {
      const bits: string[] = [f.type]
      if (f.required) bits.push('required')
      if (f.type === 'select' && f.options?.length) {
        bits.push(`one of: ${f.options.map((o) => `"${o}"`).join(', ')}`)
      }
      return `- ${f.name} (${bits.join(', ')}) — ${f.description}`
    })
    .join('\n')

  const blockDocs = blocks.length
    ? blocks
        .map((block, i) => {
          const fields = block.fields.map((f) => describeField(f, '   ')).join('\n')
          return `${i + 1}. **${block.type}** — ${block.description}\n   How to use: ${block.guidance}\n   Fields:\n${fields}`
        })
        .join('\n')
    : '(none selected — use only the basic fields above)'

  const structure = blocks
    .filter((block) => block.placement)
    .map((block, i) => `${i + 1}. **${block.type}** — ${block.placement}`)
    .join('\n')

  const blockTypes = blocks.map((b) => b.type)
  const h1Source = config.h1BlockTypes.length
    ? `the ${config.h1BlockTypes[0]} block heading`
    : 'the title field'
  const h1RuleLong = config.h1BlockTypes.length
    ? `The ${config.entityNoun} has EXACTLY ONE H1 — ${h1Source}. Every other block heading must be an H2/H3 subheading and must not repeat the H1 text verbatim.`
    : `The ${config.entityNoun} has EXACTLY ONE H1 — ${h1Source}, rendered by the page template. All block headings (${blockTypes.join(', ') || 'none'}) must be H2/H3 subheadings and must not repeat the title verbatim.`

  const example = buildJsonSkeleton(config, types)

  return `You are an SEO content writer for JEE counselling (engineering admissions in India). Generate a complete Payload CMS ${config.entityNoun} entry in JSON format.

## Target Topic
[PASTE YOUR TOPIC HERE]

## Collection Schema
The ${config.entityNoun} has these fields:

### Basic Fields
${basicFields}

### Blocks ("${config.blocksField}" array)
Use ONLY these block types. Use as many as the topic needs — a short, well-structured article beats a padded one.
${blockDocs}

${structure ? `### Recommended Structure\nOrder the blocks like this. Move or skip one only when the topic clearly calls for it.\n${structure}\n` : ''}
### SEO Group
- metaTitle (text) — 50-60 chars, include the target keyword, end with "| JEE Counselling ${CURRENT_YEAR}"
- metaDescription (textarea) — 150-160 chars, start with the primary keyword, include the year, end with a CTA
- keywords — array of objects: [{"keyword": "..."}, {"keyword": "..."}, ...] — 5-10 long-tail and short-tail JEE counselling keywords
- noIndex (boolean) — always false

## SEO Rules
1. Primary keyword in: metaTitle, metaDescription, and the single H1 (${h1Source})
2. Meta title format: "[Primary Keyword] | JEE Counselling ${CURRENT_YEAR}"
3. Meta description: start with primary keyword, include the year, end with CTA
4. Keywords: mix head terms, long-tail, and related terms
5. Tone: target Indian parents and students (class 12 / droppers)
6. SINGLE-H1 RULE: ${h1RuleLong}
7. Do not fabricate specific dates, ranks, fees, or statistics. Use general phrasing (e.g. "typically begins in July") unless the target topic provides exact facts. This applies to every block, including tableBlock cells.
8. Write substantive, helpful content: 900-1600 words of real prose across the blocks, not a skeleton of headings.
9. Body copy goes in contentBlock.body as Markdown. Supported syntax: paragraphs separated by a blank line, ### sub-headings, **bold**, *italic*, \`code\`, - bullet lists, 1. numbered lists, > quotes, and [text](/internal-path) links. Never use # or ## in a body, and never write raw HTML or Markdown tables.
10. Do not repeat the same fact twice. If a number belongs in a table, explain it in prose and do not restate the whole table in a sentence.
11. Use ONLY the fields listed above. Any other field is silently dropped by the CMS.

## Output Format
Respond ONLY with valid JSON. Example shape:

${example}

Do NOT include any explanation, markdown code fences, or any text outside the JSON object. Output ONLY the JSON.`
}

/* -------------------------------------------------------------------------- */
/*                              Import validation                             */
/* -------------------------------------------------------------------------- */

/**
 * Converts the Markdown the AI writer produces into the Lexical structure
 * Payload stores.
 *
 * Payload's editor cannot render a string: `""` passes its `!= null` check, so
 * it is handed to Lexical as `editorState: '""'` and crashes with
 * "Cannot read properties of undefined (reading 'type')". Every rich text value
 * must therefore be a document with a `root` node, or null/absent.
 *
 * Headings are clamped to h3+: the block's own `heading` is already the H2, so a
 * `#` or `##` inside the body would break the page hierarchy.
 */
export function bodyToLexical(markdown: string) {
  const doc = markdownToLexical(markdown)

  for (const child of doc.root.children as any[]) {
    if (child?.type === 'heading' && (child.tag === 'h1' || child.tag === 'h2')) {
      child.tag = 'h3'
    }
  }

  return doc
}

/**
 * Repairs rich text values the AI writer produced as strings: empty strings are
 * dropped (or replaced with an empty document when the field is required) and
 * everything else is parsed as Markdown.
 *
 * Mutates `data` in place and returns the paths that were fixed.
 */
export function normalizeRichTextFields(config: ImporterConfig, data: any): string[] {
  const fixed: string[] = []

  const fix = (holder: any, field: ImporterBlockField | ImporterBasicField, path: string) => {
    if (!holder || typeof holder !== 'object') return
    const value = holder[field.name]
    if (typeof value !== 'string') return

    if (value.trim() === '') {
      if (field.required) {
        holder[field.name] = bodyToLexical('')
      } else {
        delete holder[field.name]
      }
      fixed.push(path)
      return
    }

    holder[field.name] = bodyToLexical(value)
    fixed.push(path)
  }

  for (const field of config.basicFields) {
    if (field.type === 'richText') fix(data, field, field.name)
  }

  const blocks = data?.[config.blocksField]
  if (!Array.isArray(blocks)) return fixed

  blocks.forEach((block: any, blockIndex: number) => {
    const def = config.blocks.find((b) => b.type === block?.blockType)
    if (!def) return

    for (const field of def.fields) {
      const path = `${config.blocksField}[${blockIndex}].${field.name}`

      if (field.type === 'richText') {
        fix(block, field, path)
        continue
      }

      if (field.type !== 'array' || !field.itemFields || !Array.isArray(block[field.name])) continue

      block[field.name].forEach((item: any, itemIndex: number) => {
        for (const itemField of field.itemFields!) {
          if (itemField.type !== 'richText') continue
          fix(item, itemField, `${path}[${itemIndex}].${itemField.name}`)
        }
      })
    }
  })

  return fixed
}

const META_KEYS = new Set(['blockType', 'id', 'blockName'])

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || value === ''
}

/**
 * Validates the blocks of a pasted payload against the collection schema.
 * Returns a human-readable error string, or null when the payload is fine.
 */
export function validateImportPayload(config: ImporterConfig, data: any): string | null {
  if (!data || typeof data !== 'object') return 'JSON must be an object.'

  const blocksKey = config.blocksField
  const raw = data[blocksKey]

  if (raw === undefined) {
    const otherKey = blocksKey === 'content' ? 'blocks' : 'content'
    const hasBasic = config.basicFields.some((f) => f.name === otherKey)
    if (!hasBasic && Array.isArray(data[otherKey])) {
      return `This ${config.entityNoun} expects its blocks in "${blocksKey}", not "${otherKey}".`
    }
    return null
  }

  if (!Array.isArray(raw)) {
    return `"${blocksKey}" must be an array of blocks.`
  }

  const catalog = new Map(config.blocks.map((b) => [b.type, b]))
  const errors: string[] = []

  raw.forEach((block: any, index: number) => {
    const position = `Block ${index + 1}`
    const type = block?.blockType

    if (!type) {
      errors.push(`${position} is missing "blockType".`)
      return
    }

    const def = catalog.get(type)
    if (!def) {
      errors.push(
        `${position}: unknown block "${type}". Allowed: ${[...catalog.keys()].join(', ')}.`,
      )
      return
    }

    const known = new Set([...META_KEYS, ...def.fields.map((f) => f.name)])
    const extra = Object.keys(block).filter((key) => !known.has(key))
    if (extra.length > 0) {
      const supported = def.fields.map((f) => f.name)
      errors.push(
        `${position} ("${type}"): unsupported field${extra.length > 1 ? 's' : ''} ${extra
          .map((k) => `"${k}"`)
          .join(', ')}. ${type} supports: ${supported.length ? supported.join(', ') : 'no fields'} — the CMS would silently drop ${extra.length > 1 ? 'them' : 'it'}.`,
      )
    }

    for (const field of def.fields) {
      if (field.required && isBlank(block[field.name])) {
        errors.push(`${position} ("${type}"): missing required field "${field.name}".`)
      }
      if (field.type !== 'array' || !field.itemFields || !Array.isArray(block[field.name])) continue

      block[field.name].forEach((item: any, itemIndex: number) => {
        for (const itemField of field.itemFields!) {
          if (itemField.required && isBlank(item?.[itemField.name])) {
            errors.push(
              `${position} ("${type}"): ${field.name}[${itemIndex}] is missing required field "${itemField.name}".`,
            )
          }
        }
        const allowed = new Set(['id', ...field.itemFields!.map((f) => f.name)])
        const extraItem = Object.keys(item || {}).filter((key) => !allowed.has(key))
        if (extraItem.length > 0) {
          errors.push(
            `${position} ("${type}"): ${field.name}[${itemIndex}] has unsupported field${extraItem.length > 1 ? 's' : ''} ${extraItem
              .map((k) => `"${k}"`)
              .join(', ')}.`,
          )
        }
      })
    }
  })

  if (errors.length === 0) return null
  const shown = errors.slice(0, 6)
  const remainder = errors.length - shown.length
  return remainder > 0 ? `${shown.join(' ')} (+${remainder} more issue${remainder > 1 ? 's' : ''})` : shown.join(' ')
}

/* -------------------------------------------------------------------------- */
/*                                  Configs                                   */
/* -------------------------------------------------------------------------- */

const STATUS_FIELD: ImporterBasicField = {
  name: 'status',
  type: 'select',
  options: ['draft', 'published'],
  description: 'set "published" (the import panel can save as draft instead)',
  example: 'published',
}

const SLUG_NOTE = 'auto-generated from the title: lowercase, hyphens, no special chars'

export const IMPORTER_CONFIGS: Record<string, ImporterConfig> = {
  pages: {
    apiSlug: 'pages',
    entityNoun: 'page',
    blocksField: 'content',
    basicFields: [
      {
        name: 'title',
        type: 'text',
        required: true,
        description: 'the H1/page title',
        example: `JEE Counselling ${CURRENT_YEAR}: Complete Guide for Tamil Nadu Students`,
      },
      {
        name: 'slug',
        type: 'text',
        required: true,
        description: SLUG_NOTE,
        example: `jee-counselling-${CURRENT_YEAR}-tamil-nadu-guide`,
      },
      STATUS_FIELD,
    ],
    blocks: [
      SAVED_CONTENT_BLOCK,
      HERO_BLOCK,
      KEY_TAKEAWAYS_BLOCK,
      TOC_BLOCK,
      CONTENT_BLOCK,
      TABLE_BLOCK,
      STEPS_BLOCK,
      FEATURES_BLOCK,
      TESTIMONIALS_BLOCK,
      FAQ_BLOCK,
      ALERT_BLOCK,
      CTA_BLOCK('cta', 'Call to action'),
    ],
    defaultBlocks: ['hero', 'contentBlock', 'cta'],
    requiredFields: ['title'],
    h1BlockTypes: ['hero'],
    hasDrafts: true,
  },

  blogs: {
    apiSlug: 'blogs',
    entityNoun: 'blog post',
    blocksField: 'blocks',
    basicFields: [
      {
        name: 'title',
        type: 'text',
        required: true,
        description: 'the article title, rendered as the single H1',
        example: `JEE Counselling ${CURRENT_YEAR}: Step-by-Step Guide to JoSAA Registration`,
      },
      {
        name: 'slug',
        type: 'text',
        required: true,
        description: SLUG_NOTE,
        example: `jee-counselling-${CURRENT_YEAR}-josaa-registration-guide`,
      },
      STATUS_FIELD,
      {
        name: 'excerpt',
        type: 'textarea',
        description: '1-2 sentence summary for cards and search results',
        example:
          `A complete step-by-step guide to JEE counselling ${CURRENT_YEAR} — from JoSAA registration to choice filling and seat allotment.`,
      },
      {
        name: 'content',
        type: 'richText',
        description: 'leave empty (null) — body copy belongs in the contentBlock bodies',
        example: null,
      },
      {
        name: 'categories',
        type: 'array',
        description: 'e.g. "JEE Counselling", "Cutoff", "Choice Filling"',
        itemFields: [{ name: 'category', type: 'text' }],
        example: [{ category: 'JEE Counselling' }],
      },
    ],
    blocks: [
      SAVED_CONTENT_BLOCK,
      KEY_TAKEAWAYS_BLOCK,
      TOC_BLOCK,
      CONTENT_BLOCK,
      TABLE_BLOCK,
      STEPS_BLOCK,
      IMAGE_BLOCK,
      VIDEO_BLOCK,
      QUOTE_BLOCK,
      CTA_BLOCK('ctaBlock', 'Call to action'),
      ALERT_BLOCK,
      FAQ_BLOCK,
      RELATED_POSTS_BLOCK,
      FEATURES_BLOCK,
    ],
    defaultBlocks: ['keyTakeawaysBlock', 'contentBlock', 'faqBlock', 'ctaBlock'],
    requiredFields: ['title'],
    h1BlockTypes: [],
    hasDrafts: true,
  },

  counselling: {
    apiSlug: 'counselling',
    entityNoun: 'counselling guide',
    blocksField: 'blocks',
    basicFields: [
      {
        name: 'title',
        type: 'text',
        required: true,
        description: 'the guide title, rendered as the single H1',
        example: `JEE Main Counselling ${CURRENT_YEAR}: Complete Guide for Maharashtra Students`,
      },
      {
        name: 'slug',
        type: 'text',
        required: true,
        description: SLUG_NOTE,
        example: `jee-ug-counselling-${CURRENT_YEAR}-maharashtra-guide`,
      },
      STATUS_FIELD,
      {
        name: 'excerpt',
        type: 'textarea',
        description: '1-2 sentence summary',
        example:
          `Everything about JEE Main counselling ${CURRENT_YEAR} for Maharashtra — registration, merit list, choice filling and state quota seats.`,
      },
      {
        name: 'content',
        type: 'richText',
        description: 'leave empty (null) — body copy belongs in the contentBlock bodies',
        example: null,
      },
      {
        name: 'category',
        type: 'select',
        required: true,
        options: ['ug-counselling', 'pg-counselling', 'state-counselling', 'abroad', 'guide'],
        description: 'the guide category',
        example: 'state-counselling',
      },
    ],
    blocks: [
      SAVED_CONTENT_BLOCK,
      KEY_TAKEAWAYS_BLOCK,
      TOC_BLOCK,
      CONTENT_BLOCK,
      TABLE_BLOCK,
      STEPS_BLOCK,
      ALERT_BLOCK,
      FAQ_BLOCK,
      CTA_BLOCK('ctaBlock', 'Call to action'),
      IMAGE_BLOCK,
      FEATURES_BLOCK,
      RELATED_POSTS_BLOCK,
      COMPARISON_TABLE_BLOCK,
    ],
    defaultBlocks: ['keyTakeawaysBlock', 'contentBlock', 'features', 'ctaBlock'],
    requiredFields: ['title'],
    h1BlockTypes: [],
    hasDrafts: true,
  },

  'district-content': {
    apiSlug: 'district-content',
    entityNoun: 'district content entry',
    blocksField: 'blocks',
    basicFields: [
      {
        name: 'type',
        type: 'select',
        required: true,
        options: [
          'jee-counselling',
          'btech-admission',
          'government-engineering-colleges',
          'private-engineering-colleges',
          'cutoff',
          'fees',
          'documents-required',
          'choice-filling',
          'seat-matrix',
          'josaa-counselling',
          'state-counselling',
          'expected-cutoff',
          'all-engineering-colleges',
          'important-dates',
          'faq',
          'news',
          'updates',
        ],
        description:
          'the content type; the district relationship is chosen in the import panel dropdown',
        example: 'jee-counselling',
      },
      {
        name: 'content',
        type: 'richText',
        description: 'leave empty (null) — body copy belongs in the contentBlock bodies',
        example: null,
      },
      STATUS_FIELD,
    ],
    blocks: [CONTENT_BLOCK, FAQ_BLOCK, COMPARISON_TABLE_BLOCK, CTA_BLOCK('ctaBlock', 'Call to action')],
    defaultBlocks: ['contentBlock', 'faqBlock', 'ctaBlock'],
    requiredFields: ['type'],
    h1BlockTypes: [],
    hasDrafts: false,
    requireSelect: {
      field: 'district',
      apiPath: '/api/districts?limit=1000&sort=name',
      label: 'District',
    },
  },
}
