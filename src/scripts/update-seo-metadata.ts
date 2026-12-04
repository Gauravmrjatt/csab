import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config.js'

const EXTRA_KEYWORDS: Record<string, string[]> = {
  'jee-counselling': ['JEE Main counselling', 'B.Tech counselling process', 'engineering seat allotment', 'JEE 2026 counselling registration', 'online JEE counselling'],
  'btech-admission': ['B.Tech admission 2026', 'how to get B.Tech seat', 'B.Tech eligibility criteria', 'JEE Main admission process', 'engineering college admission'],
  'cutoff': ['JEE cutoff ranks', 'B.Tech closing rank', 'category wise cutoff', 'JEE previous year cutoff', 'engineering college cutoff 2025'],
  'fees': ['B.Tech fee structure', 'engineering college fees India', 'government B.Tech fees', 'private B.Tech fees', 'hostel fees engineering college'],
  'documents-required': ['JEE counselling documents', 'document verification JEE', 'B.Tech admission documents list', 'JEE required documents 2026', 'original documents JEE counselling'],
  'choice-filling': ['JEE choice filling', 'choice locking JEE', 'college preference list', 'JEE choice filling strategy', 'how to fill JEE choices'],
  'seat-matrix': ['B.Tech seat matrix', 'AIQ seats', 'state quota seats', 'engineering college seat distribution', 'category wise B.Tech seats'],
  'all-engineering-colleges': ['list of B.Tech colleges', 'AICTE approved engineering colleges', 'top engineering colleges', 'B.Tech college near me', 'engineering colleges India'],
  'government-engineering-colleges': ['government B.Tech colleges', 'affordable B.Tech colleges', 'government engineering seat', 'low fee B.Tech colleges', 'govt engineering college admission'],
  'private-engineering-colleges': ['private B.Tech colleges', 'management quota B.Tech', 'NRI quota B.Tech', 'private engineering college fees India', 'deemed university B.Tech'],
  'josaa-counselling': ['JoSAA counselling 2026', 'AIQ counselling registration', 'josaa.nic.in counselling', 'All India Quota JEE', 'JoSAA seat allotment 2026'],
  'state-counselling': ['state JEE counselling', 'state quota B.Tech', 'domicile based counselling', 'state counselling registration', 'state merit list JEE'],
  'expected-cutoff': ['expected JEE cutoff 2026', 'JEE rank predictor', 'predicted B.Tech cutoff', 'JEE cutoff estimate', 'engineering college expected cutoff'],
  'important-dates': ['JEE 2026 dates', 'counselling schedule JEE', 'B.Tech admission dates 2026', 'JEE registration deadline', 'seat allotment result date'],
  'faq': ['JEE counselling FAQ', 'B.Tech admission questions', 'JEE eligibility FAQ', 'engineering college queries', 'JEE counselling doubts'],
  'news': ['JEE latest news', 'B.Tech admission news', 'engineering education news India', 'AICTE latest updates', 'JEE counselling announcements'],
  'updates': ['JEE counselling updates 2026', 'latest JEE news today', 'B.Tech admission alerts', 'JEE counselling round updates', 'seat allotment results'],
}

async function main() {
  const payload = await getPayload({ config })
  payload.logger.info('Starting SEO metadata update...')

  // Load state data
  const statesResult = await payload.find({ collection: 'states', limit: 100, depth: 0 })
  const statesMap = new Map<string, any>()
  for (const s of statesResult.docs as any[]) {
    statesMap.set(s.id, s)
  }

  // Load districts
  const districtsResult = await payload.find({ collection: 'districts', limit: 2000, depth: 0 })
  const districtsMap = new Map<string, any>()
  for (const d of districtsResult.docs as any[]) {
    districtsMap.set(d.id, d)
  }

  // Load all district content
  const contentResult = await payload.find({
    collection: 'district-content',
    where: { status: { equals: 'published' } },
    limit: 20000,
    depth: 0,
  })
  const entries = contentResult.docs as any[]
  payload.logger.info(`Loaded ${entries.length} content entries`)

  let updated = 0
  let errors = 0

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const districtId = entry.district as string
    const district = districtsMap.get(districtId)
    if (!district) continue
    const stateId = district.state as string
    const state = statesMap.get(stateId)
    if (!state) continue

    const type = entry.type
    const extraKeywords = EXTRA_KEYWORDS[type] || []

    if (extraKeywords.length === 0) continue

    try {
      const existingKeywords = entry.seo?.keywords?.map((k: any) => k.keyword?.toLowerCase().trim()).filter(Boolean) || []
      const newKeywords = extraKeywords.filter((kw) => !existingKeywords.includes(kw.toLowerCase()))

      if (newKeywords.length === 0) continue

      const updatedKWs = [
        ...(entry.seo?.keywords || []),
        ...newKeywords.map((kw) => ({ keyword: kw })),
      ]

      await payload.update({
        collection: 'district-content',
        id: entry.id,
        data: {
          seo: {
            ...(entry.seo || {}),
            keywords: updatedKWs,
          },
        } as any,
        depth: 0,
      })
      updated++
    } catch (err: any) {
      errors++
      if (errors <= 5) payload.logger.error(`Error ${entry.id}: ${err.message}`)
    }

    if ((i + 1) % 1000 === 0) {
      payload.logger.info(`${i + 1}/${entries.length} — ${updated} updated, ${errors} errors`)
    }
  }

  payload.logger.info(`\nDone — Updated: ${updated}, Errors: ${errors}`)
  process.exit(0)
}
main().catch((e) => { console.error(e); process.exit(1) })
