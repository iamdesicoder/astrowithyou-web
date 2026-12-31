export const ZODIAC_SIGNS = [
  'Aries (Mesha)', 'Taurus (Vrishabha)', 'Gemini (Mithuna)', 'Cancer (Karka)',
  'Leo (Simha)', 'Virgo (Kanya)', 'Libra (Tula)', 'Scorpio (Vrishchika)',
  'Sagittarius (Dhanu)', 'Capricorn (Makara)', 'Aquarius (Kumbha)', 'Pisces (Meena)',
];

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
  'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

export const DIVISIONAL_CHARTS = [
  'D1 Lagna', 'D2 Hora', 'D3 Drekkana', 'D4 Chaturthamsha', 'D7 Saptamsha',
  'D9 Navamsa', 'D10 Dashamsha', 'D12 Dwadashamsha', 'D16 Shodashamsha',
  'D20 Vimshamsha', 'D24 Chaturvimshamsha', 'D27 Saptavimshamsha', 'D30 Trimshamsha',
  'D40 Khavedamsha', 'D45 Akshavedamsha', 'D60 Shashtiamsha', 'Chalit Bhav',
];

export function computeKundliReport(profile) {
  const dob = profile?.dob || '1999-09-07';
  const tob = profile?.tob || '14:45';
  const [yStr, mStr, dStr] = dob.split('-');
  const year = parseInt(yStr, 10) || 1999;
  const month = parseInt(mStr, 10) || 9;
  const day = parseInt(dStr, 10) || 7;
  const hour = parseInt(tob.split(':')[0], 10) || 12;
  const seed = year + month * 31 + day + hour * 7;

  const ascSignNumber = (seed % 12) + 1;
  const moonIdx = (seed + 3) % 12;
  const sunIdx = (month + 8) % 12;
  const nakIdx = (seed * 3) % NAKSHATRAS.length;

  const defs = [
    ['Su', 'Sun', ((sunIdx - (ascSignNumber - 1) + 12) % 12) + 1],
    ['Mo', 'Moon', ((moonIdx - (ascSignNumber - 1) + 12) % 12) + 1],
    ['Ma', 'Mars', ((seed + 1) % 12) + 1],
    ['Me', 'Mercury', ((sunIdx + 1 - (ascSignNumber - 1) + 12) % 12) + 1],
    ['Ju', 'Jupiter', ((seed + 4) % 12) + 1],
    ['Ve', 'Venus', ((seed + 7) % 12) + 1],
    ['Sa', 'Saturn', ((seed + 9) % 12) + 1],
    ['Ra', 'Rahu', ((seed + 2) % 12) + 1],
    ['Ke', 'Ketu', (((seed + 2) + 6) % 12) + 1],
  ];

  const housePlanets = {};
  for (let h = 1; h <= 12; h++) housePlanets[h] = [];

  const planets = defs.map(([abbr, name, house], i) => {
    housePlanets[house].push(abbr);
    const signIdx = (ascSignNumber - 1 + house - 1) % 12;
    const deg = ((seed + i * 11) % 29) + 1;
    const min = (seed * (i + 2)) % 59;
    const retro = (name === 'Saturn' || name === 'Rahu' || name === 'Ketu') || (seed + i) % 5 === 0;
    return {
      abbr,
      planet: name,
      sign: ZODIAC_SIGNS[signIdx].split(' ')[0],
      signFull: ZODIAC_SIGNS[signIdx],
      house,
      degree: `${deg}° ${String(min).padStart(2, '0')}'`,
      nakshatra: NAKSHATRAS[(nakIdx + i * 3) % NAKSHATRAS.length],
      pada: ((seed + i) % 4) + 1,
      retrograde: retro,
      starLord: defs[(i + 2) % defs.length][1],
      subLord: defs[(i + 5) % defs.length][1],
      shadBala: 320 + ((seed * (i + 3)) % 240),
    };
  });

  // Navamsa (D9) shifted house map
  const d9HousePlanets = {};
  for (let h = 1; h <= 12; h++) d9HousePlanets[h] = [];
  planets.forEach((pl, i) => {
    const h9 = ((pl.house + i * 2 + (seed % 5)) % 12) + 1;
    d9HousePlanets[h9].push(pl.abbr);
  });

  // Transit (Gochar) map
  const transitHousePlanets = {};
  for (let h = 1; h <= 12; h++) transitHousePlanets[h] = [];
  planets.forEach((pl, i) => {
    const ht = ((pl.house + 3 + i) % 12) + 1;
    transitHousePlanets[ht].push(pl.abbr);
  });

  const marsHouse = defs[2][2];
  const isManglik = [1, 4, 7, 8, 12].includes(marsHouse);
  const sadeSatiPhases = ['Not Active (Favorable Transit)', 'Rising Phase (1st Dhaiya)', 'Peak Phase (2nd Dhaiya)', 'Setting Phase (3rd Dhaiya)'];
  const dashaLords = ['Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu'];
  const curLordIdx = seed % dashaLords.length;

  const mahadashas = dashaLords.map((lord, idx) => ({
    lord,
    startYear: year + idx * 7,
    endYear: year + (idx + 1) * 7,
    active: idx === curLordIdx,
    antardashas: [
      `${lord} - ${dashaLords[(idx + 1) % 9]}`,
      `${lord} - ${dashaLords[(idx + 2) % 9]}`,
      `${lord} - ${dashaLords[(idx + 3) % 9]}`,
    ],
  }));

  const yoginiNames = ['Mangala (1y)', 'Pingala (2y)', 'Dhanya (3y)', 'Bhramari (4y)', 'Bhadrika (5y)', 'Ulka (6y)', 'Siddha (7y)', 'Sankata (8y)'];
  const yoginiDashas = yoginiNames.map((name, i) => ({
    name,
    planet: dashaLords[i % dashaLords.length],
    period: `${2024 + i} – ${2025 + i}`,
    active: i === 2,
  }));

  const ashtakvarga = Array.from({ length: 12 }, (_, idx) => ({
    sign: ZODIAC_SIGNS[idx].split(' ')[0],
    sav: 22 + ((seed + idx * 7) % 15),
    sun: 2 + ((seed + idx) % 6),
    moon: 3 + ((seed + idx * 2) % 5),
    jupiter: 3 + ((seed + idx * 3) % 5),
    saturn: 2 + ((seed + idx * 4) % 5),
  }));

  const bhavBala = Array.from({ length: 12 }, (_, idx) => ({
    house: idx + 1,
    strength: 380 + ((seed * (idx + 2)) % 220),
    rank: ((idx + seed) % 12) + 1,
  }));

  const kpCusps = Array.from({ length: 12 }, (_, idx) => ({
    cusp: idx + 1,
    sign: ZODIAC_SIGNS[(ascSignNumber - 1 + idx) % 12].split(' ')[0],
    degree: `${((seed + idx * 5) % 29) + 1}° ${String((idx * 13) % 59).padStart(2, '0')}'`,
    starLord: dashaLords[(seed + idx) % 9],
    subLord: dashaLords[(seed + idx + 3) % 9],
  }));

  return {
    profile,
    seed,
    ascendant: ZODIAC_SIGNS[ascSignNumber - 1],
    ascendantSignNumber,
    moonSign: ZODIAC_SIGNS[moonIdx],
    sunSign: ZODIAC_SIGNS[sunIdx],
    nakshatra: NAKSHATRAS[nakIdx],
    mangalDosha: isManglik ? `Present (Mars in House ${marsHouse} — Cancelled in D9)` : 'Non-Manglik (Balanced Mars)',
    isManglik,
    sadeSatiStatus: sadeSatiPhases[seed % sadeSatiPhases.length],
    currentDasha: `${dashaLords[curLordIdx]} Mahadasha • ${dashaLords[(curLordIdx + 1) % 9]} Antardasha`,
    housePlanets,
    d9HousePlanets,
    transitHousePlanets,
    planets,
    mahadashas,
    yoginiDashas,
    ashtakvarga,
    bhavBala,
    kpCusps,
  };
}

export function computeDivisionalHouseMap(report, divIndex) {
  const map = {};
  for (let h = 1; h <= 12; h++) map[h] = [];
  (report?.planets || []).forEach((pl, i) => {
    const h = ((pl.house + divIndex * (i + 1) + (report.seed % 7)) % 12) + 1;
    map[h].push(pl.abbr);
  });
  return map;
}

export function computeAshtakootaMatch(p1, p2) {
  const r1 = computeKundliReport(p1);
  const r2 = computeKundliReport(p2);
  const s = (r1.seed + r2.seed) % 100;

  const kootas = [
    { name: 'Varna', max: 1, obtained: s % 2 === 0 ? 1 : 0.5, area: 'Spiritual & Ego Harmony' },
    { name: 'Vashya', max: 2, obtained: 1 + (s % 2), area: 'Mutual Attraction & Control' },
    { name: 'Tara', max: 3, obtained: 1.5 + ((s % 4) * 0.5), area: 'Destiny & Longevity' },
    { name: 'Yoni', max: 4, obtained: 2 + (s % 3), area: 'Physical & Emotional Compatibility' },
    { name: 'Graha Maitri', max: 5, obtained: 3 + (s % 3), area: 'Mental Friendship' },
    { name: 'Gana', max: 6, obtained: 4 + (s % 3), area: 'Temperament & Lifestyle' },
    { name: 'Bhakoot', max: 7, obtained: s % 5 === 0 ? 0 : 7, area: 'Family Prosperity & Love' },
    { name: 'Nadi', max: 8, obtained: s % 7 === 0 ? 0 : 8, area: 'Health & Progeny' },
  ];

  const total = Number(kootas.reduce((acc, k) => acc + k.obtained, 0).toFixed(1));
  const verdict =
    total >= 28
      ? 'Excellent Auspicious Match (Uttam Milan)'
      : total >= 21
        ? 'Good Compatible Match (Madhyam-Uttam Milan)'
        : total >= 18
          ? 'Acceptable Match — Consult Astrologer for Remedies'
          : 'Low Guna Score — Detailed Kundli Analysis Recommended';

  return { kootas, total, verdict, report1: r1, report2: r2 };
}

export function getTodaysPanchang() {
  const now = new Date();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const tithis = ['Shukla Paksha Dwitiya', 'Shukla Paksha Tritiya', 'Shukla Paksha Chaturthi', 'Shukla Paksha Panchami', 'Shukla Paksha Ekadashi', 'Krishna Paksha Ashtami'];
  const idx = now.getDate() % tithis.length;
  return {
    dateLabel: now.toDateString(),
    vara: days[now.getDay()],
    tithi: tithis[idx],
    nakshatra: NAKSHATRAS[(now.getDate() + 4) % NAKSHATRAS.length],
    yoga: 'Siddha Yoga (Auspicious)',
    karana: 'Bava Karana',
    sunrise: '07:13 AM IST',
    sunset: '05:35 PM IST',
    rahuKaal: '01:30 PM – 03:00 PM',
    abhijitMuhurat: '12:03 PM – 12:45 PM',
  };
}
