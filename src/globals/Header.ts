import type { GlobalConfig } from 'payload'
import { anyone } from '../access/roles'
import { can, hiddenForGlobal } from '../access/permissions'

function validateUrl(value: string | null | undefined) {
  if (!value || typeof value !== 'string') return true
  const trimmed = value.trim()
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return true
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) return true
  return 'URL must start with /, #, http://, https://, mailto:, or tel:'
}

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    ...hiddenForGlobal('header'),
  },
  hooks: {
    afterChange: [
      async () => {
        const { revalidateGlobals } = await import('@/lib/revalidate')
        revalidateGlobals()
      },
    ],
  },
  access: {
    read: anyone,
    update: can('header').update,
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Left-side logo (e.g., Ministry of Education emblem)',
      },
    },
    {
      name: 'emblem',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Right-side emblem/logo (e.g., NTA or organization logo)',
      },
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: 'Expert JEE and JOSAA Counselling Services',
    },
    {
      name: 'navigation',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'link',
          type: 'text',
          required: true,
          validate: validateUrl,
        },
        {
          name: 'showWhen',
          type: 'select',
          defaultValue: 'always',
          options: [
            { label: 'Always Show', value: 'always' },
            { label: 'Authenticated Users Only', value: 'authenticated' },
            { label: 'Unauthenticated Users Only', value: 'unauthenticated' },
          ],
          admin: {
            description: 'Controls when this nav item is visible based on authentication state',
          },
        },
        {
          name: 'children',
          type: 'array',
          admin: {
            style: { overflow: 'visible' },
          },
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'link',
              type: 'text',
              required: true,
              validate: validateUrl,
            },
          ],
        },
      ],
    },
    {
      name: 'ctaButton',
      type: 'group',
      fields: [
        {
          name: 'text',
          type: 'text',
        },
        {
          name: 'link',
          type: 'text',
          validate: validateUrl,
        },
      ],
    },
  ],
}
