// @ts-nocheck
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.js'

const KNOWN = [
  'All India Institute of Engineering Sciences Delhi', 'AIIMS Delhi',
  'Post Graduate Institute of Engineering Education and Research', 'PGIMER Chandigarh',
  'Christian Engineering College', 'CMC Vellore',
  'JIPMER', 'Jawaharlal Institute of Postgraduate Engineering Education and Research',
  'Institute of Engineering Sciences BHU', 'Banaras Hindu University',
  'Kasturba Engineering College Manipal', 'KMC Manipal',
  'Seth GS Engineering College', 'King Edward Memorial Hospital',
  'Grant Engineering College and Sir Jamshedjee Jeejeebhoy Group of Hospitals', 'Grant Engineering College',
  'Madras Engineering College',
  'Maulana Azad Engineering College',
  'Lady Hardinge Engineering College',
  'Safdarjung Hospital', 'Vardhman Mahavir Engineering College',
  'University College of Engineering Sciences',
  'Government Engineering College and Hospital Chandigarh',
  'B.J. Engineering College Ahmedabad',
  'Sri Venkateswara Institute of Engineering Sciences',
  'Rajendra Institute of Engineering Sciences',
  'Government Engineering College Nagpur',
  'Calcutta National Engineering College',
  'R. G. Kar Engineering College and Hospital',
  'Andhra Engineering College',
  'Guntur Engineering College',
  'Kurnool Engineering College',
  'King George\'s Engineering University', 'KGMU',
  'Motilal Nehru Engineering College',
  'Sarojini Naidu Engineering College',
  'GSVM Engineering College',
]

async function main() {
  const payload = await getPayload({ config })
  const all = await payload.find({ collection: 'colleges', limit: 1000, depth: 0 })

  console.log('=== SAMPLE COLLEGE NAMES (first 50) ===')
  all.docs.slice(0, 50).forEach(c => {
    console.log(`  "${c.name}"  (type: ${c.type})`)
  })

  console.log('\n=== MATCHING KNOWN RANKINGS ===')
  for (const known of KNOWN) {
    const lower = known.toLowerCase()
    const matches = all.docs.filter(c => {
      const cl = c.name.toLowerCase()
      return cl.includes(lower) || lower.includes(cl) || cl.startsWith(lower.slice(0, 15))
    })
    if (matches.length === 1) {
      console.log(`  ✅ "${known}" → "${matches[0].name}"`)
    } else if (matches.length > 1) {
      console.log(`  ⚠️  "${known}" → multiple (${matches.length}): ${matches.map(m => `"${m.name}"`).join(', ')}`)
    } else {
      console.log(`  ❌ "${known}" → no match`)
    }
  }

  process.exit(0)
}
main().catch(console.error)
