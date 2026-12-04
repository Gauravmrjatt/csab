export type TemplateContext = {
  district: any
  state: any
  colleges: any[]
  cutoffs: any[]
  nearbyDistricts: any[]
  relatedBlogs: any[]
  year: string
}

export interface TemplateOutput {
  metaTitle: string
  metaDescription: string
  h1: string
  h2s: string[]
  seoKeywords: string[]
  faqs: { question: string; answer: string }[]
  internalLinks: { label: string; url: string }[]
}

function govtCount(colleges: any[]): number {
  return colleges.filter((c: any) => c.type === 'government' || c.type === 'central').length
}

function privateCount(colleges: any[]): number {
  return colleges.filter((c: any) => c.type === 'private' || c.type === 'deemed').length
}

function collegeNames(colleges: any[]): string {
  return colleges.map((c: any) => c.name).join(', ')
}

export const templates: Record<string, (ctx: TemplateContext) => TemplateOutput> = {
  'jee-counselling': (ctx) => ({
    metaTitle: `JEE Counselling in ${ctx.district.name}, ${ctx.state.name} ${ctx.year} — Complete Process Guide`,
    metaDescription: `Complete JEE counselling guide for ${ctx.district.name}, ${ctx.state.name}. Step-by-step process, registration, choice filling, seat allotment, and document requirements for ${ctx.year} admission. Get expert guidance now.`,
    h1: `JEE Counselling in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    h2s: [
      `Overview of JEE Counselling in ${ctx.district.name}`,
      `Counselling Process for ${ctx.district.name} Students`,
      `Important Dates for ${ctx.district.name} JEE Counselling ${ctx.year}`,
      `Documents Required for JEE Counselling in ${ctx.district.name}`,
      `Engineering Colleges in ${ctx.district.name}`,
      `Frequently Asked Questions`,
    ],
    seoKeywords: [
      `JEE counselling ${ctx.district.name}`,
      `${ctx.district.name} JEE counselling ${ctx.year}`,
      `${ctx.state.name} JEE counselling`,
      `${ctx.district.name} B.Tech admission`,
      `JEE counselling process ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `When does JEE counselling start for ${ctx.district.name}?`,
        answer: `JEE Main counselling ${ctx.year} is expected to start in July ${ctx.year}. ${ctx.district.name} students should register on both JoSAA (for AIQ seats) and ${ctx.state.name} state counselling portal (for state quota seats).`,
      },
      {
        question: `How many engineering colleges are in ${ctx.district.name}?`,
        answer: `${ctx.district.name} has ${ctx.colleges.length} engineering college(s). ${govtCount(ctx.colleges)} government and ${privateCount(ctx.colleges)} private. ${ctx.colleges.length > 0 ? `These include ${collegeNames(ctx.colleges.slice(0, 3))}.` : 'Students typically apply to colleges in nearby districts.'}`,
      },
      {
        question: `What is the counselling authority for ${ctx.district.name}?`,
        answer: `JEE counselling for ${ctx.district.name} is conducted by ${ctx.state.counsellingAuthority || `${ctx.state.name} counselling authority`} for state quota seats. All India Quota counselling is conducted by JoSAA.`,
      },
      {
        question: `Can I get B.Tech seat in ${ctx.district.name} with ${ctx.year} JEE score?`,
        answer: `Seat availability depends on your JEE rank, category, and the colleges in ${ctx.district.name}. Government college cutoffs are typically higher than private. Use our college predictor tool to check your chances.`,
      },
    ],
    internalLinks: [
      { label: `Cutoff for ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `Fees in ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/fees` },
      { label: `Colleges in ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/all-engineering-colleges` },
      { label: `${ctx.state.name} Counselling`, url: `/counselling/state/${ctx.state.slug}` },
    ],
  }),

  'cutoff': (ctx) => ({
    metaTitle: `${ctx.district.name} JEE Cutoff ${ctx.year} — Category-Wise B.Tech Closing Ranks`,
    metaDescription: `JEE cutoff ${ctx.year} for ${ctx.district.name}, ${ctx.state.name}. Get category-wise opening and closing ranks for government and private engineering colleges. Check previous year trends and expected cutoffs.`,
    h1: `${ctx.district.name} JEE Cutoff ${ctx.year} — Category-Wise Analysis`,
    h2s: [
      `JEE Cutoff for ${ctx.district.name} Engineering Colleges ${ctx.year}`,
      `Category-Wise Cutoff Trends`,
      `Government College Cutoffs in ${ctx.district.name}`,
      `Private College Cutoffs in ${ctx.district.name}`,
      `Factors Affecting Cutoff in ${ctx.district.name}`,
      `Expected Cutoff for ${ctx.year}`,
    ],
    seoKeywords: [
      `${ctx.district.name} JEE cutoff ${ctx.year}`,
      `${ctx.district.name} B.Tech cutoff`,
      `${ctx.district.name} engineering college cutoff`,
      `JEE cutoff ${ctx.district.name} category wise`,
      `${ctx.district.name} government college cutoff`,
    ],
    faqs: [
      {
        question: `What was the JEE cutoff for government colleges in ${ctx.district.name} last year?`,
        answer: ctx.cutoffs.length > 0
          ? `Cutoff varies by college and category in ${ctx.district.name}. Government college closing ranks typically range higher than private colleges. Check our detailed cutoff tables for college-specific data.`
          : `Specific cutoff data for ${ctx.district.name} varies by college. Check our detailed cutoff tables for college-specific opening and closing ranks.`,
      },
      {
        question: `How is JEE cutoff determined for ${ctx.district.name} colleges?`,
        answer: `JEE cutoff for ${ctx.district.name} engineering colleges depends on the number of applicants, available seats, category-wise reservation, and the difficulty level of the JEE exam that year.`,
      },
    ],
    internalLinks: [
      { label: `Expected cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/expected-cutoff` },
      { label: `Colleges in ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/all-engineering-colleges` },
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
    ],
  }),

  'fees': (ctx) => ({
    metaTitle: `B.Tech Fees in ${ctx.district.name}, ${ctx.state.name} ${ctx.year} — Government & Private College Fee Structure`,
    metaDescription: `B.Tech fee structure for ${ctx.district.name}, ${ctx.state.name} engineering colleges. Compare government college fees vs private college fees. Get hostel, security deposit, and total course fee details.`,
    h1: `B.Tech Fees in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    h2s: [
      `Fee Structure for Engineering Colleges in ${ctx.district.name}`,
      `Government College Fees in ${ctx.district.name}`,
      `Private College Fees in ${ctx.district.name}`,
      `Hostel and Other Fees`,
      `NRI Quota Fees in ${ctx.district.name}`,
      `Fee Comparison with Nearby Districts`,
    ],
    seoKeywords: [
      `B.Tech fees ${ctx.district.name}`,
      `${ctx.district.name} engineering college fees`,
      `${ctx.district.name} B.Tech fee structure ${ctx.year}`,
      `government college fees ${ctx.district.name}`,
      `private college fees ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `What is the B.Tech fee for government colleges in ${ctx.district.name}?`,
        answer: `Government engineering college fees in ${ctx.district.name} range from approximately ₹10,000 to ₹1,00,000 per year, depending on the college. Hostel fees are additional.`,
      },
      {
        question: `What is the B.Tech fee for private colleges in ${ctx.district.name}?`,
        answer: `Private engineering college fees in ${ctx.district.name} range from approximately ₹5 lakh to ₹25 lakh per year. Deemed universities may charge higher fees.`,
      },
    ],
    internalLinks: [
      { label: `Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `Seat Matrix ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/seat-matrix` },
      { label: `Documents Required`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/documents-required` },
    ],
  }),

  'documents-required': (ctx) => ({
    metaTitle: `Documents Required for JEE Counselling in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    metaDescription: `Complete list of documents required for JEE counselling in ${ctx.district.name}, ${ctx.state.name}. JEE scorecard, admit card, class 10/12 marksheets, domicile, category certificates, and more.`,
    h1: `Documents Required for JEE Counselling in ${ctx.district.name} ${ctx.year}`,
    h2s: [
      `Essential Documents for JEE Counselling`,
      `Category Certificate Requirements`,
      `${ctx.state.name} Domicile Requirements for ${ctx.district.name}`,
      `Document Verification Process in ${ctx.district.name}`,
      `Common Document Mistakes to Avoid`,
    ],
    seoKeywords: [
      `documents for JEE counselling ${ctx.district.name}`,
      `${ctx.district.name} counselling documents`,
      `JEE document verification ${ctx.district.name}`,
      `B.Tech admission documents ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `What are the mandatory documents for JEE counselling in ${ctx.district.name}?`,
        answer: `Mandatory documents include: JEE ${ctx.year} Admit Card, JEE Scorecard/Rank Letter, Class 10 Certificate (date of birth), Class 12 Marksheet, Aadhaar Card, Passport-size photographs, and State Domicile Certificate (for ${ctx.state.name} state quota).`,
      },
      {
        question: `Do I need domicile certificate for ${ctx.district.name} counselling?`,
        answer: `${ctx.district.name} falls under ${ctx.state.name} state counselling. You need a valid ${ctx.state.name} domicile certificate to claim state quota seats. Requirements vary — check the official counselling website.`,
      },
    ],
    internalLinks: [
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
      { label: `${ctx.state.name} Counselling Guide`, url: `/counselling/state/${ctx.state.slug}` },
    ],
  }),

  'choice-filling': (ctx) => ({
    metaTitle: `JEE Choice Filling Strategy for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    metaDescription: `Expert JEE choice filling strategy for ${ctx.district.name} students. Learn how to arrange college preferences, use the choice locking system, and maximize your B.Tech seat chances.`,
    h1: `JEE Choice Filling Strategy for ${ctx.district.name} ${ctx.year}`,
    h2s: [
      `How to Fill Choices for JEE Counselling in ${ctx.district.name}`,
      `Step-by-Step Choice Filling Process`,
      `Choice Filling Strategy for ${ctx.district.name} Students`,
      `Common Choice Filling Mistakes`,
      `Using College Predictor for Better Choices`,
      `Choice Locking and Modification Rules`,
    ],
    seoKeywords: [
      `choice filling ${ctx.district.name}`,
      `JEE choice filling strategy ${ctx.district.name}`,
      `${ctx.district.name} college preference list`,
      `how to fill JEE choices ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `How many choices can I fill for JEE counselling in ${ctx.district.name}?`,
        answer: `You can fill up to 300 choices across different colleges and courses in JoSAA counselling. For ${ctx.state.name} state counselling, the limit may vary. Include colleges in ${ctx.district.name} and nearby districts in your preference list.`,
      },
      {
        question: `Should I include colleges outside ${ctx.district.name} in my choices?`,
        answer: `Yes, always include colleges in other districts and states. Do not limit yourself to ${ctx.district.name} only. Fill all 300 choices in order of genuine preference to maximize your seat chances.`,
      },
    ],
    internalLinks: [
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
      { label: `Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `College Predictor`, url: `/predictor` },
    ],
  }),

  'seat-matrix': (ctx) => ({
    metaTitle: `${ctx.district.name} B.Tech Seat Matrix ${ctx.year} — Category-Wise Seat Distribution`,
    metaDescription: `B.Tech seat matrix for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}. Get total seats, AIQ seats, state quota seats, management quota, and NRI quota distribution for each engineering college.`,
    h1: `${ctx.district.name} B.Tech Seat Matrix ${ctx.year}`,
    h2s: [
      `Total B.Tech Seats in ${ctx.district.name}`,
      `College-Wise Seat Distribution`,
      `Category-Wise Seat Breakdown`,
      `AIQ vs State Quota Seats in ${ctx.district.name}`,
      `Management and NRI Quota Seats`,
    ],
    seoKeywords: [
      `${ctx.district.name} B.Tech seat matrix ${ctx.year}`,
      `${ctx.district.name} engineering college seats`,
      `${ctx.district.name} JEE seat distribution`,
      `B.Tech seats in ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `How many B.Tech seats are available in ${ctx.district.name}?`,
        answer: `${ctx.district.name} has ${ctx.colleges.length} engineering colleges with varying seat capacities. Total seats depend on AICTE approval and college infrastructure. Check our detailed seat matrix for college-wise breakdown.`,
      },
      {
        question: `How many AIQ seats are in ${ctx.district.name} colleges?`,
        answer: `15% of total B.Tech seats in government colleges of ${ctx.district.name} are reserved for All India Quota. The remaining 85% are filled through ${ctx.state.name} state counselling.`,
      },
    ],
    internalLinks: [
      { label: `Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `Colleges in ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/all-engineering-colleges` },
    ],
  }),

  'important-dates': (ctx) => ({
    metaTitle: `${ctx.district.name} JEE Counselling Important Dates ${ctx.year} — Full Schedule`,
    metaDescription: `JEE counselling ${ctx.year} important dates for ${ctx.district.name}, ${ctx.state.name}. Registration, choice filling, seat allotment, reporting dates for JoSAA and state counselling. Stay updated.`,
    h1: `${ctx.district.name} JEE Counselling Important Dates ${ctx.year}`,
    h2s: [
      `JoSAA JEE Main Counselling ${ctx.year} Schedule`,
      `${ctx.state.name} State Counselling ${ctx.year} Schedule`,
      `Choice Filling and Locking Dates`,
      `Seat Allotment Result Dates`,
      `Reporting and Document Verification Dates`,
      `Mop-Up and Stray Vacancy Round Dates`,
    ],
    seoKeywords: [
      `${ctx.district.name} JEE counselling dates ${ctx.year}`,
      `JEE counselling schedule ${ctx.district.name}`,
      `${ctx.district.name} B.Tech admission dates`,
      `${ctx.state.name} counselling dates ${ctx.year}`,
    ],
    faqs: [
      {
        question: `When does JEE counselling registration start for ${ctx.district.name} students?`,
        answer: `JoSAA JEE Main counselling ${ctx.year} registration typically starts in July. ${ctx.state.name} state counselling dates are announced separately. Check our important dates page for the latest schedule.`,
      },
      {
        question: `What is the last date for choice filling in ${ctx.district.name}?`,
        answer: `Choice filling deadlines vary by round. Round 1 typically allows 4-5 days for choice filling. Late fees apply after the deadline. Always lock your choices before the scheduled deadline.`,
      },
    ],
    internalLinks: [
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
      { label: `${ctx.state.name} Counselling`, url: `/counselling/state/${ctx.state.slug}` },
      { label: `Latest Updates`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/updates` },
    ],
  }),

  'faq': (ctx) => ({
    metaTitle: `JEE Counselling FAQs for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    metaDescription: `Frequently asked questions about JEE counselling in ${ctx.district.name}, ${ctx.state.name}. Get answers about eligibility, documents, choice filling, seat allotment, and college selection.`,
    h1: `JEE Counselling FAQs for ${ctx.district.name}, ${ctx.state.name}`,
    h2s: [
      `General JEE Counselling Questions for ${ctx.district.name}`,
      `Eligibility and Documents`,
      `College and Cutoff Questions`,
      `Choice Filling and Seat Allotment`,
      `${ctx.state.name} State Counselling Queries`,
    ],
    seoKeywords: [
      `${ctx.district.name} JEE counselling FAQs`,
      `JEE counselling questions ${ctx.district.name}`,
      `${ctx.district.name} B.Tech admission FAQs`,
      `${ctx.state.name} counselling queries`,
    ],
    faqs: [
      {
        question: `What is the JEE qualifying cutoff for ${ctx.district.name} students?`,
        answer: `JEE Main qualification is based on Class 12 marks — General/OBC candidates need 75% aggregate (or top 20 percentile) and SC/ST candidates need 65%. These are minimum eligibility criteria — actual college cutoffs are much higher.`,
      },
      {
        question: `Can students from other states apply to ${ctx.district.name} colleges?`,
        answer: `For AIQ seats (15%), yes. For state quota seats, you need ${ctx.state.name} domicile. Private colleges in ${ctx.district.name} may have management quota seats open to all-India candidates, but at higher fees.`,
      },
      {
        question: `What is the counselling process for ${ctx.district.name}?`,
        answer: `The process includes: 1) Registration on JoSAA and ${ctx.state.name} portals, 2) Document upload and verification, 3) Choice filling (up to 300 preferences), 4) Seat allotment based on rank and preference, 5) Reporting to the allotted college.`,
      },
      {
        question: `Is there ${ctx.state.name} state quota in ${ctx.district.name} engineering colleges?`,
        answer: `Yes, 85% of government college seats in ${ctx.district.name} are filled through ${ctx.state.name} state quota. Eligibility requires valid ${ctx.state.name} domicile as per state rules.`,
      },
      {
        question: `When will the ${ctx.district.name} JEE counselling ${ctx.year} start?`,
        answer: `JoSAA counselling is expected to start in July ${ctx.year}, followed by ${ctx.state.name} state counselling. Watch our updates page for the latest announcements.`,
      },
    ],
    internalLinks: [
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
      { label: `Documents Required`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/documents-required` },
      { label: `Important Dates`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/important-dates` },
    ],
  }),

  'all-engineering-colleges': (ctx) => ({
    metaTitle: `Engineering Colleges in ${ctx.district.name}, ${ctx.state.name} ${ctx.year} — Complete List`,
    metaDescription: `Complete list of engineering colleges in ${ctx.district.name}, ${ctx.state.name}. Find government and private B.Tech colleges with AICTE approval, fees, cutoff, seat matrix, and admission process.`,
    h1: `Engineering Colleges in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    h2s: [
      `List of Engineering Colleges in ${ctx.district.name}`,
      `Government Engineering Colleges in ${ctx.district.name}`,
      `Private Engineering Colleges in ${ctx.district.name}`,
      `College Comparison: Fees, Cutoff, and Seats`,
      `How to Choose the Right College in ${ctx.district.name}`,
    ],
    seoKeywords: [
      `engineering colleges in ${ctx.district.name}`,
      `B.Tech colleges in ${ctx.district.name}`,
      `${ctx.district.name} engineering college list`,
      `${ctx.district.name} government engineering college`,
      `${ctx.district.name} private engineering college`,
    ],
    faqs: [
      {
        question: `How many engineering colleges are in ${ctx.district.name}?`,
        answer: `${ctx.district.name} has ${ctx.colleges.length} engineering college(s). ${govtCount(ctx.colleges)} government and ${privateCount(ctx.colleges)} private.`,
      },
      {
        question: `Which is the best engineering college in ${ctx.district.name}?`,
        answer: ctx.colleges.length > 0
          ? `${ctx.colleges[0]?.name || `The engineering college in ${ctx.district.name}`} is among the top choices. Check our college comparison for detailed rankings, fees, and cutoff data.`
          : `${ctx.district.name} does not have engineering colleges. Students typically apply to nearby districts.`,
      },
    ],
    internalLinks: [
      { label: `Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `Fees ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/fees` },
      { label: `Seat Matrix ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/seat-matrix` },
    ],
  }),

  'government-engineering-colleges': (ctx) => ({
    metaTitle: `Government Engineering Colleges in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    metaDescription: `List of government engineering colleges in ${ctx.district.name}, ${ctx.state.name}. Get details on fees (₹10K-1L/year), cutoff ranks, seat matrix, and admission process for ${ctx.year}.`,
    h1: `Government Engineering Colleges in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    h2s: [
      `Government Engineering Colleges in ${ctx.district.name}`,
      `Fee Structure for Government Colleges`,
      `JEE Cutoff for Government Colleges in ${ctx.district.name}`,
      `Seat Matrix for Government Colleges`,
      `Admission Process for Government Colleges`,
    ],
    seoKeywords: [
      `government engineering colleges ${ctx.district.name}`,
      `${ctx.district.name} government B.Tech college`,
      `government college cutoff ${ctx.district.name}`,
      `government B.Tech fees ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `How many government engineering colleges are in ${ctx.district.name}?`,
        answer: `${ctx.district.name} has ${govtCount(ctx.colleges)} government engineering college(s). Government colleges offer the most affordable B.Tech education.`,
      },
      {
        question: `What is the fee for government B.Tech in ${ctx.district.name}?`,
        answer: `Government engineering college fees in ${ctx.district.name} range from approximately ₹10,000 to ₹1,00,000 per year, with additional hostel and miscellaneous fees.`,
      },
    ],
    internalLinks: [
      { label: `Private Colleges ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/private-engineering-colleges` },
      { label: `Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
    ],
  }),

  'private-engineering-colleges': (ctx) => ({
    metaTitle: `Private Engineering Colleges in ${ctx.district.name}, ${ctx.state.name} ${ctx.year} — Fees & Cutoff`,
    metaDescription: `List of private engineering colleges in ${ctx.district.name}, ${ctx.state.name}. Get B.Tech fees (₹5-25L/year), cutoff ranks, management quota, NRI quota, and admission process for ${ctx.year}.`,
    h1: `Private Engineering Colleges in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    h2s: [
      `Private Engineering Colleges in ${ctx.district.name}`,
      `Fee Structure for Private Colleges`,
      `Management and NRI Quota in ${ctx.district.name}`,
      `JEE Cutoff for Private Colleges`,
      `Admission Process for Private Colleges`,
    ],
    seoKeywords: [
      `private engineering colleges ${ctx.district.name}`,
      `${ctx.district.name} private B.Tech college`,
      `private B.Tech fees ${ctx.district.name}`,
      `management quota ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `How many private engineering colleges are in ${ctx.district.name}?`,
        answer: `${ctx.district.name} has ${privateCount(ctx.colleges)} private engineering college(s). Private colleges offer B.Tech at higher fees compared to government institutions.`,
      },
      {
        question: `What is the private B.Tech fee in ${ctx.district.name}?`,
        answer: `Private engineering college fees in ${ctx.district.name} range from approximately ₹5 lakh to ₹25 lakh per year. Deemed university fees may be higher. NRI quota seats have separate fee structures.`,
      },
    ],
    internalLinks: [
      { label: `Government Colleges ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/government-engineering-colleges` },
      { label: `Fees ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/fees` },
    ],
  }),

  'btech-admission': (ctx) => ({
    metaTitle: `B.Tech Admission in ${ctx.district.name}, ${ctx.state.name} ${ctx.year} — Complete Guide`,
    metaDescription: `Complete B.Tech admission guide for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}. Eligibility, JEE cutoff, counselling process, documents, fees, and college list. Get step-by-step guidance.`,
    h1: `B.Tech Admission in ${ctx.district.name}, ${ctx.state.name} ${ctx.year}`,
    h2s: [
      `B.Tech Admission Process in ${ctx.district.name}`,
      `Eligibility Criteria for B.Tech in ${ctx.district.name}`,
      `JEE Cutoff for ${ctx.district.name} B.Tech Colleges`,
      `Fee Structure for B.Tech in ${ctx.district.name}`,
      `Counselling Process and Document Verification`,
      `Tips for Securing B.Tech Seat in ${ctx.district.name}`,
    ],
    seoKeywords: [
      `B.Tech admission ${ctx.district.name} ${ctx.year}`,
      `${ctx.district.name} B.Tech admission process`,
      `how to get B.Tech seat in ${ctx.district.name}`,
      `B.Tech eligibility ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `What is the eligibility for B.Tech admission in ${ctx.district.name}?`,
        answer: `Students must: 1) Qualify JEE Main ${ctx.year} with a valid All India Rank, 2) Pass Class 12 with Physics, Chemistry, Mathematics and English, 3) Meet ${ctx.state.name} domicile requirements for state quota.`,
      },
      {
        question: `Can I get direct B.Tech admission in ${ctx.district.name}?`,
        answer: `No, B.Tech admissions in ${ctx.district.name} are strictly through JEE counselling. There is no direct admission. Management quota seats in private colleges also require valid JEE scores.`,
      },
    ],
    internalLinks: [
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
      { label: `Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `Documents Required`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/documents-required` },
    ],
  }),

  'josaa-counselling': (ctx) => ({
    metaTitle: `JoSAA JEE Counselling ${ctx.year} for ${ctx.district.name}, ${ctx.state.name} — Complete Guide`,
    metaDescription: `JoSAA JEE counselling ${ctx.year} guide for ${ctx.district.name} students. AIQ seat registration, choice filling, allotment process, document verification, and important dates.`,
    h1: `JoSAA JEE Counselling ${ctx.year} for ${ctx.district.name} Students`,
    h2s: [
      `What is JoSAA Counselling for ${ctx.district.name} Students?`,
      `JoSAA Registration Process for ${ctx.district.name}`,
      `AIQ Seats Available for ${ctx.district.name} Candidates`,
      `JoSAA Choice Filling Strategy`,
      `JoSAA Seat Allotment Process`,
      `JoSAA vs State Counselling for ${ctx.district.name}`,
    ],
    seoKeywords: [
      `JoSAA counselling ${ctx.district.name}`,
      `JoSAA JEE counselling ${ctx.year} ${ctx.district.name}`,
      `AIQ counselling ${ctx.district.name}`,
      `JoSAA registration ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `What is JoSAA counselling for ${ctx.district.name} students?`,
        answer: `JoSAA (Joint Seat Allocation Authority) conducts JEE counselling for NITs, IIITs, GFTIs, central universities, and deemed universities, with CSAB special rounds for vacant seats. ${ctx.district.name} students must register on josaa.nic.in.`,
      },
      {
        question: `Should I register for both JoSAA and ${ctx.state.name} state counselling?`,
        answer: `Yes, absolutely. Register for both JoSAA (for AIQ seats) and ${ctx.state.name} state counselling (for 85% state quota seats). Missing either limits your options.`,
      },
    ],
    internalLinks: [
      { label: `State Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/state-counselling` },
      { label: `JEE Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/jee-counselling` },
    ],
  }),

  'state-counselling': (ctx) => ({
    metaTitle: `${ctx.state.name} JEE State Counselling ${ctx.year} for ${ctx.district.name} — Complete Guide`,
    metaDescription: `${ctx.state.name} state JEE counselling ${ctx.year} guide for ${ctx.district.name}. State quota registration, eligibility, domicile requirements, seat matrix, and counselling process for ${ctx.district.name} students.`,
    h1: `${ctx.state.name} JEE State Counselling ${ctx.year} for ${ctx.district.name}`,
    h2s: [
      `${ctx.state.name} State Counselling Process`,
      `${ctx.state.name} Domicile Requirements for ${ctx.district.name}`,
      `Reservation Policy in ${ctx.state.name}`,
      `State Quota Seat Matrix for ${ctx.district.name}`,
      `${ctx.state.name} Counselling Important Dates`,
      `How to Apply for ${ctx.state.name} State Counselling`,
    ],
    seoKeywords: [
      `${ctx.state.name} state counselling ${ctx.district.name}`,
      `${ctx.district.name} state quota counselling`,
      `${ctx.state.name} JEE counselling ${ctx.year}`,
      `${ctx.state.name} domicile ${ctx.district.name}`,
    ],
    faqs: [
      {
        question: `How does ${ctx.state.name} state counselling work for ${ctx.district.name} students?`,
        answer: `${ctx.state.name} state counselling covers 85% of government college seats. ${ctx.district.name} students need valid ${ctx.state.name} domicile. The counselling is conducted by ${ctx.state.counsellationAuthority || ctx.state.name + ' counselling authority'}.`,
      },
      {
        question: `What is the reservation policy for ${ctx.district.name} in ${ctx.state.name}?`,
        answer: `${ctx.state.name} follows central reservation policy (SC 15%, ST 7.5%, OBC-NCL 27%, EWS 10%, PwD 5%) plus any state-specific reservations. Check the official counselling portal for detailed category-wise seat distribution.`,
      },
    ],
    internalLinks: [
      { label: `JoSAA Counselling ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/josaa-counselling` },
      { label: `${ctx.state.name} Counselling`, url: `/counselling/state/${ctx.state.slug}` },
    ],
  }),

  'expected-cutoff': (ctx) => ({
    metaTitle: `Expected JEE Cutoff for ${ctx.district.name}, ${ctx.state.name} ${ctx.year} — Predicted Ranks`,
    metaDescription: `Expected JEE cutoff for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}. Predicted opening and closing ranks for government and private B.Tech colleges based on previous year trends.`,
    h1: `Expected JEE Cutoff for ${ctx.district.name} ${ctx.year}`,
    h2s: [
      `Expected Cutoff for Government Colleges in ${ctx.district.name}`,
      `Expected Cutoff for Private Colleges in ${ctx.district.name}`,
      `Category-Wise Expected Cutoff ${ctx.year}`,
      `Previous Year Cutoff Trends for ${ctx.district.name}`,
      `Factors Influencing Cutoff Changes`,
    ],
    seoKeywords: [
      `expected JEE cutoff ${ctx.district.name} ${ctx.year}`,
      `${ctx.district.name} predicted cutoff ${ctx.year}`,
      `expected cutoff ${ctx.district.name} government college`,
      `${ctx.district.name} B.Tech cutoff prediction`,
    ],
    faqs: [
      {
        question: `What is the expected JEE cutoff for government colleges in ${ctx.district.name} ${ctx.year}?`,
        answer: `Expected cutoff varies. Based on ${ctx.year === '2026' ? '2025' : String(Number(ctx.year) - 1)} trends, government college closing ranks in ${ctx.district.name} are likely to remain similar or see minor changes. Use our college predictor for personalized estimates.`,
      },
      {
        question: `Will the cutoff for ${ctx.district.name} increase or decrease in ${ctx.year}?`,
        answer: `Cutoff trends depend on JEE difficulty, number of applicants, and seat availability. Generally, cutoffs remain stable year-on-year with minor fluctuations. Increased competition may push cutoffs slightly higher.`,
      },
    ],
    internalLinks: [
      { label: `Actual Cutoff ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/cutoff` },
      { label: `College Predictor`, url: `/predictor` },
    ],
  }),

  'news': (ctx) => ({
    metaTitle: `${ctx.district.name} JEE Counselling News ${ctx.year} — Latest Updates`,
    metaDescription: `Latest JEE counselling news and updates for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}. Get real-time updates on admission schedules, cutoffs, seat matrices, and counselling announcements.`,
    h1: `${ctx.district.name} JEE Counselling News ${ctx.year}`,
    h2s: [
      `Latest News for ${ctx.district.name} JEE Counselling`,
      `${ctx.state.name} Engineering Education Updates`,
      `JEE ${ctx.year} Announcements for ${ctx.district.name}`,
      `Government Policy Changes Affecting ${ctx.district.name}`,
    ],
    seoKeywords: [
      `${ctx.district.name} JEE news ${ctx.year}`,
      `${ctx.district.name} B.Tech admission news`,
      `${ctx.state.name} engineering education news`,
      `JEE counselling updates ${ctx.district.name}`,
    ],
    faqs: [],
    internalLinks: [
      { label: `Updates ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/updates` },
      { label: `Important Dates`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/important-dates` },
    ],
  }),

  'updates': (ctx) => ({
    metaTitle: `${ctx.district.name} JEE Counselling Updates ${ctx.year} — Real-Time Information`,
    metaDescription: `Real-time JEE counselling updates for ${ctx.district.name}, ${ctx.state.name} ${ctx.year}. Stay informed about registration deadlines, seat allotment results, cutoffs, and counselling rounds.`,
    h1: `${ctx.district.name} JEE Counselling Updates ${ctx.year}`,
    h2s: [
      `Recent Updates for ${ctx.district.name}`,
      `${ctx.state.name} State Counselling Updates`,
      `JoSAA Counselling Updates`,
      `Important Alerts for ${ctx.district.name} Students`,
    ],
    seoKeywords: [
      `${ctx.district.name} JEE updates ${ctx.year}`,
      `${ctx.district.name} counselling updates`,
      `JEE ${ctx.year} latest updates ${ctx.district.name}`,
    ],
    faqs: [],
    internalLinks: [
      { label: `News ${ctx.district.name}`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/news` },
      { label: `Important Dates`, url: `/states/${ctx.state.slug}/${ctx.district.slug}/important-dates` },
    ],
  }),
}
