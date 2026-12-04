import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../payload.config.js'

const STATES = [
  { name: 'Andhra Pradesh', code: 'AP', authority: 'State Counselling Authority', website: '' },
  { name: 'Arunachal Pradesh', code: 'AR', authority: 'State Counselling Authority', website: '' },
  { name: 'Assam', code: 'AS', authority: 'State Counselling Authority', website: '' },
  { name: 'Bihar', code: 'BR', authority: 'State Counselling Authority', website: '' },
  { name: 'Chhattisgarh', code: 'CG', authority: 'State Counselling Authority', website: '' },
  { name: 'Goa', code: 'GA', authority: 'State Counselling Authority', website: '' },
  { name: 'Gujarat', code: 'GJ', authority: 'State Counselling Authority', website: '' },
  { name: 'Haryana', code: 'HR', authority: 'State Counselling Authority', website: '' },
  { name: 'Himachal Pradesh', code: 'HP', authority: 'State Counselling Authority', website: '' },
  { name: 'Jharkhand', code: 'JH', authority: 'State Counselling Authority', website: '' },
  { name: 'Karnataka', code: 'KA', authority: 'State Counselling Authority', website: '' },
  { name: 'Kerala', code: 'KL', authority: 'State Counselling Authority', website: '' },
  { name: 'Madhya Pradesh', code: 'MP', authority: 'State Counselling Authority', website: '' },
  { name: 'Maharashtra', code: 'MH', authority: 'State Counselling Authority', website: '' },
  { name: 'Manipur', code: 'MN', authority: 'State Counselling Authority', website: '' },
  { name: 'Meghalaya', code: 'ML', authority: 'State Counselling Authority', website: '' },
  { name: 'Mizoram', code: 'MZ', authority: 'State Counselling Authority', website: '' },
  { name: 'Nagaland', code: 'NL', authority: 'State Counselling Authority', website: '' },
  { name: 'Odisha', code: 'OD', authority: 'State Counselling Authority', website: '' },
  { name: 'Punjab', code: 'PB', authority: 'State Counselling Authority', website: '' },
  { name: 'Rajasthan', code: 'RJ', authority: 'State Counselling Authority', website: '' },
  { name: 'Sikkim', code: 'SK', authority: 'State Counselling Authority', website: '' },
  { name: 'Tamil Nadu', code: 'TN', authority: 'State Counselling Authority', website: '' },
  { name: 'Telangana', code: 'TS', authority: 'State Counselling Authority', website: '' },
  { name: 'Tripura', code: 'TR', authority: 'State Counselling Authority', website: '' },
  { name: 'Uttar Pradesh', code: 'UP', authority: 'State Counselling Authority', website: '' },
  { name: 'Uttarakhand', code: 'UK', authority: 'State Counselling Authority', website: '' },
  { name: 'West Bengal', code: 'WB', authority: 'State Counselling Authority', website: '' },
]

const FAQ_ITEMS = [
  { question: 'What is JEE Counselling 2026?', answer: 'JEE Counselling 2026 is the official seat allotment process for B.Tech, B.Arch, and B.Planning courses in India conducted by JoSAA for NITs, IIITs, GFTIs and IITs, by CSAB for special rounds, and by state authorities for state quota seats.', category: 'counselling' as const, order: 1 },
  { question: 'When will JEE Counselling 2026 start?', answer: 'JoSAA JEE Main 2026 counselling is expected to start in the first or third week of July 2026. Registration window is typically only 4-7 days after results. State counselling schedules vary by state.', category: 'counselling' as const, order: 2 },
  { question: 'What is the minimum JEE score required?', answer: 'Eligibility is based on Class 12 marks: 75% aggregate for General/OBC (or top 20 percentile) and 65% for SC/ST. Actual college cutoffs vary by institute, category, and state.', category: 'exam' as const, order: 3 },
  { question: 'What documents are needed for JEE counselling?', answer: 'JEE Admit Card, Scorecard, Class 10 & 12 marksheets, Aadhaar Card, passport photos, Allotment Letter, Transfer Certificate, Character Certificate. Category certificates where applicable.', category: 'admission' as const, order: 4 },
  { question: 'Should I register for both AIQ and State counselling?', answer: 'Yes. AIQ registration on josaa.nic.in covers 15% seats. State registration on your state portal covers 85% seats. Missing either loses access to those seats.', category: 'counselling' as const, order: 5 },
  { question: 'How many rounds are in JEE counselling?', answer: 'JoSAA conducts 4 rounds: Round 1, Round 2, Mop-Up Round, and Stray Vacancy Round. States typically have 3-5 rounds. Participate in all rounds.', category: 'counselling' as const, order: 6 },
  { question: 'Can I get B.Tech with a low JEE Main rank?', answer: 'Yes, in private colleges under state/management quota, or B.Tech abroad (Russia, Bangladesh, Georgia) at ₹18-30L total cost. Government colleges typically close at much lower ranks.', category: 'admission' as const, order: 7 },
  { question: 'What is AIQ counselling?', answer: 'All India Quota counselling by JoSAA for NITs, IIITs, GFTIs, central and deemed universities, with CSAB special rounds for vacant seats. Open to all Indian students.', category: 'counselling' as const, order: 8 },
  { question: 'How does state quota counselling work?', answer: 'State quota covers 85% of seats in govt engineering colleges. Eligibility based on state domicile. Each state has its own authority, schedule, and reservation policy.', category: 'counselling' as const, order: 9 },
  { question: 'Is B.Tech abroad a good option?', answer: 'Yes, at ₹16-30L total vs ₹50L+ for Indian private colleges. Verify AICTE/NAAC recognition before admission.', category: 'admission' as const, order: 10 },
  { question: 'What are B.Tech fees in India?', answer: 'State Govt: ₹15K-1L/yr, Private: ₹5-20L/yr, Deemed: ₹10-25L/yr, Abroad: ₹3-5L/yr.', category: 'pricing' as const, order: 11 },
  { question: 'Can I change college preference after locking?', answer: 'No, locked choices cannot be modified in that round. You can fill fresh choices in subsequent rounds if not satisfied with allotment.', category: 'counselling' as const, order: 12 },
  { question: 'What is the mop-up round?', answer: 'The third round of JoSAA counselling filling seats vacant after Round 2. Never skip it as better seats may open up.', category: 'counselling' as const, order: 13 },
  { question: 'How to verify AICTE approved colleges?', answer: 'Visit aicte.org.in for the list of recognized engineering colleges in India. For abroad colleges, check the list of foreign engineering institutions on the same site.', category: 'admission' as const, order: 14 },
  { question: 'What is the reservation policy?', answer: 'Central: SC (15%), ST (7.5%), OBC-NCL (27%), EWS (10%), PWBD (5% horizontal). States have additional local reservations.', category: 'exam' as const, order: 15 },
  { question: 'What if I miss the registration deadline?', answer: 'You cannot participate in that round. You may register for subsequent rounds. For AIQ counselling, missing registration means losing your chance for that round.', category: 'counselling' as const, order: 16 },
  { question: 'How can I get help with JEE counselling?', answer: 'Expert JEE counsellors provide personalized guidance for college selection, choice filling, and admission support tailored to your rank and preferences.', category: 'counselling' as const, order: 17 },
  { question: 'Can NRI students apply?', answer: 'Yes. NRI students are eligible for NRI quota seats in private colleges and deemed universities. Must have qualified JEE and meet eligibility criteria.', category: 'admission' as const, order: 18 },
]

async function seedStates(payload: Awaited<ReturnType<typeof getPayload>>) {
  const existing = await payload.find({ collection: 'states', limit: 1, depth: 0 })
  if (existing.docs.length > 0) {
    payload.logger.info(`States already seeded (${existing.totalDocs} existing), skipping.`)
    return existing.totalDocs
  }

  let count = 0
  for (const state of STATES) {
    await payload.create({
      collection: 'states',
      data: {
        name: state.name,
        slug: state.name.toLowerCase().replace(/\s+/g, '-'),
        code: state.code,
        counsellingAuthority: state.authority,
        counsellingWebsite: state.website,
        counsellingProcess: `${state.name} JEE counselling is conducted by ${state.authority}. Students must register on the official portal and participate in choice filling and seat allotment rounds.`,
        status: 'active',
        order: count + 1,
        seo: {
          metaTitle: `${state.name} JEE Counselling 2026 — State Quota, Cutoff, Fees`,
          metaDescription: `Get complete details about ${state.name} JEE counselling 2026. Check state quota B.Tech/B.Arch admission process, counselling dates, merit list, and cutoffs for government and private engineering colleges in ${state.name}.`,
          keywords: [
            { keyword: `${state.name} JEE counselling 2026` },
            { keyword: `${state.name} B.Tech admission` },
            { keyword: `${state.name} engineering college cutoffs` },
            { keyword: `JEE state quota ${state.code}` },
            { keyword: `${state.name} counselling authority` },
          ],
        } as any,
      },
      depth: 0,
    })
    count++
    payload.logger.info(`  Created state: ${state.name}`)
  }
  payload.logger.info(`Seeded ${count} states.`)
  return count
}

async function seedFAQ(payload: Awaited<ReturnType<typeof getPayload>>) {
  const existing = await payload.find({ collection: 'helpdesk', limit: 1, depth: 0 })
  if (existing.docs.length > 0) {
    payload.logger.info(`FAQ items already seeded (${existing.totalDocs} existing), skipping.`)
    return existing.totalDocs
  }

  let count = 0
  for (const faq of FAQ_ITEMS) {
    await payload.create({
      collection: 'helpdesk',
      data: {
      question: faq.question,
      answer: {
        root: {
          type: 'root',
          format: '',
          indent: 0,
          version: 1,
          children: [{ type: 'text', text: faq.answer, version: 1 }],
          direction: 'ltr',
        },
      },
      category: faq.category,
        order: faq.order,
        status: 'active',
      },
      depth: 0,
    })
    count++
  }
  payload.logger.info(`Seeded ${count} FAQ items.`)
  return count
}

async function main() {
  const payload = await getPayload({ config })
  payload.logger.info('Starting content seed...')

  const stateCount = await seedStates(payload)
  const faqCount = await seedFAQ(payload)

  payload.logger.info(`\nSeed summary: States=${stateCount}, FAQ=${faqCount}`)
  payload.logger.info('Content seed completed.')
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
