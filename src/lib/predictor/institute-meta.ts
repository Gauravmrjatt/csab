/**
 * Static metadata derived from the JoSAA institute list.
 *
 * The JoSAA opening/closing rank CSV does not carry a state or an institute type,
 * but both are needed by the predictor UI (the State filter and the College Type
 * badge/filter). This module maps each of the 151 institutes to its state and
 * derives its type from the institute name.
 *
 * `INSTITUTE_STATE` is keyed by the exact institute string used in the source CSV.
 * `loadInstituteMeta()` asserts full coverage so a renamed institute in a future
 * scrape fails loudly instead of silently showing a blank state.
 */

export type CollegeType =
  | 'Govt-IIT'
  | 'Govt-NIT'
  | 'Govt-IIIT'
  | 'Govt-GFTI'
  | 'Govt-SPA'
  | 'Govt-Central'

/** Exact institute name (as published by JoSAA) -> Indian state / union territory. */
export const INSTITUTE_STATE: Record<string, string> = {
  'Assam University, Silchar': 'Assam',
  'Atal Bihari Vajpayee Indian Institute of Information Technology & Management Gwalior': 'Madhya Pradesh',
  'Birla Institute of Technology, Deoghar Off-Campus': 'Jharkhand',
  'Birla Institute of Technology, Mesra, Ranchi': 'Jharkhand',
  'Birla Institute of Technology, Patna Off-Campus': 'Bihar',
  'CU Jharkhand': 'Jharkhand',
  'Central University of Haryana': 'Haryana',
  'Central University of Jammu': 'Jammu & Kashmir',
  'Central University of Karnataka': 'Karnataka',
  'Central University of Punjab, Bathinda': 'Punjab',
  'Central University of Rajasthan, Rajasthan': 'Rajasthan',
  'Central institute of Technology Kokrajar, Assam': 'Assam',
  'Chhattisgarh Swami Vivekanada Technical University, Bhilai (CSVTU Bhilai)': 'Chhattisgarh',
  'Dr. B R Ambedkar National Institute of Technology, Jalandhar': 'Punjab',
  'Gati Shakti Vishwavidyalaya, Vadodara': 'Gujarat',
  'Ghani Khan Choudhary Institute of Engineering and Technology, Malda, West Bengal': 'West Bengal',
  'Gurukula Kangri Vishwavidyalaya, Haridwar': 'Uttarakhand',
  'HNB Garhwal University Srinagar (Garhwal)': 'Uttarakhand',
  'INDIAN INSTITUTE OF INFORMATION TECHNOLOGY SENAPATI MANIPUR': 'Manipur',
  'Indian Institute of Carpet Technology, Bhadohi': 'Uttar Pradesh',
  'Indian Institute of Crop Processing Technology, Thanjavur, Tamilnadu': 'Tamil Nadu',
  'Indian Institute of Engineering Science and Technology, Shibpur': 'West Bengal',
  'Indian Institute of Handloom Technology(IIHT), Varanasi': 'Uttar Pradesh',
  'Indian Institute of Handloom Technology, Salem': 'Tamil Nadu',
  'Indian Institute of Information Technology (IIIT) Nagpur': 'Maharashtra',
  'Indian Institute of Information Technology (IIIT) Pune': 'Maharashtra',
  'Indian Institute of Information Technology (IIIT) Ranchi': 'Jharkhand',
  'Indian Institute of Information Technology (IIIT), Sri City, Chittoor': 'Andhra Pradesh',
  'Indian Institute of Information Technology (IIIT)Kota, Rajasthan': 'Rajasthan',
  'Indian Institute of Information Technology Bhagalpur': 'Bihar',
  'Indian Institute of Information Technology Bhopal': 'Madhya Pradesh',
  'Indian Institute of Information Technology Design & Manufacturing Kurnool, Andhra Pradesh': 'Andhra Pradesh',
  'Indian Institute of Information Technology Guwahati': 'Assam',
  'Indian Institute of Information Technology Lucknow': 'Uttar Pradesh',
  'Indian Institute of Information Technology Manipur': 'Manipur',
  'Indian Institute of Information Technology Srirangam, Tiruchirappalli': 'Tamil Nadu',
  'Indian Institute of Information Technology Surat': 'Gujarat',
  'Indian Institute of Information Technology Tiruchirappalli': 'Tamil Nadu',
  'Indian Institute of Information Technology(IIIT) Dharwad': 'Karnataka',
  'Indian Institute of Information Technology(IIIT) Kalyani, West Bengal': 'West Bengal',
  'Indian Institute of Information Technology(IIIT) Kilohrad, Sonepat, Haryana': 'Haryana',
  'Indian Institute of Information Technology(IIIT) Kottayam': 'Kerala',
  'Indian Institute of Information Technology(IIIT) Una, Himachal Pradesh': 'Himachal Pradesh',
  'Indian Institute of Information Technology(IIIT), Sri City, Chittoor District, Andhra Pradesh': 'Andhra Pradesh',
  'Indian Institute of Information Technology(IIIT), Sri City, Chittoor District, Andra Pradesh': 'Andhra Pradesh',
  'Indian Institute of Information Technology(IIIT), Vadodara, Gujrat': 'Gujarat',
  'Indian Institute of Information Technology, Agartala': 'Tripura',
  'Indian Institute of Information Technology, Allahabad': 'Uttar Pradesh',
  'Indian Institute of Information Technology, Design & Manufacturing, Kancheepuram': 'Tamil Nadu',
  'Indian Institute of Information Technology, Vadodara International Campus Diu (IIITVICD)': 'Gujarat',
  'Indian Institute of Science, Bangalore': 'Karnataka',
  'Indian Institute of Technology (BHU) Varanasi': 'Uttar Pradesh',
  'Indian Institute of Technology (ISM) Dhanbad': 'Jharkhand',
  'Indian Institute of Technology Bhilai': 'Chhattisgarh',
  'Indian Institute of Technology Bhubaneswar': 'Odisha',
  'Indian Institute of Technology Bombay': 'Maharashtra',
  'Indian Institute of Technology Delhi': 'Delhi',
  'Indian Institute of Technology Dharwad': 'Karnataka',
  'Indian Institute of Technology Gandhinagar': 'Gujarat',
  'Indian Institute of Technology Goa': 'Goa',
  'Indian Institute of Technology Guwahati': 'Assam',
  'Indian Institute of Technology Hyderabad': 'Telangana',
  'Indian Institute of Technology Indore': 'Madhya Pradesh',
  'Indian Institute of Technology Jammu': 'Jammu & Kashmir',
  'Indian Institute of Technology Jodhpur': 'Rajasthan',
  'Indian Institute of Technology Kanpur': 'Uttar Pradesh',
  'Indian Institute of Technology Kharagpur': 'West Bengal',
  'Indian Institute of Technology Madras': 'Tamil Nadu',
  'Indian Institute of Technology Mandi': 'Himachal Pradesh',
  'Indian Institute of Technology Palakkad': 'Kerala',
  'Indian Institute of Technology Patna': 'Bihar',
  'Indian Institute of Technology Roorkee': 'Uttarakhand',
  'Indian Institute of Technology Ropar': 'Punjab',
  'Indian Institute of Technology Tirupati': 'Andhra Pradesh',
  'Indian School of Mines Dhanbad': 'Jharkhand',
  'Indian institute of information technology, Raichur, Karnataka': 'Karnataka',
  'Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus, Bhubaneswar': 'Odisha',
  'Institute of Engineering and Technology, Dr. H. S. Gour University. Sagar (A Central University)': 'Madhya Pradesh',
  'Institute of Infrastructure, Technology, Research and Management-Ahmedabad': 'Gujarat',
  'Institute of Technology, Guru Ghasidas Vishwavidyalaya (A Central University), Bilaspur, (C.G.)': 'Chhattisgarh',
  'International Institute of Information Technology, Bhubaneswar': 'Odisha',
  'International Institute of Information Technology, Naya Raipur': 'Chhattisgarh',
  'Islamic University of Science and Technology Kashmir': 'Jammu & Kashmir',
  'J.K. Institute of Applied Physics & Technology, Department of Electronics & Communication, University of Allahabad- Allahabad': 'Uttar Pradesh',
  'Jawaharlal Nehru University, Delhi': 'Delhi',
  'Malaviya National Institute of Technology Jaipur': 'Rajasthan',
  'Maulana Azad National Institute of Technology Bhopal': 'Madhya Pradesh',
  'Mizoram University, Aizawl': 'Mizoram',
  'Motilal Nehru National Institute of Technology Allahabad': 'Uttar Pradesh',
  'National Institute of Advanced Manufacturing Technology, Ranchi': 'Jharkhand',
  'National Institute of Electronics and Information Technology, Agartala': 'Tripura',
  'National Institute of Electronics and Information Technology, Aizawl': 'Mizoram',
  'National Institute of Electronics and Information Technology, Ajmer (Rajasthan)': 'Rajasthan',
  'National Institute of Electronics and Information Technology, Aurangabad (Maharashtra)': 'Maharashtra',
  'National Institute of Electronics and Information Technology, Calicut': 'Kerala',
  'National Institute of Electronics and Information Technology, Gorakhpur (UP)': 'Uttar Pradesh',
  'National Institute of Electronics and Information Technology, Imphal': 'Manipur',
  'National Institute of Electronics and Information Technology, Kohima': 'Nagaland',
  'National Institute of Electronics and Information Technology, Patna (Bihar)': 'Bihar',
  'National Institute of Electronics and Information Technology, Ropar (Punjab)': 'Punjab',
  'National Institute of Electronics and Information Technology, Srinagar': 'Jammu & Kashmir',
  'National Institute of Food Technology Entrepreneurship and Management, Kundli': 'Haryana',
  'National Institute of Food Technology Entrepreneurship and Management, Sonepat, Haryana': 'Haryana',
  'National Institute of Food Technology Entrepreneurship and Management, Thanjavur': 'Tamil Nadu',
  'National Institute of Food Technology, Entrepreneurship and Management (NIFTEM) - Thanjavur': 'Tamil Nadu',
  'National Institute of Foundry & Forge Technology, Hatia, Ranchi': 'Jharkhand',
  'National Institute of Technical Teachers Training and Research Bhopal': 'Madhya Pradesh',
  'National Institute of Technology Agartala': 'Tripura',
  'National Institute of Technology Arunachal Pradesh': 'Arunachal Pradesh',
  'National Institute of Technology Calicut': 'Kerala',
  'National Institute of Technology Delhi': 'Delhi',
  'National Institute of Technology Durgapur': 'West Bengal',
  'National Institute of Technology Goa': 'Goa',
  'National Institute of Technology Hamirpur': 'Himachal Pradesh',
  'National Institute of Technology Karnataka, Surathkal': 'Karnataka',
  'National Institute of Technology Meghalaya': 'Meghalaya',
  'National Institute of Technology Nagaland': 'Nagaland',
  'National Institute of Technology Patna': 'Bihar',
  'National Institute of Technology Puducherry': 'Puducherry',
  'National Institute of Technology Raipur': 'Chhattisgarh',
  'National Institute of Technology Sikkim': 'Sikkim',
  'National Institute of Technology, Andhra Pradesh': 'Andhra Pradesh',
  'National Institute of Technology, Jamshedpur': 'Jharkhand',
  'National Institute of Technology, Kurukshetra': 'Haryana',
  'National Institute of Technology, Manipur': 'Manipur',
  'National Institute of Technology, Mizoram': 'Mizoram',
  'National Institute of Technology, Rourkela': 'Odisha',
  'National Institute of Technology, Silchar': 'Assam',
  'National Institute of Technology, Srinagar': 'Jammu & Kashmir',
  'National Institute of Technology, Tiruchirappalli': 'Tamil Nadu',
  'National Institute of Technology, Uttarakhand': 'Uttarakhand',
  'National Institute of Technology, Warangal': 'Telangana',
  'North Eastern Regional Institute of Science and Technology, Nirjuli-791109 (Itanagar),Arunachal Pradesh': 'Arunachal Pradesh',
  'North-Eastern Hill University, Shillong': 'Meghalaya',
  'Pondicherry Engineering College, Puducherry': 'Puducherry',
  'Pt. Dwarka Prasad Mishra Indian Institute of Information Technology, Design & Manufacture Jabalpur': 'Madhya Pradesh',
  'Puducherry Technological University, Puducherry': 'Puducherry',
  'Punjab Engineering College, Chandigarh': 'Chandigarh',
  'Rajiv Gandhi National Aviation University, Fursatganj, Amethi (UP)': 'Uttar Pradesh',
  'Sant Longowal Institute of Engineering and Technology': 'Punjab',
  'Sardar Vallabhbhai National Institute of Technology, Surat': 'Gujarat',
  'School of Engineering, Tezpur University, Napaam, Tezpur': 'Assam',
  'School of Planning & Architecture, Bhopal': 'Madhya Pradesh',
  'School of Planning & Architecture, New Delhi': 'Delhi',
  'School of Planning & Architecture: Vijayawada': 'Andhra Pradesh',
  'School of Studies of Engineering and Technology, Guru Ghasidas Vishwavidyalaya, Bilaspur': 'Chhattisgarh',
  'Shri G. S. Institute of Technology and Science Indore': 'Madhya Pradesh',
  'Shri Mata Vaishno Devi University, Katra, Jammu & Kashmir': 'Jammu & Kashmir',
  'University of Hyderabad': 'Telangana',
  'Visvesvaraya National Institute of Technology, Nagpur': 'Maharashtra',
  'lndian Institute of Food Processing Technology, Thanjavur, Tamil Naidu.': 'Tamil Nadu',
}

/**
 * Derives the institute type from its name. All JoSAA institutes are government
 * run, so the vocabulary mirrors the badges already used by the results table.
 *
 * Order matters: "Institute of Information Technology" is checked before
 * "Indian Institute of Technology" so IIITs are not misfiled as IITs.
 */
export function getCollegeType(institute: string): CollegeType {
  if (institute.includes('Institute of Information Technology')) return 'Govt-IIIT'
  if (institute.includes('Indian Institute of Technology')) return 'Govt-IIT'
  if (institute.includes('National Institute of Technology')) return 'Govt-NIT'
  if (institute.includes('School of Planning')) return 'Govt-SPA'
  if (institute.includes('Indian Institute of Science')) return 'Govt-Central'
  return 'Govt-GFTI'
}

export function getState(institute: string): string {
  return INSTITUTE_STATE[institute] ?? ''
}

/**
 * Degree a programme belongs to. Used to drive the B.Tech / B.Arch / B.Planning
 * tabs on the predictor form.
 *
 * Programmes that are neither (integrated M.Sc, dual degrees, B.Sc, B.Pharm …)
 * are grouped under "Other": they are all counselling programmes that do not sit
 * on the B.Arch or B.Planning papers.
 */
export type Degree = 'B.Tech' | 'B.Arch' | 'B.Planning' | 'Other'

export function getDegree(program: string): Degree {
  if (program.includes('Bachelor of Technology')) return 'B.Tech'
  if (program.includes('Bachelor of Architecture')) return 'B.Arch'
  if (program.includes('Bachelor of Planning')) return 'B.Planning'
  return 'Other'
}

/**
 * The predictor tabs are the three JEE papers, so "B.Tech (Paper 1)" also carries
 * the remaining Paper-1 programmes (integrated degrees, dual degrees, B.Sc …).
 */
export function degreesForTab(tab: 'main' | 'arch' | 'plan'): Degree[] {
  if (tab === 'arch') return ['B.Arch']
  if (tab === 'plan') return ['B.Planning']
  return ['B.Tech', 'Other']
}

/** Returns institutes present in `names` that have no state mapping. */
export function findUnmappedInstitutes(names: string[]): string[] {
  return names.filter((n) => !INSTITUTE_STATE[n])
}
