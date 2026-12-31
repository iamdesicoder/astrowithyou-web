const PREFIXES = ['Acharya', 'Guru', 'Jyotish', 'Sage', 'Mystic', 'Pandit', 'Vedic'];
const NAMES = [
  'Vedansh', 'Aarav', 'Tara', 'Rudra', 'Kavya', 'Aditya', 'Nitya', 'Pranav',
  'Devika', 'Vihaan', 'Ishaan', 'Anvi', 'Reyansh', 'Surya', 'Chandra', 'Meera',
  'Raghav', 'Shreya', 'Keshav', 'Aadhya', 'Omkar', 'Aradhya', 'Shaurya', 'Saanvi',
];

export function generateUniquePseudonym(existingNames = []) {
  const taken = new Set(existingNames.map((n) => String(n || '').trim().toLowerCase()));
  for (let i = 0; i < 80; i++) {
    const candidate = `${PREFIXES[Math.floor(Math.random() * PREFIXES.length)]} ${NAMES[Math.floor(Math.random() * NAMES.length)]}`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
  return `${PREFIXES[0]} ${NAMES[Math.floor(Math.random() * NAMES.length)]} ${Math.floor(100 + Math.random() * 899)}`;
}
