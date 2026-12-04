import type { CollectionConfig } from 'payload'
import { can, publishedOrAdmin, canPublish, hiddenForCollection } from '../access/permissions'
import { articleContentBlocks, faqBlock } from './shared-blocks'

function formatSlug(val: string): string {
  return val
    .replace(/^\//, '')
    .replace(/\/+/g, '-')
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

export const Blogs: CollectionConfig = {
  slug: 'blogs',
  admin: {
    useAsTitle: 'title',
    ...hiddenForCollection('blogs'),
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
          const { revalidateBlogs } = await import('@/lib/revalidate')
          revalidateBlogs(doc.slug)
        } catch {
          /* silently ignore — revalidation only works inside Next.js request context */
        }
      },
    ],
  },
  access: {
    read: publishedOrAdmin('blogs'),
    create: can('blogs').create,
    update: can('blogs').update,
    delete: can('blogs').delete,
  },
  fields: [
    {
      name: 'jsonImport',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/BlogJsonImporter#BlogJsonImporter',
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
          slug: 'videoBlock',
          fields: [
            {
              name: 'title',
              type: 'text',
            },
            {
              name: 'videoUrl',
              type: 'text',
              required: true,
            },
            {
              name: 'thumbnail',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'description',
              type: 'textarea',
            },
          ],
        },
        {
          slug: 'quoteBlock',
          fields: [
            {
              name: 'quote',
              type: 'textarea',
              required: true,
            },
            {
              name: 'author',
              type: 'text',
            },
            {
              name: 'style',
              type: 'select',
              options: [
                { label: 'Default', value: 'default' },
                { label: 'Highlight', value: 'highlight' },
                { label: 'Border', value: 'border' },
              ],
              defaultValue: 'default',
            },
          ],
        },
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
          slug: 'alertBlock',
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
        },
        faqBlock(),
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
        ...articleContentBlocks(),
      ],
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
      name: 'categories',
      type: 'array',
      admin: {
        components: {
          Field: '/components/admin/CommaSeparatedArray#CommaSeparatedArray',
        },
      },
      fields: [
        {
          name: 'category',
          type: 'text',
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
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
          label: 'Prevent search engines from indexing this page',
          defaultValue: false,
        },
      ],
    },
  ],
}
