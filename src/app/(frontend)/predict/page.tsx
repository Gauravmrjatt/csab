import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return generateSEOMetadata({
    title: 'Predict Your JEE College',
    description: 'Predict your JEE college admission chances using AI.',
  })
}

export default function PredictPage() {
  redirect('/predictor')
}
