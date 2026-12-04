import type { Block } from 'payload'

/**
 * Content blocks shared by `blogs` and `counselling`.
 *
 * They live here so the two collections cannot drift apart. Rendered by
 * `src/components/blocks/*` and mirrored in the JSON importer catalog
 * (`src/components/admin/importerConfig.ts`) — the importer test fails if any of
 * the three get out of sync.
 */

export const keyTakeawaysBlock = (): Block => ({
  slug: 'keyTakeawaysBlock',
  labels: { singular: 'Key takeaways', plural: 'Key takeaways' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'Key takeaways',
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 6,
      labels: { singular: 'Takeaway', plural: 'Takeaways' },
      fields: [
        {
          name: 'text',
          type: 'textarea',
          required: true,
          label: 'Takeaway',
        },
      ],
    },
  ],
})

export const tableBlock = (): Block => ({
  slug: 'tableBlock',
  labels: { singular: 'Table', plural: 'Tables' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'caption',
      type: 'text',
      admin: { description: 'Shown under the table, e.g. "Source: JoSAA 2025"' },
    },
    {
      name: 'columns',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 5,
      labels: { singular: 'Column', plural: 'Columns' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'rows',
      type: 'array',
      required: true,
      labels: { singular: 'Row', plural: 'Rows' },
      fields: [
        {
          name: 'cells',
          type: 'array',
          required: true,
          labels: { singular: 'Cell', plural: 'Cells' },
          fields: [{ name: 'value', type: 'text' }],
        },
      ],
    },
  ],
})

export const stepsBlock = (): Block => ({
  slug: 'stepsBlock',
  labels: { singular: 'Steps', plural: 'Steps' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'steps',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 10,
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        {
          name: 'note',
          type: 'text',
          admin: { description: 'Optional tip or warning shown with the step' },
        },
      ],
    },
  ],
})

export const tocBlock = (): Block => ({
  slug: 'tocBlock',
  labels: { singular: 'Table of contents', plural: 'Table of contents' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'On this page',
    },
  ],
})

/**
 * FAQ accordion.
 *
 * Identical field names (`title`, `items[].question`, `items[].answer`) are used
 * by blogs, counselling, pages and saved content, so existing documents keep
 * rendering — adding the block to a collection's config is additive and does not
 * touch stored data.
 */
export const faqBlock = (): Block => ({
  slug: 'faqBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
})

/** The blocks an article can use to structure long-form content. */
export const articleContentBlocks = (): Block[] => [
  keyTakeawaysBlock(),
  tableBlock(),
  stepsBlock(),
  tocBlock(),
]

/**
 * Highlighted notice box, shared by the collections that support it.
 *
 * `content` is required rich text; the JSON importer converts the writer's
 * Markdown into Lexical before saving.
 */
export const alertBlock = (): Block => ({
  slug: 'alertBlock',
  labels: { singular: 'Alert', plural: 'Alerts' },
  fields: [
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Warning', value: 'warning' },
        { label: 'Success', value: 'success' },
        { label: 'Error', value: 'error' },
      ],
      defaultValue: 'info',
    },
  ],
})
