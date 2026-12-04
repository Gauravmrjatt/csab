// @ts-nocheck
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.js'

const CSV_KEYWORDS = [
  'jee mds counselling 2026 date',
  'jee mds 2026 counselling date',
  'jee mds counselling 2025',
  're jee admit card 2026',
  'jee re exam date 2026',
  'nta jee refund',
  'josaa jee mds',
  're jee date',
  'eamcet counselling dates 2026',
  'jee mds result 2026',
  'jee mds 2026 result',
  'jee refund amount 2026 date',
  'nbems',
  'jee mds 2026 cut off',
  'nbems jee mds',
  'tnea counselling 2026 date',
  'jee advanced 2026 exam date',
  'jee admit card 2026 release date',
  'csab counselling 2026',
  'jee advanced 2026 registration date',
  'inicet counselling july 2026',
  'jee mds score card 2026',
  'inicet may 2026 counselling',
  'ts eamcet 2026 counselling date',
  'jee ss 2026 exam date',
  'jee mds 2026 college allotment',
  'jee nta nic in',
  'tg eapcet counselling date 2026',
  're jee city intimation slip 2026',
  'tnea counselling 2026 registration',
  'rejee 2026 admit card',
  'jee refund portal',
  'jee ss 2025 counselling delay',
  'jee mds counselling',
  'jee mds counselling 2026',
  'mds counselling 2026',
  'jee mds 2026',
  'jee mds',
  'jee 2026 refund',
  'tnea',
  'kcet counselling date 2026',
  'kcet',
  're jee 2026 exam date',
  'josaa counselling',
  'cet counselling 2026',
  'tnea counselling 2026',
  'kcet counselling',
]

const HOMEPAGE_KEYWORDS = [
  'jee mds counselling',
  'jee advanced counselling',
  'josaa counselling',
  'jee re exam',
  'jee admit card',
  'jee refund',
  'eamcet counselling',
  'kcet counselling',
]

const PAGE_SEO = {
  '/blog': {
    breadcrumb: 'Blog',
    title: 'JEE 2026 Blog — MDS, PG, Re-exam, Refund & Admit Card Updates',
    description:
      'Latest JEE 2026 updates including MDS counselling dates, re-exam schedule, refund status, admit card release, and PG counselling. Expert articles from experienced counsellors.',
    keywords: [
      'jee mds result',
      'jee re exam date',
      'jee refund',
      'nta jee refund',
      're jee admit card',
    ],
  },
  '/contact': {
    breadcrumb: 'Contact',
    title: 'Contact JEE Counselling Experts — UG, PG & MDS Admission 2026',
    description:
      'Get in touch with our JEE counselling experts for personalised guidance on UG, PG and MDS admissions 2026. Call +91-9509698208 or email for immediate assistance.',
    keywords: ['jee counselling', 'mds counselling', 'jee mds counselling 2026'],
  },
  '/counsellors': {
    breadcrumb: 'Counsellors',
    title: 'Best JEE Counsellors 2026 — UG, PG & MDS Admission Guidance',
    description:
      "Connect with India's top JEE counsellors for UG, PG and MDS admission 2026. Get personalised college selection, choice filling strategy and counselling support.",
    keywords: [
      'jee counselling',
      'jee mds counselling',
      'jee advanced counselling',
      'jee mds 2026 counselling date',
    ],
  },
  '/helpdesk': {
    breadcrumb: 'Helpdesk',
    title: 'JEE Counselling Helpdesk 2026 — MDS, PG, Re-exam & Refund Support',
    description:
      'Get answers to all your JEE counselling queries. Find help with MDS counselling, re-exam process, refund claim, admit card download, and state counselling schedules.',
    keywords: [
      'jee refund',
      'jee re exam date',
      'jee mds counselling',
      'jee admit card release date',
    ],
  },
  '/faq': {
    breadcrumb: 'FAQs',
    title: 'JEE & MDS Counselling FAQ 2026 — Re-exam, Refund, Admit Card',
    description:
      'Answers to frequently asked questions about JEE 2026 counselling, MDS counselling, re-examination process, refund portal, admit card download, and state counselling.',
    keywords: [
      'jee refund portal',
      'jee refund amount',
      're jee city intimation slip',
      'rejee 2026 admit card',
      'jee nta nic in',
    ],
  },
  '/videos': {
    breadcrumb: 'Videos',
    title: 'JEE Counselling Videos 2026 — UG, PG & MDS Tips & Guidance',
    description:
      'Watch expert JEE counselling videos for UG, PG and MDS 2026. Step-by-step guides on college selection, choice filling, document verification, and seat allotment process.',
    keywords: [
      'jee mds counselling',
      'counselling process',
      'jee advanced counselling',
      'mds counselling 2026',
    ],
  },
  '/live-counselling': {
    breadcrumb: 'Live Counselling',
    title: 'Live JEE Counselling Sessions 2026 — MDS, PG & UG Expert Guidance',
    description:
      'Join live counselling sessions with JEE experts for UG, PG and MDS 2026. Get real-time answers to your admission questions and personalised guidance.',
    keywords: [
      'jee mds counselling',
      'jee advanced 2026 registration date',
      'jee ss 2026 exam date',
      'nbems',
    ],
  },
  '/live-counselling/[id]': {
    breadcrumb: 'Session',
    title: 'JEE Live Counselling Session — MDS, PG & UG Admission Guidance',
    description:
      'Expert live counselling session for JEE Main, PG and MDS 2026 admissions. Get personalised guidance, college recommendations, and choice filling strategy.',
    keywords: [
      'jee counselling',
      'jee mds counselling 2026',
      'mds counselling',
      'jee advanced counselling',
    ],
  },
  '/josaa-counsellor': {
    breadcrumb: 'JOSAA Counsellor',
    title: 'JOSAA & JEE Counselling 2026 — Expert Guidance for Engineering & Engineering',
    description:
      'Get expert JOSAA and JEE counselling guidance for 2026. College selection, choice filling strategy, and admission support for IITs, NITs, and engineering colleges.',
    keywords: [
      'josaa counselling',
      'csab counselling 2026',
      'jee counselling',
      'jee advanced counselling',
    ],
  },
  '/counselling': {
    breadcrumb: 'Counselling',
    title: 'Complete JEE & MDS Counselling Guide 2026 — UG, PG, State Quota',
    description:
      'Expert JEE counselling guide for UG, PG, and MDS 2026. AIQ counselling process, state quota details, choice filling strategy, document checklist, and tips from experienced counsellors.',
    keywords: [
      'jee mds counselling 2026',
      'mds counselling',
      'josaa jee mds',
      'jee advanced 2026 exam date',
      'inicet counselling',
    ],
  },
  '/counselling/state': {
    breadcrumb: 'State Counselling',
    title: 'State-Wise JEE Counselling 2026 — EAMCET, KCET, TNEA, JOSAA Dates',
    description:
      'Get state-wise JEE counselling information for all Indian states. EAMCET, KCET, TNEA, JOSAA, CSAB counselling dates, eligibility, reservation policy, and college lists.',
    keywords: [
      'eamcet counselling dates 2026',
      'kcet counselling',
      'tnea counselling',
      'csab counselling',
      'cet counselling',
      'ts eamcet counselling',
      'tg eapcet counselling',
    ],
  },
  '/colleges': {
    breadcrumb: 'Colleges',
    title: 'Engineering & Architecture Colleges in India 2026 — JEE MDS, UG Cutoff & Fees',
    description:
      'Browse all AICTE/DCI approved engineering and architecture colleges in India. Compare JEE Main and JEE MDS 2026 cutoff, fees, seat matrix for government, private and deemed colleges.',
    keywords: [
      'jee mds colleges',
      'jee mds cut off',
      'mds counselling 2026',
      'jee mds college allotment',
      'jee mds 2026',
    ],
  },
}

const FAQ_KEYWORDS = {
  'What is JEE Counselling 2026?': ['jee counselling', 'josaa counselling', 'jee mds counselling'],
  'When will JEE Counselling 2026 start?': [
    'jee mds counselling 2026 date',
    'jee mds 2026 counselling date',
    'jee advanced 2026 registration date',
  ],
  'What is the minimum JEE score required?': [
    'jee mds 2026 cut off',
    'jee re exam date',
    'jee mds 2026',
  ],
  'What documents are needed for JEE counselling?': [
    're jee admit card 2026',
    'jee admit card 2026 release date',
    'rejee 2026 admit card',
  ],
  'Should I register for both AIQ and State counselling?': [
    'josaa jee mds',
    'josaa counselling',
    'csab counselling 2026',
  ],
  'How many rounds are in JEE counselling?': [
    'jee mds counselling',
    'mds counselling 2026',
    'jee ss 2025 counselling delay',
  ],
  'Can I get B.Tech with 400 marks?': [
    'jee mds 2026 cut off',
    'jee mds',
    'jee mds 2026 college allotment',
  ],
  'What is AIQ counselling?': ['josaa jee mds', 'jee mds counselling', 'jee mds counselling 2026'],
  'How does state quota counselling work?': [
    'eamcet counselling dates 2026',
    'kcet counselling',
    'tnea counselling 2026',
  ],
  'Is B.Tech abroad a good option?': ['jee mds result 2026', 'jee mds score card 2026'],
  'What are B.Tech fees in India?': [
    'jee 2026 refund',
    'jee refund amount 2026 date',
    'jee refund portal',
  ],
  'Can I change college preference after locking?': [
    'jee mds counselling',
    'mds counselling',
    'counselling process',
  ],
  'What is the mop-up round?': [
    'jee ss 2026 exam date',
    'jee ss 2025 counselling delay',
    'counselling process',
  ],
  'How to verify AICTE approved colleges?': ['jee nta nic in', 'jee mds colleges', 'jee mds'],
  'What is the reservation policy?': [
    'jee advanced 2026 exam date',
    'kcet counselling date 2026',
    'cet counselling 2026',
  ],
  'What if I miss the registration deadline?': [
    'jee mds 2026 counselling date',
    'jee mds counselling 2026 date',
    're jee date',
  ],
  'How can I get help with JEE counselling?': [
    'jee counselling',
    'jee mds counselling',
    'mds counselling 2026',
  ],
  'Can NRI students apply?': [
    'jee mds 2026',
    'jee advanced 2026 registration date',
    'inicet counselling july 2026',
  ],
}

async function main() {
  const payload = await getPayload({ config })
  payload.logger.info('Starting keyword enrichment...')

  let updated = 0
  let skipped = 0

  // 1. HOMEPAGE SEO
  payload.logger.info('\n--- Homepage SEO ---')
  const homeSeo = await payload.findGlobal({ slug: 'home-page-seo' })
  if (!homeSeo?.keywords?.length) {
    await payload.updateGlobal({
      slug: 'home-page-seo',
      data: {
        metaTitle: 'JEE MDS & JEE Advanced Counselling 2026 — Dates, Cutoff, Refund, Admit Card',
        metaDescription:
          'Complete JEE counselling guide for UG, PG, MDS 2026. Get JoSAA counselling dates, JEE re-exam updates, admit card release, refund status, and state counselling schedules including EAMCET, KCET, TNEA, and JOSAA.',
        keywords: HOMEPAGE_KEYWORDS.map((k) => ({ keyword: k })),
      },
    })
    payload.logger.info('  Updated homepage SEO')
    updated++
  } else {
    payload.logger.info('  Homepage already has keywords, skipping')
    skipped++
  }

  // 2. PAGE SEO global (12 routes)
  payload.logger.info('\n--- Page SEO global ---')
  const pageSeo = await payload.findGlobal({ slug: 'page-seo' })
  const existingPages = new Set((pageSeo?.pages || []).map((p) => p.page))
  const newPages = []

  for (const [route, data] of Object.entries(PAGE_SEO)) {
    if (existingPages.has(route)) {
      payload.logger.info('  "' + route + '" already has SEO entry, skipping')
      skipped++
      continue
    }
    newPages.push({
      page: route,
      breadcrumbLabel: data.breadcrumb,
      metaTitle: data.title,
      metaDescription: data.description,
      keywords: data.keywords.map((k) => ({ keyword: k })),
      noIndex: false,
    })
  }

  if (newPages.length > 0) {
    await payload.updateGlobal({
      slug: 'page-seo',
      data: {
        pages: [...(pageSeo?.pages || []), ...newPages],
      },
    })
    payload.logger.info('  Inserted ' + newPages.length + ' new page SEO entries')
    updated += newPages.length
  } else {
    payload.logger.info('  All pages already have SEO entries')
    skipped++
  }

  // 3. PREDICTOR PAGE SEO
  payload.logger.info('\n--- Predictor Page SEO ---')
  const predictor = await payload.findGlobal({ slug: 'predictor-page' })
  if (!predictor?.seo?.keywords?.length) {
    await payload.updateGlobal({
      slug: 'predictor-page',
      data: {
        seo: {
          metaTitle: 'JEE 2026 College Predictor — Predict B.Tech, B.Arch & MDS College Chances',
          metaDescription:
            'Predict your chances of getting into B.Tech, B.Arch and MDS colleges based on JEE rank, category, and state quota. Free AI-powered JEE college predictor for 2026 counselling.',
          keywords: [
            { keyword: 'jee college predictor' },
            { keyword: 'jee mds college allotment' },
            { keyword: 'jee mds 2026' },
            { keyword: 'jee advanced counselling' },
            { keyword: 'jee mds 2026 cut off' },
          ],
        },
      },
    })
    payload.logger.info('  Updated predictor page SEO')
    updated++
  } else {
    payload.logger.info('  Predictor page already has keywords, skipping')
    skipped++
  }

  // 4. PRICING PAGE SEO
  payload.logger.info('\n--- Pricing Page SEO ---')
  const pricing = await payload.findGlobal({ slug: 'pricing-page' })
  if (!pricing?.seo?.keywords?.length) {
    await payload.updateGlobal({
      slug: 'pricing-page',
      data: {
        seo: {
          metaTitle: 'JEE Counselling Plans 2026 — MDS, PG & UG Guidance Packages',
          metaDescription:
            'Choose the right JEE counselling plan for UG, PG or MDS 2026. Get college prediction, expert guidance, choice filling strategy and complete admission support from experienced counsellors.',
          keywords: [
            { keyword: 'jee counselling' },
            { keyword: 'mds counselling' },
            { keyword: 'jee mds counselling' },
            { keyword: 'jee advanced counselling' },
          ],
        },
      },
    })
    payload.logger.info('  Updated pricing page SEO')
    updated++
  } else {
    payload.logger.info('  Pricing page already has keywords, skipping')
    skipped++
  }

  // 5. HELPDESK FAQ ITEMS
  payload.logger.info('\n--- Helpdesk FAQ Items ---')
  const faqs = await payload.find({ collection: 'helpdesk', limit: 100, depth: 0 })
  let faqUpdated = 0
  let faqSkipped = 0

  for (const faq of faqs.docs) {
    if (faq?.seo?.keywords?.length > 0) {
      faqSkipped++
      continue
    }
    const keywords = FAQ_KEYWORDS[faq.question]
    if (!keywords) {
      payload.logger.info('  No keyword mapping for: "' + faq.question.slice(0, 50) + '..."')
      faqSkipped++
      continue
    }
    await payload.update({
      collection: 'helpdesk',
      id: faq.id,
      data: {
        seo: {
          metaTitle: faq.question,
          metaDescription: faq.question + ' — Get expert answers about JEE counselling 2026.',
          keywords: keywords.map((k) => ({ keyword: k })),
        },
      },
      depth: 0,
    })
    faqUpdated++
  }
  payload.logger.info('  Updated ' + faqUpdated + ' FAQ items (' + faqSkipped + ' skipped)')
  updated += faqUpdated

  // 6. VIDEOS
  payload.logger.info('\n--- Videos ---')
  const videos = await payload.find({ collection: 'videos', limit: 100, depth: 0 })
  let videoUpdated = 0
  for (const v of videos.docs) {
    if (v?.seo?.keywords?.length > 0) {
      videoUpdated++
      continue
    }
    await payload.update({
      collection: 'videos',
      id: v.id,
      data: {
        seo: {
          metaTitle: v.title || 'JEE Counselling Video',
          metaDescription:
            'Watch "' +
            v.title +
            '" — expert JEE counselling video for UG, PG and MDS 2026 admissions guidance.',
          keywords: [
            { keyword: 'jee mds counselling' },
            { keyword: 'jee counselling' },
            { keyword: 'mds counselling 2026' },
          ],
        },
      },
      depth: 0,
    })
    videoUpdated++
  }
  payload.logger.info('  Updated ' + videoUpdated + ' videos')
  updated += videoUpdated

  // 7. COUNSELORS
  payload.logger.info('\n--- Counselors ---')
  const counselors = await payload.find({ collection: 'counselors', limit: 100, depth: 0 })
  let counselorUpdated = 0
  for (const c of counselors.docs) {
    if (c?.seo?.keywords?.length > 0) {
      counselorUpdated++
      continue
    }
    await payload.update({
      collection: 'counselors',
      id: c.id,
      data: {
        seo: {
          metaTitle: c.name + ' — JEE Counsellor for UG, PG & MDS Guidance 2026',
          metaDescription:
            'Connect with ' +
            c.name +
            ', an experienced JEE counsellor for UG, PG and MDS 2026 admissions. Get personalised college selection and counselling guidance.',
          keywords: [
            { keyword: 'jee counselling' },
            { keyword: 'jee mds counselling' },
            { keyword: 'jee advanced counselling' },
            { keyword: 'mds counselling 2026' },
          ],
        },
      },
      depth: 0,
    })
    counselorUpdated++
  }
  payload.logger.info('  Updated ' + counselorUpdated + ' counselors')
  updated += counselorUpdated

  payload.logger.info('\n=== Keyword Enrichment Summary ===')
  payload.logger.info('Updated: ' + updated)
  payload.logger.info('Skipped: ' + skipped)
  payload.logger.info('Done.')
  process.exit(0)
}

main().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
