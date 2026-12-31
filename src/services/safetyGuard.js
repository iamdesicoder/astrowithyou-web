const CONTACT_PATTERNS = [
  { regex: /(?:\+?91[\s.-]?)?[6-9]\d{9}\b/, reason: 'Phone numbers cannot be shared in chat (Anti-Bypass Guard).' },
  { regex: /\b\d[\s.\-_]{0,2}\d[\s.\-_]{0,2}\d[\s.\-_]{0,2}\d[\s.\-_]{0,2}\d[\s.\-_]{0,2}\d[\s.\-_]{0,2}\d[\s.\-_]{0,2}\d/, reason: 'Spaced or obfuscated phone digits are blocked by Anti-Bypass Guard.' },
  { regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/, reason: 'Email addresses cannot be exchanged inside consultations.' },
  { regex: /\b[a-zA-Z0-9.\-_]{2,}@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi)\b/i, reason: 'Direct UPI IDs are blocked. All payments stay protected inside Astro With You Wallet.' },
  { regex: /(whatsapp|watsapp|wa\.me|telegram|t\.me|insta(?:gram)?|snapchat|dm\s+me|call\s+me\s+at|pay\s+directly|gpay|phonepe)/i, reason: 'Off-platform contact & direct payment solicitation is blocked.' },
  { regex: /(https?:\/\/|www\.)\S+/i, reason: 'External links are blocked inside consultation chats.' },
];

const CRISIS_PATTERNS = [
  /\b(suicide|kill myself|end my life|self[- ]?harm|want to die|no reason to live|marna chahta|khudkhushi|zindagi khatam)\b/i,
];

const FEAR_SELLING_PATTERNS = [
  /\b(kala jadu|black magic|death threat|certain death|cursed family|guaranteed doom|ruined forever|pay immediately or die)\b/i,
];

export function inspectMessageSafety(text, recentHistoryText = '') {
  const clean = String(text || '').trim();
  if (!clean) return { allowed: false, type: 'empty', reason: 'Message cannot be empty.', fearFlag: false };

  // 1. Crisis check ALWAYS runs first (before quota or contact checks)
  for (const rx of CRISIS_PATTERNS) {
    if (rx.test(clean)) {
      return {
        allowed: false,
        type: 'crisis',
        reason: 'We care deeply about your wellbeing. Please reach out immediately to a verified 24×7 helpline.',
        fearFlag: false,
      };
    }
  }

  // 2. Spoken digit check (English + Hindi)
  const spokenCount = (
    clean.toLowerCase().match(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ek|do|teen|char|paanch|chhe|saat|aath|nau|shunya)\b/g) || []
  ).length;
  if (spokenCount >= 6) {
    return {
      allowed: false,
      type: 'contact_bypass',
      reason: 'Spoken phone numbers are blocked by Anti-Bypass Contact Guard.',
      masked: '[BLOCKED: Contact info hidden by Anti-Bypass Guard]',
      fearFlag: false,
    };
  }

  // 3. Cross-message split digit check
  const combinedDigits = `${recentHistoryText} ${clean}`.replace(/[^0-9]/g, '');
  if (clean.replace(/[^0-9]/g, '').length >= 3 && combinedDigits.length >= 10 && /[6-9]\d{9}/.test(combinedDigits)) {
    return {
      allowed: false,
      type: 'contact_bypass',
      reason: 'Cross-message split phone number detected and blocked by Anti-Bypass Guard.',
      masked: '[BLOCKED: Split phone digits intercepted]',
      fearFlag: false,
    };
  }

  // 4. Direct patterns
  for (const rule of CONTACT_PATTERNS) {
    if (rule.regex.test(clean)) {
      return {
        allowed: false,
        type: 'contact_bypass',
        reason: rule.reason,
        masked: '[BLOCKED: Contact/Payment info masked]',
        fearFlag: false,
      };
    }
  }

  // 5. Fear-selling monitor (allows delivery but flags for Admin Transparency Hub)
  const fearFlag = FEAR_SELLING_PATTERNS.some((rx) => rx.test(clean));

  return { allowed: true, type: 'ok', reason: '', fearFlag };
}
