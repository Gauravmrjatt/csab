import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { PageHero } from '@/components/shared/PageHero'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'
import { generateFAQSchema, generateBreadcrumbSchema } from '@/lib/structured-data'
import { JsonLd } from '@/components/shared/JsonLd'

export async function generateMetadata(): Promise<Metadata> {
  return generateSEOMetadata({
    title: 'JEE Counselling FAQs 2026 — Everything You Need to Know',
    description: 'Get answers to all your JEE counselling questions: what is JEE counselling, how does it work, AIQ vs state quota difference, documents needed, round-wise process, fees, and expert tips for 2026.',
    path: '/faq/jee-counselling',
  })
}

const GEO_FAQS = [
  {
    question: 'What is JEE counselling?',
    answer: 'JEE counselling is the centralized seat allocation process for undergraduate engineering courses (B.Tech, B.Arch, B.Planning) in India. NTA conducts JEE Main in two sessions (January and April), and seat allocation for NITs, IIITs, GFTIs, and IITs (via JEE Advanced) is conducted by JoSAA, followed by CSAB special rounds for leftover seats. State authorities conduct counselling for state-level colleges. Candidates who qualify JEE Main can participate in counselling rounds to secure admission based on their rank, category, and preferences.',
  },
  {
    question: 'How does JEE counselling work?',
    answer: 'JEE counselling works in a step-by-step process: (1) Registration on the counselling portal, (2) Payment of counselling fee and security deposit, (3) Choice filling and locking — candidates select and rank their preferred colleges and courses, (4) Seat allotment based on JEE rank, category, and choices, (5) Reporting to the allotted college for document verification and admission confirmation. JoSAA typically conducts 5-6 rounds of seat allotment, followed by CSAB special rounds for vacant seats.',
  },
  {
    question: 'What is the difference between AIQ and state quota in JEE counselling?',
    answer: 'JoSAA counselling covers seats in NITs, IIITs, GFTIs, central and deemed universities (split into All India and Home State quota seats), and IITs through JEE Advanced ranks. It is conducted at josaa.nic.in and is open to candidates from any state, though Home State quota seats require domicile of that state. State counselling covers state-level government and private colleges and is conducted by individual state counselling authorities, generally restricted to candidates who meet the state\'s domicile requirements.',
  },
  {
    question: 'What documents are required for JEE counselling?',
    answer: 'The key documents required for JEE counselling are: JEE Main 2026 admit card and scorecard, Class 10 and 12 mark sheets and certificates, Category certificate (SC/ST/OBC-NCL/EWS) if applicable, PwD certificate if applicable, Domicile certificate (for state quota), Aadhaar card or government ID proof, Passport-size photographs, and Provisional allotment letter (after seat allotment). Ensure category certificates are issued within the validity period specified by the counselling authority.',
  },
  {
    question: 'How many rounds are there in JEE counselling?',
    answer: 'JoSAA JEE counselling typically has 5-6 rounds of seat allotment, with seat-float and withdraw options available at each stage, followed by CSAB special rounds for leftover seats. State counselling may have 3-4 rounds depending on the state. Withdrawal rules, seat-acceptance fees, and reporting deadlines apply at every stage — check the JoSAA business rules for the current year before withdrawing.',
  },
  {
    question: 'Can I get B.Tech with 50000 rank in JEE?',
    answer: 'Yes, a JEE rank of 50,000 can secure B.Tech seats, especially in state quota, GFTIs, IIITs, or private colleges. For top IITs and NITs, ranks below 5,000-10,000 are typically needed. However, at rank 50,000, you can get B.Tech in many state government colleges (especially in states with more seats), newer NITs, or private colleges. Use our JEE college predictor to check specific college options for your rank.',
  },
  {
    question: 'What is the JEE counselling fee for 2026?',
    answer: 'The JEE counselling fee for 2026 varies by quota and institute type. For JoSAA counselling, candidates pay a registration fee (around ₹1,000 for General/OBC-NCL and ₹500 for SC/ST/PwD), plus a seat acceptance fee when a seat is allotted (around ₹25,000-₹40,000 for General candidates and half for SC/ST/PwD, lower for NIT/IIIT/GFTI seats), which is adjusted against your institute fees. State counselling fees vary by state, typically ₹500-₹2,500 for registration plus varying security deposits.',
  },
  {
    question: 'When does JEE counselling 2026 start?',
    answer: 'JEE counselling 2026 is expected to begin in June-July 2026, a few weeks after the JEE Main Session 2 results (expected in April-May 2026). NTA conducts JEE Main in two sessions — January and April — and the better of the two scores is considered for ranking. JoSAA typically announces the schedule on josaa.nic.in after results are declared. State counselling runs on parallel timelines from July to October.',
  },
  {
    question: 'How to check JEE seat allotment result?',
    answer: 'JEE seat allotment results are published on the official JoSAA website (josaa.nic.in) in PDF format. To check: visit josaa.nic.in, go to the UG counselling section, click on the seat allotment result link for the relevant round, download the PDF, and search for your roll number using Ctrl+F. Results are first released as provisional (with a grievance window) and then as final. You can also check your allotment status by logging into your JoSAA counselling account.',
  },
  {
    question: 'What is the JEE counselling process for state quota?',
    answer: 'State quota JEE counselling covers state-level government and private engineering colleges in each state. The process varies by state but generally includes: separate registration on the state counselling portal, choice filling for state colleges, seat allotment based on JEE rank and state-specific reservation policy, and reporting. Domicile requirements differ — some states (like Maharashtra) require domicile, while others admit all-India candidates. Register for both JoSAA and your state counselling to maximize options.',
  },
  {
    question: 'What are the best JEE college predictor tools?',
    answer: 'The best JEE college predictors use historical JoSAA and state counselling cutoff data (3-5 years) to estimate admission chances. Key factors to evaluate: data freshness (last 3-5 years of cutoffs), coverage (B.Tech, B.Arch, B.Planning, state-wise), category handling (General, OBC, SC, ST, EWS), and output format (safe/likely/risky bands). Look for predictors that base results on official JoSAA and state allotment data rather than estimates.',
  },
  {
    question: 'What is choice filling in JEE counselling?',
    answer: 'Choice filling is the step where candidates select and rank their preferred colleges and courses in order of preference. You can fill up to 300 choices across different colleges and courses. The allotment algorithm assigns you the highest-ranked choice for which you meet the cutoff. Key strategies: fill all choices you would accept (no penalty for long lists), research past-year cutoffs before ordering choices, place your dream college first, and always lock your choices before the deadline.',
  },
]

export default async function JEECounsellingFAQPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com'

  return (
    <>
      <JsonLd data={generateBreadcrumbSchema([
        { name: 'Home', url: siteUrl },
        { name: 'FAQs', url: `${siteUrl}/faq` },
        { name: 'JEE Counselling FAQs', url: `${siteUrl}/faq/jee-counselling` },
      ])} />
      <JsonLd data={generateFAQSchema(GEO_FAQS)} />

      <PageHero
        badge="FAQs"
        title="JEE Counselling 2026 — All Your Questions Answered"
        subtitle="Quick, concise answers to the most common JEE counselling questions. Optimized for quick reading and AI-powered search assistants."
      />

      <Section>
        <Container className="max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {GEO_FAQS.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-4xl">
          <div className="rounded-xl bg-primary-navy p-8 text-white text-center">
            <h2 className="text-2xl font-bold mb-2">Need Personalised Guidance?</h2>
            <p className="text-white/80 mb-6">Get one-on-one counselling from our expert counsellors.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center rounded-lg bg-button-gold px-6 py-3 font-semibold text-primary-navy hover:bg-button-gold-hover transition-colors"
              >
                Talk to an Expert
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10 transition-colors"
              >
                View Plans
              </Link>
              <Link
                href="/counselling"
                className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Read Guides
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
