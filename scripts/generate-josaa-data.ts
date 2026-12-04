/**
 * Generates `src/data/josaa-cutoffs.json` from the raw JoSAA opening/closing rank CSV.
 *
 * The source CSV (98 MB, ~588k rows) is kept outside the repository because it is
 * refreshed by the JoSAA scraper. This script compresses it into a small
 * dictionary-encoded file the predictor can load in ~150ms:
 *
 *   { institutes, programs, seats, quotas, genders, rows }
 *
 * `rows` stores every record as a 9-number tuple:
 *   [year, round, instituteIdx, programIdx, quotaIdx, seatIdx, genderIdx, opening, closing]
 *
 * Usage:
 *   pnpm generate:josaa                                     # default source path
 *   pnpm generate:josaa -- --source /path/to/other.csv
 *   pnpm generate:josaa -- --source ... --out src/data/foo.json
 */
import fs from 'fs'
import path from 'path'

const DEFAULT_SOURCE =
  '/Users/gauravchaudhary/josaa_data/josaa_opening_closing_ranks_2016_2026.csv'
const DEFAULT_OUT = 'src/data/josaa-cutoffs.json'

const EXPECTED_COLUMNS = [
  'Year',
  'Round',
  'Institute',
  'Academic Program Name',
  'Quota',
  'Seat Type',
  'Gender',
  'Opening Rank',
  'Closing Rank',
  'Opening Rank Value',
  'Closing Rank Value',
]

function readArg(flag: string, fallback: string): string {
  const argv = process.argv.slice(2)
  const i = argv.indexOf(flag)
  if (i !== -1 && argv[i + 1]) return argv[i + 1]
  return fallback
}

/** RFC4180 field splitter. Handles quoted fields containing commas and escaped quotes. */
function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        cur += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      out.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur)
  return out
}

function main() {
  const source = readArg('--source', DEFAULT_SOURCE)
  const out = readArg('--out', DEFAULT_OUT)

  if (!fs.existsSync(source)) {
    console.error(`Source CSV not found: ${source}`)
    console.error('Pass it explicitly:  pnpm generate:josaa -- --source /path/to/file.csv')
    process.exit(1)
  }

  console.log(`Reading ${source} ...`)
  const raw = fs.readFileSync(source, 'utf8')
  const lines = raw.split('\n').filter((l) => l.length > 0)
  if (lines.length < 2) {
    console.error('CSV has no data rows.')
    process.exit(1)
  }

  const header = splitCsvLine(lines[0]).map((h) => h.trim())
  for (const col of EXPECTED_COLUMNS) {
    if (!header.includes(col)) {
      console.error(`Missing expected column "${col}". Found: ${header.join(', ')}`)
      process.exit(1)
    }
  }
  const col = (name: string) => header.indexOf(name)

  const cYear = col('Year')
  const cRound = col('Round')
  const cInstitute = col('Institute')
  const cProgram = col('Academic Program Name')
  const cQuota = col('Quota')
  const cSeat = col('Seat Type')
  const cGender = col('Gender')
  const cOpening = col('Opening Rank Value')
  const cClosing = col('Closing Rank Value')

  const institutes: string[] = []
  const programs: string[] = []
  const seats: string[] = []
  const quotas: string[] = []
  const genders: string[] = []
  const instIdx = new Map<string, number>()
  const progIdx = new Map<string, number>()
  const seatIdx = new Map<string, number>()
  const quotaIdx = new Map<string, number>()
  const genderIdx = new Map<string, number>()

  const intern = (map: Map<string, number>, list: string[], value: string): number => {
    const key = value.trim()
    let idx = map.get(key)
    if (idx === undefined) {
      idx = list.length
      list.push(key)
      map.set(key, idx)
    }
    return idx
  }

  const rows: number[][] = []
  const errors: string[] = []
  const maxErrors = 10

  for (let i = 1; i < lines.length; i++) {
    const fields = splitCsvLine(lines[i])
    if (fields.length !== EXPECTED_COLUMNS.length) {
      if (errors.length < maxErrors) {
        errors.push(`line ${i + 1}: expected ${EXPECTED_COLUMNS.length} fields, got ${fields.length}`)
      }
      continue
    }

    const year = Number.parseInt(fields[cYear], 10)
    const round = Number.parseInt(fields[cRound], 10)
    const opening = Number.parseInt(fields[cOpening], 10)
    const closing = Number.parseInt(fields[cClosing], 10)

    if (!Number.isFinite(year) || !Number.isFinite(round)) {
      if (errors.length < maxErrors) errors.push(`line ${i + 1}: non-numeric year/round`)
      continue
    }
    if (!Number.isFinite(opening) || !Number.isFinite(closing)) {
      if (errors.length < maxErrors) errors.push(`line ${i + 1}: non-numeric rank value`)
      continue
    }

    rows.push([
      year,
      round,
      intern(instIdx, institutes, fields[cInstitute]),
      intern(progIdx, programs, fields[cProgram]),
      intern(quotaIdx, quotas, fields[cQuota]),
      intern(seatIdx, seats, fields[cSeat]),
      intern(genderIdx, genders, fields[cGender]),
      opening,
      closing,
    ])
  }

  if (errors.length > 0) {
    console.error('Encountered malformed rows:')
    for (const e of errors) console.error(`  ${e}`)
    process.exit(1)
  }

  const payload = {
    version: 1,
    generatedAt: new Date().toISOString(),
    source: path.basename(source),
    institutes,
    programs,
    seats,
    quotas,
    genders,
    rows,
  }

  const outPath = path.resolve(process.cwd(), out)
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, JSON.stringify(payload))

  const sizeMb = (fs.statSync(outPath).size / 1e6).toFixed(1)
  const years = [...new Set(rows.map((r) => r[0]))].sort()
  console.log(`Wrote ${out} (${sizeMb} MB)`)
  console.log(`  rows       ${rows.length.toLocaleString('en-IN')}`)
  console.log(`  years      ${years[0]}-${years[years.length - 1]}`)
  console.log(`  institutes ${institutes.length}`)
  console.log(`  programs   ${programs.length}`)
  console.log(`  seats      ${seats.length}  [${seats.join(', ')}]`)
  console.log(`  quotas     ${quotas.length}  [${quotas.join(', ')}]`)
  console.log(`  genders    ${genders.length}  [${genders.join(', ')}]`)
}

main()
