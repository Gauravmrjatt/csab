// @ts-nocheck
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.js'

const PAGE_KEYWORDS = {
  '/blog': ['jee mds result', 'jee re exam date', 'jee refund', 'nta jee refund', 're jee admit card'],
  '/contact': ['jee counselling', 'mds counselling', 'jee mds counselling 2026'],
  '/counsellors': ['jee counselling', 'jee mds counselling', 'jee advanced counselling', 'jee mds 2026 counselling date'],
  '/helpdesk': ['jee refund', 'jee re exam date', 'jee mds counselling', 'jee admit card release date'],
  '/faq': ['jee refund portal', 'jee refund amount', 're jee city intimation slip', 'rejee 2026 admit card', 'jee nta nic in'],
  '/videos': ['jee mds counselling', 'counselling process', 'jee advanced counselling', 'mds counselling 2026'],
  '/live-counselling': ['jee mds counselling', 'jee advanced 2026 registration date', 'jee ss 2026 exam date', 'nbems'],
  '/live-counselling/[id]': ['jee counselling', 'jee mds counselling 2026', 'mds counselling', 'jee advanced counselling'],
  '/josaa-counsellor': ['josaa counselling', 'csab counselling 2026', 'jee counselling', 'jee advanced counselling'],
  '/counselling': ['jee mds counselling 2026', 'mds counselling', 'josaa jee mds', 'jee advanced 2026 exam date', 'inicet counselling'],
  '/counselling/state': ['eamcet counselling dates 2026', 'kcet counselling', 'tnea counselling', 'csab counselling', 'cet counselling', 'ts eamcet counselling', 'tg eapcet counselling'],
  '/colleges': ['jee mds colleges', 'jee mds cut off', 'mds counselling 2026', 'jee mds college allotment', 'jee mds 2026'],
}

async function main() {
  const payload = await getPayload({ config })
  payload.logger.info('Starting Page SEO keyword enrichment...')

  const pageSeo = await payload.findGlobal({ slug: 'page-seo' })
  const pages = pageSeo?.pages || []
  let updated = 0
  let skipped = 0

  const updatedPages = pages.map(entry => {
    const kw = PAGE_KEYWORDS[entry.page]
    if (!kw) {
      skipped++
      return entry
    }
    if (entry.keywords?.length > 0) {
      payload.logger.info('  "' + entry.page + '" already has ' + entry.keywords.length + ' keywords, skipping')
      skipped++
      return entry
    }
    payload.logger.info('  "' + entry.page + '" -> adding ' + kw.length + ' keywords')
    updated++
    return {
      ...entry,
      keywords: kw.map(k => ({ keyword: k })),
    }
  })

  if (updated > 0) {
    await payload.updateGlobal({
      slug: 'page-seo',
      data: { pages: updatedPages },
    })
    payload.logger.info('\nUpdated ' + updated + ' page SEO entries with keywords')
  }

  payload.logger.info('Skipped: ' + skipped)
  payload.logger.info('Done.')
  process.exit(0)
}

main().catch(err => { console.error('Fatal:', err); process.exit(1) })
