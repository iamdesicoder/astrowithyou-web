export const APP_CONFIG = {
  appName: 'Astro With You',
  version: 'v13.0.0 (1:1 Web Parity)',
  tagline: 'Unlock Your Destiny Through the Stars',
  subTagline: 'Live Vedic Astrology Consultations, 14-Tab Pro Kundli, 36-Guna Milan, Live Darbar & AstroMall — 100% synced across Web & Android.',
  websiteUrl: 'https://www.astrowithyou.com',
  supportPhone: '+91 70115 09225',
  supportEmail: 'pramod101083@gmail.com',
  locationLabel: 'India — Online Consultations Worldwide',
  copyrightText: '© 2026 Astro With You. All rights reserved.',

  demoMode: (import.meta.env.VITE_DEMO_MODE ?? 'true') !== 'false',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  backendUrl: (import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000').replace(/\/$/, ''),
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID || '',

  demoAdminEmails: ['pramod101083@gmail.com', 'admin@astrowithyou.com'],
  demoAdminPassword: 'admin123',
  freeTrialSeconds: 180,
  loyalThresholdSeconds: 900, // 15 mins cumulative
};

export const ASSISTANT_CHAT_CONFIG = {
  freeSessionUnlocksThread: false,
  userMessagesPerPaidSession: 5,
  threadOpenDays: 7,
  astrologerFollowUpsPerWindow: 1,
  astrologerFollowUpWindowDays: 7,
  replyDeadlineHours: 48,
  replyContinuationMinutes: 60,
  followUpReopenHours: 48,
  helplines: [
    {
      name: 'Tele-MANAS (Govt. of India 24×7)',
      phone: '14416',
      alternatePhone: '1800-891-4416',
      availability: '24×7 Free & Confidential',
    },
    {
      name: 'KIRAN National Mental Health Helpline',
      phone: '1800-599-0019',
      alternatePhone: '',
      availability: '24×7 Toll-Free (13 Languages)',
    },
    {
      name: 'National Emergency Response',
      phone: '112',
      alternatePhone: '',
      availability: '24×7 Emergency Services',
    },
  ],
};

export const INDIAN_STATES = [
  'Delhi', 'Maharashtra', 'Karnataka', 'Uttar Pradesh', 'Gujarat',
  'Tamil Nadu', 'West Bengal', 'Rajasthan', 'Telangana', 'Haryana',
  'Punjab', 'Kerala', 'Madhya Pradesh', 'Bihar', 'Odisha',
];

export const ZODIAC_AVATARS = [
  '♈ Aries', '♉ Taurus', '♊ Gemini', '♋ Cancer',
  '♌ Leo', '♍ Virgo', '♎ Libra', '♏ Scorpio',
  '♐ Sagittarius', '♑ Capricorn', '♒ Aquarius', '♓ Pisces',
];
