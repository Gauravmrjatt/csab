import { ComparisonTable } from '@/components/shared/ComparisonTable'

interface ComparisonRowData {
  label: string
  columnA?: string
  columnB?: string
  columnC?: string
}

interface ComparisonTableBlockProps {
  heading?: string
  rows?: ComparisonRowData[]
  embedded?: boolean
}

export function ComparisonTableBlock({ heading, rows, embedded }: ComparisonTableBlockProps) {
  if (!rows || rows.length === 0) return null

  const columns = [
    { label: 'Feature' },
    { label: 'Option A' },
    { label: 'Option B' },
    { label: 'Option C' },
  ]

  const table = <ComparisonTable title={heading} columns={columns} rows={rows} />

  if (embedded) {
    return <div>{table}</div>
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{table}</div>
  )
}
