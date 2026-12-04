// @ts-nocheck
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.js'

const RANKINGS = [
  ['Madras Engineering College, Chennai', 17],
  ['Calcutta National Med Coll, Kolkata', 29],
  ['Maulana Azad Engineering College, New Delhi', 13],
  ['Lady Hardinge Engineering College, New Delhi', 14],
  ['University College of Engineering Sciences, New Delhi', 21],
  ['B.J. Engineering College, Ahmedabad', 22],
  ['Vardhman Mahavir Engineering College and Safdarjung Hospital', 19],
  ['Kasturba Engineering College, Manipal', 11],
  ['Kasturba Engineering College, Mangalore', 11],
  ['Andhra Engineering College, Visakhapatnam', 45],
  ['Guntur Engineering College, Guntur', 46],
  ['Rangaraya Engineering College, Kakinada', 47],
  ['Siddartha Engineering College, Vijayawada', 48],
  ['Kurnool Engineering College, Kurnool', 49],
  ['Grant Engineering Coll & Sir J.J.Hosp, Mumbai', 15],
  ['Govt. Engineering College, Nagpur', 27],
  ['Govt.Engineering College, Thiruvananthapuram', 28],
  ['Sri Venkateswara Engineering College, Tirupati', 23],
  ['JIPMER Puducherry', 5],
  ['JIPMER Karaikal', 5],
  ['Yenepoya Engineering College, Mangalore', 35],
  ['Government Engineering College and Hospital, Chandigar', 20],
  ['Moti Lal Nehru Engineering Coll, Allahabad', 43],
  ['S.N. Engineering College, Agra', 44],
  ['Grant Engineering Coll & Sir J.J.Hosp, Mumbai', 15],
  ['Institute of Engineering Sciences & SUM Hospital', 6],
  ['Dr. DY Patil Engineering College, Navi Mumbai', 34],
  ['B.J. Government Engineering College, Pune', 22],
  ['Bharati Vidyapeeth DU Engineering College, Pune', 34],
  ['JSS Engineering College, Mysuru', 36],
  ['Amrita Institute of Engineering Science, Kochi', 7],
  ['king george engineering university', 8],
]

async function main() {
  const payload = await getPayload({ config })
  const all = await payload.find({ collection: 'colleges', limit: 2000, depth: 0 })
  const list = all.docs
  const nameMap = new Map(list.map(c => [c.name.toLowerCase().trim(), c]))
  payload.logger.info('Loaded ' + list.length + ' colleges')

  let matched = 0
  const uniq = new Set()

  for (const [dbName, rank] of RANKINGS) {
    const lower = dbName.toLowerCase().trim()
    const c = nameMap.get(lower)
    if (!c) {
      payload.logger.info('  NO: "' + dbName + '"')
      continue
    }
    if (uniq.has(c.id)) {
      payload.logger.info('  DUP: "' + dbName + '" (already ranked)')
      continue
    }
    try {
      await payload.update({
        collection: 'colleges',
        id: c.id,
        data: { ranking: rank },
        depth: 0,
      })
      uniq.add(c.id)
      payload.logger.info('  OK r' + rank + ': "' + dbName + '"')
      matched++
    } catch (err) {
      payload.logger.warn('  ERR: ' + err.message)
    }
  }

  payload.logger.info('\nSet rankings for ' + matched + ' colleges')
  process.exit(0)
}
main().catch(console.error)
