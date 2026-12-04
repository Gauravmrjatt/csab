import type { CollectionConfig } from 'payload'
import { can, publishedOrAdmin, canPublish, hiddenForCollection } from '../access/permissions'
import { alertBlock, articleContentBlocks, faqBlock } from './shared-blocks'

function formatSlug(val: string): string {
  return val
    .replace(/^\//, '')
    .replace(/\/+/g, '-')
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

export const Counselling: CollectionConfig = {
  slug: 'counselling',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    ...hiddenForCollection('counselling'),
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.slug) {
          data.slug = formatSlug(data.slug)
        }
      },
      async ({ data, req }) => {
        if (!data || !req.user) return data
        if (await canPublish(req)) return data
        data.status = 'draft'
        if (data._status === 'published') data._status = 'draft'
        return data
      },
    ],
    afterChange: [
      async ({ doc }) => {
        try {
          const { revalidateCounselling } = await import('@/lib/revalidate')
          revalidateCounselling(doc.slug)
        } catch {
          // revalidateTag only works in Next.js request context — ignore in scripts
        }
      },
    ],
  },
  access: {
    read: publishedOrAdmin('counselling'),
    create: can('counselling').create,
    update: can('counselling').update,
    delete: can('counselling').delete,
  },
  fields: [
    {
      name: 'jsonImport',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/CounsellingJsonImporter#CounsellingJsonImporter',
        },
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'excerpt',
      type: 'textarea',
    },
    {
      name: 'content',
      type: 'richText',
    },
    {
      name: 'blocks',
      type: 'blocks',
      blocks: [
        {
          slug: 'savedContentBlock',
          labels: { singular: 'Saved Content', plural: 'Saved Content' },
          fields: [
            {
              name: 'savedContent',
              type: 'relationship',
              relationTo: 'saved-content',
              required: true,
              label: 'Select Saved Content',
            },
          ],
        },

        {
          slug: 'contentBlock',
          fields: [
            {
              name: 'heading',
              type: 'text',
            },
            {
              name: 'body',
              type: 'richText',
            },
          ],
        },
        faqBlock(),
        {
          slug: 'ctaBlock',
          fields: [
            {
              name: 'heading',
              type: 'text',
              required: true,
            },
            {
              name: 'description',
              type: 'textarea',
            },
            {
              name: 'buttonText',
              type: 'text',
              required: true,
            },
            {
              name: 'buttonLink',
              type: 'text',
              required: true,
            },
          ],
        },
        {
          slug: 'imageBlock',
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              required: true,
            },
            {
              name: 'caption',
              type: 'text',
            },
            {
              name: 'alignment',
              type: 'select',
              options: [
                { label: 'Left', value: 'left' },
                { label: 'Center', value: 'center' },
                { label: 'Right', value: 'right' },
              ],
              defaultValue: 'center',
            },
          ],
        },
        {
          slug: 'features',
          fields: [
            {
              name: 'heading',
              type: 'text',
            },
            {
              name: 'items',
              type: 'array',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                },
                {
                  name: 'icon',
                  type: 'upload',
                  relationTo: 'media',
                },
              ],
            },
          ],
        },
        {
          slug: 'relatedPostsBlock',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Section Title',
            },
            {
              name: 'posts',
              type: 'array',
              label: 'Related Posts',
              fields: [
                {
                  name: 'post',
                  type: 'relationship',
                  relationTo: ['blogs', 'counselling', 'pages'],
                  required: true,
                },
              ],
            },
          ],
        },
        {
          slug: 'comparisonTable',
          fields: [
            {
              name: 'heading',
              type: 'text',
            },
            {
              name: 'rows',
              type: 'array',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'columnA',
                  type: 'text',
                },
                {
                  name: 'columnB',
                  type: 'text',
                },
                {
                  name: 'columnC',
                  type: 'text',
                },
              ],
            },
          ],
        },
        alertBlock(),
        ...articleContentBlocks(),
      ],
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'JEE Main Counselling', value: 'ug-counselling' },
        { label: 'JEE Advanced Counselling', value: 'pg-counselling' },
        { label: 'State Counselling', value: 'state-counselling' },
        { label: 'B.Tech Abroad', value: 'abroad' },
        { label: 'Guides & Tips', value: 'guide' },
      ],
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'state',
      type: 'relationship',
      relationTo: 'states',
      hasMany: false,
      admin: {
        position: 'sidebar',
        condition: (_, siblingData) => siblingData?.category === 'state-counselling',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      defaultValue: 'draft',
      required: true,
      access: {
        read: async ({ req }) => canPublish(req),
        update: async ({ req }) => canPublish(req),
      },
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
        },
        {
          name: 'metaDescription',
          type: 'textarea',
        },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'keywords',
          type: 'array',
          admin: {
            components: {
              Field: '/components/admin/CommaSeparatedArray#CommaSeparatedArray',
            },
          },
          fields: [
            {
              name: 'keyword',
              type: 'text',
            },
          ],
        },
        {
          name: 'noIndex',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
  ],
}
