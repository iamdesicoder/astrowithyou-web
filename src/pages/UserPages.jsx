import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Star,
  MessageCircle,
  Phone,
  Video,
  Search,
  Radio,
  Gift,
  Send,
  Wallet,
  ShoppingBag,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Smartphone,
  ShieldAlert,
  History,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG, ASSISTANT_CHAT_CONFIG } from '../config/appConfig';
import {
  OFFICIAL_SERVICES,
  DAILY_HOROSCOPES,
  ASTROMALL_PRODUCTS,
  VIRTUAL_GIFTS,
  INDIAN_CITIES,
} from '../data/mockData';
import KundliChartSvg from '../components/KundliChartSvg';

export function HomePage({ onSelectSpecialty }) {
  const { user, astrologers, outboundInvites, setActiveTab, startConsultation, walletBalance } = useAppState();
  const [selectedSign, setSelectedSign] = useState('Aries');
  const pendingInvites = outboundInvites.filter((i) => i.status === 'pending');
  const onlineAstros = astrologers.filter((a) => a.status === 'online');

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl glass-card p-6 sm:p-8 border border-[#E5B23E]/30 relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5B23E]/15 border border-[#E5B23E]/35 text-[11px] font-semibold text-[#FAD97E]">
              <Sparkles className="w-3.5 h-3.5" />
              {user.freeTrialUsed ? 'Unified Web + Android Sync Active' : '1-Time FREE 3-Min First Chat Available'}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              {APP_CONFIG.tagline}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">{APP_CONFIG.subTagline}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  const first = onlineAstros[0] || astrologers[0];
                  if (first) startConsultation(first, 'chat');
                }}
                className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-[#E5B23E]/20 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                {user.freeTrialUsed ? 'Start Live Chat' : 'Claim Free 3-Min Chat'}
              </button>
              <button
                onClick={() => setActiveTab('kundli')}
                className="px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-slate-100 flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#F4C44E]" /> Free Vedic Kundli
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="p-4 rounded-2xl bg-[#090F1E]/90 border border-slate-800">
              <div className="text-xs text-slate-400">Unified Wallet</div>
              <div className="text-2xl font-bold text-[#F4C44E] mt-1">₹{walletBalance}</div>
              <button onClick={() => setActiveTab('wallet')} className="text-[11px] text-emerald-400 mt-1 hover:underline cursor-pointer">
                + Instant Recharge
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#090F1E]/90 border border-slate-800">
              <div className="text-xs text-slate-400">Online Experts</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{onlineAstros.length} Live</div>
              <button onClick={() => setActiveTab('astrologers')} className="text-[11px] text-slate-300 mt-1 hover:underline cursor-pointer">
                Browse Directory
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Pending Astrologer Paid Invite Banner */}
      {pendingInvites.length > 0 && (
        <section className="rounded-2xl bg-indigo-500/10 border border-indigo-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                {pendingInvites.length} Astrologer Session Invite{pendingInvites.length > 1 ? 's' : ''} Waiting
              </div>
              <div className="text-xs text-slate-300">
                {pendingInvites[0].astrologerName} invited you for a paid {pendingInvites[0].mode} (₹{pendingInvites[0].ratePerMin}/min). Zero silent billing — review & consent first.
              </div>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('invites')}
            className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
          >
            Review Invite
          </button>
        </section>
      )}

      {/* Official Services */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Sacred Services</h2>
          <button onClick={() => setActiveTab('astrologers')} className="text-xs text-slate-400 hover:text-[#F4C44E] flex items-center gap-1 cursor-pointer">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {OFFICIAL_SERVICES.map((srv) => (
            <button
              key={srv.id}
              onClick={() => {
                onSelectSpecialty(srv.filter);
                setActiveTab('astrologers');
              }}
              className="text-left p-4 rounded-2xl glass-card glass-card-hover cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#E5B23E]/15 text-[#F4C44E] flex items-center justify-center text-lg font-bold mb-2.5">
                {srv.symbol}
              </div>
              <div className="font-semibold text-sm text-white">{srv.title}</div>
              <div className="text-xs text-slate-400 mt-1 line-clamp-2">{srv.subtitle}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Top Online Astrologers */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Verified Astrologers Online</h2>
          <button onClick={() => setActiveTab('astrologers')} className="text-xs text-slate-400 hover:text-[#F4C44E] cursor-pointer">
            All {astrologers.length} Astrologers
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {astrologers.slice(0, 4).map((astro) => (
            <AstrologerCard key={astro.id} astro={astro} onStart={startConsultation} />
          ))}
        </div>
      </section>

      {/* Daily Horoscope */}
      <section className="rounded-3xl glass-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Daily Rashifal & Horoscope</h2>
          <span className="text-xs text-slate-400">Updated Daily • Vedic Sidereal</span>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.keys(DAILY_HOROSCOPES).map((sign) => (
            <button
              key={sign}
              onClick={() => setSelectedSign(sign)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                selectedSign === sign
                  ? 'gold-gradient text-slate-950 border-transparent'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-[#E5B23E]/40'
              }`}
            >
              {sign}
            </button>
          ))}
        </div>
        <div className="p-4 rounded-2xl bg-[#090F1E] border border-[#E5B23E]/20">
          <div className="text-sm font-bold text-[#F4C44E] mb-1">{selectedSign} — Today's Guidance</div>
          <p className="text-sm text-slate-200 leading-relaxed">{DAILY_HOROSCOPES[selectedSign]}</p>
        </div>
      </section>
    </div>
  );
}

function AstrologerCard({ astro, onStart }) {
  return (
    <div className="rounded-2xl glass-card glass-card-hover p-4 flex flex-col justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="relative shrink-0">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg text-white shadow-lg"
            style={{ backgroundColor: astro.accent }}
          >
            {astro.avatarInitials}
          </div>
          <span
            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#0B1120] ${
              astro.status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-white truncate">{astro.name}</h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-xs font-bold shrink-0">
              <Star className="w-3 h-3 fill-[#F4C44E]" /> {astro.rating}
            </span>
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {astro.specialties.join(' • ')} | {astro.experienceYears} yrs • {astro.languages.join(', ')}
          </div>
          <p className="text-xs text-slate-300 mt-2 line-clamp-2">{astro.bio}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
        <div className="text-xs text-slate-300">
          <span className="font-bold text-[#F4C44E] text-sm">₹{astro.ratePerMin}</span>/min • {astro.totalOrders.toLocaleString()} orders
        </div>
        <div className="flex items-center gap-1.5">
          {astro.chatEnabled && (
            <button
              onClick={() => onStart(astro, 'chat')}
              className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Chat
            </button>
          )}
          {astro.callEnabled && (
            <button
              onClick={() => onStart(astro, 'call')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> Call
            </button>
          )}
          {astro.videoCallEnabled && (
            <button
              onClick={() => onStart(astro, 'video')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 text-indigo-400" /> Video
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AstrologersPage({ initialFilter = 'All', onClearFilter }) {
  const { astrologers, startConsultation } = useAppState();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(initialFilter || 'All');

  const categories = ['All', 'Vedic', 'Tarot', 'Love', 'Career', 'Kundli', 'Matching', 'Vastu', 'KP', 'Numerology'];

  const filtered = useMemo(() => {
    return astrologers.filter((a) => {
      const matchCat = filter === 'All' || a.specialties.includes(filter);
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.specialties.some((s) => s.toLowerCase().includes(q)) ||
        a.languages.some((l) => l.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [astrologers, filter, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Consult Verified Astrologers</h1>
          <p className="text-xs text-slate-400 mt-0.5">Live metered Chat, Audio & HD Video with Anti-Bypass Protection</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, Vedic, Tarot, Hindi..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 focus:border-[#E5B23E] text-sm outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setFilter(cat);
              if (cat === 'All') onClearFilter?.();
            }}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              filter === cat
                ? 'gold-gradient text-slate-950 border-transparent'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-[#E5B23E]/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((astro) => (
          <AstrologerCard key={astro.id} astro={astro} onStart={startConsultation} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full p-8 text-center rounded-2xl glass-card text-sm text-slate-400">
            No astrologers matched "{query}" in {filter}. Try resetting filters.
          </div>
        )}
      </div>
    </div>
  );
}

export function LiveDarbarPage() {
  const { liveRooms, astrologers, sendLiveGift, sendLiveComment, startConsultation } = useAppState();
  const [selectedRoomId, setSelectedRoomId] = useState(liveRooms[0]?.id || '');
  const [comment, setComment] = useState('');

  const activeRoom = liveRooms.find((r) => r.id === selectedRoomId) || liveRooms[0];
  const hostAstro = astrologers.find((a) => a.id === activeRoom?.astrologerId);

  const handleComment = (e) => {
    e.preventDefault();
    if (!activeRoom) return;
    if (sendLiveComment(activeRoom.id, comment)) {
      setComment('');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Live Darbar Sessions</h1>
        <p className="text-xs text-slate-400">Join interactive Vedic Q&A livestreams, send sacred virtual gifts & book private consultations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Room Selector */}
        <div className="space-y-3">
          {liveRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => setSelectedRoomId(room.id)}
              className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                activeRoom?.id === room.id
                  ? 'glass-card border-[#E5B23E]/60'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase">
                  <Radio className="w-3 h-3 animate-pulse" /> LIVE
                </span>
                <span className="text-xs text-slate-400">{room.viewers} watching</span>
              </div>
              <div className="font-bold text-sm text-white">{room.title}</div>
              <div className="text-xs text-[#F4C44E] mt-1">{room.astrologerName}</div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {room.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] text-slate-300">
                    {t}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>

        {/* Active Live Stage */}
        {activeRoom && (
          <div className="lg:col-span-2 rounded-3xl glass-card overflow-hidden flex flex-col border border-[#E5B23E]/25">
            <div className="p-5 bg-gradient-to-br from-[#121C36] to-[#080E1C] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-xs text-rose-400 font-bold mb-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  LIVE BROADCAST • {activeRoom.viewers} Viewers
                </div>
                <h2 className="font-display text-lg font-bold text-white">{activeRoom.title}</h2>
                <div className="text-xs text-slate-300 mt-0.5">Host: {activeRoom.astrologerName}</div>
              </div>
              {hostAstro && (
                <button
                  onClick={() => startConsultation(hostAstro, 'call')}
                  className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" /> Join 1-on-1 Call (₹{hostAstro.callRatePerMin}/m)
                </button>
              )}
            </div>

            {/* Comments */}
            <div className="p-4 h-64 overflow-y-auto space-y-2.5 bg-[#080D1B]/70">
              {activeRoom.comments.map((c) => (
                <div
                  key={c.id}
                  className={`px-3 py-2 rounded-xl text-xs ${
                    c.isGift
                      ? 'bg-[#E5B23E]/15 border border-[#E5B23E]/35 text-[#FAD97E] font-semibold'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                  }`}
                >
                  <span className="font-bold text-[#F4C44E] mr-1.5">{c.sender}:</span>
                  {c.text}
                </div>
              ))}
            </div>

            {/* Virtual Gifts */}
            <div className="p-3 bg-[#090F1E] border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0 mr-1">
                <Gift className="w-3.5 h-3.5 text-[#F4C44E]" /> Gifts:
              </span>
              {VIRTUAL_GIFTS.map((g) => (
                <button
                  key={g.id}
                  onClick={() => sendLiveGift(activeRoom.id, g)}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{g.emoji}</span>
                  <span>{g.name}</span>
                  <span className="text-[#F4C44E] font-bold">₹{g.priceInr}</span>
                </button>
              ))}
            </div>

            {/* Comment Composer */}
            <form onSubmit={handleComment} className="p-3 bg-[#070B16] border-t border-slate-800 flex gap-2">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ask a public question in Live Darbar..."
                className="flex-1 rounded-xl bg-slate-900 border border-slate-700 focus:border-[#E5B23E] px-3.5 py-2 text-sm outline-none"
              />
              <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export function KundliPage() {
  const { notify } = useAppState();
  const [subTab, setSubTab] = useState('janam');
  const [form, setForm] = useState({ name: 'Aarav Verma', dob: '1999-09-07', tob: '14:45', city: 'New Delhi' });
  const [partner, setPartner] = useState({ name: 'Ananya Sharma', dob: '2001-06-07', tob: '10:30', city: 'New Delhi' });
  const [chartMode, setChartMode] = useState('D1');

  const d9Houses = [
    { house: 1, sign: '5', planets: 'Asc • Ju', x: 160, y: 82 },
    { house: 2, sign: '6', planets: 'Mo', x: 86, y: 42 },
    { house: 3, sign: '7', planets: '', x: 42, y: 86 },
    { house: 4, sign: '8', planets: 'Sa', x: 82, y: 160 },
    { house: 5, sign: '9', planets: 'Ra', x: 42, y: 234 },
    { house: 6, sign: '10', planets: '', x: 86, y: 278 },
    { house: 7, sign: '11', planets: 'Ve • Su', x: 160, y: 238 },
    { house: 8, sign: '12', planets: '', x: 234, y: 278 },
    { house: 9, sign: '1', planets: 'Ma', x: 278, y: 234 },
    { house: 10, sign: '2', planets: 'Me', x: 238, y: 160 },
    { house: 11, sign: '3', planets: 'Ke', x: 278, y: 86 },
    { house: 12, sign: '4', planets: '', x: 234, y: 42 },
  ];

  const handleGenerate = (e) => {
    e.preventDefault();
    notify(`Vedic Lagna & Dasha chart updated for ${form.name} (${form.city})`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Free Vedic Kundli & Matching</h1>
          <p className="text-xs text-slate-400">Lahiri Ayanamsa • Lagna (D1), Navamsa (D9), Mahadasha & 36-Guna Milan</p>
        </div>
        <div className="flex gap-2">
          {[
            { id: 'janam', label: 'Janam Kundli' },
            { id: 'matching', label: 'Kundli Milan (36 Guna)' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                subTab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'janam' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleGenerate} className="lg:col-span-5 rounded-3xl glass-card p-5 space-y-3.5 h-fit">
            <h2 className="font-bold text-sm text-[#F4C44E]">Birth Details</h2>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Full Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-[#E5B23E]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Time of Birth</label>
                <input
                  type="time"
                  value={form.tob}
                  onChange={(e) => setForm({ ...form, tob: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Birth City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm cursor-pointer">
              Generate Vedic Chart
            </button>
          </form>

          <div className="lg:col-span-7 rounded-3xl glass-card p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-white">{form.name} • {form.city}</div>
              <div className="flex gap-1.5">
                {['D1', 'D9'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setChartMode(m)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      chartMode === m ? 'gold-gradient text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {m === 'D1' ? 'Lagna (D1)' : 'Navamsa (D9)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <KundliChartSvg
                title={chartMode === 'D1' ? 'North Indian Lagna (D1)' : 'Navamsa Chart (D9)'}
                houses={chartMode === 'D9' ? d9Houses : undefined}
              />
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800">
                  <div className="text-[#F4C44E] font-semibold">Ascendant & Rashi</div>
                  <div className="text-slate-200 mt-0.5">Mesha Lagna • Karka Rashi (Pushya Nakshatra)</div>
                </div>
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800">
                  <div className="text-[#F4C44E] font-semibold">Vimshottari Mahadasha</div>
                  <div className="text-slate-200 mt-0.5">Jupiter Mahadasha • Saturn Antardasha (Active till Nov 2027)</div>
                </div>
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800">
                  <div className="text-[#F4C44E] font-semibold">Dosha & Yoga Summary</div>
                  <div className="text-emerald-300 mt-0.5">Gajakesari Yoga Present • Mild Manglik (Cancelled in D9)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl glass-card p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2.5">
              <div className="text-xs font-bold uppercase text-[#F4C44E]">Person 1 Details</div>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
            <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2.5">
              <div className="text-xs font-bold uppercase text-[#F4C44E]">Person 2 Details</div>
              <input
                value={partner.name}
                onChange={(e) => setPartner({ ...partner, name: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={partner.dob}
                onChange={(e) => setPartner({ ...partner, dob: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-emerald-300 font-bold">Ashtakoota Milan Score</div>
              <div className="text-3xl font-display font-bold text-white mt-1">28.5 / 36 Gunas</div>
              <div className="text-xs text-slate-300 mt-1">Strong emotional harmony (Bhakoot 7/7, Nadi 8/8) — Auspicious Match</div>
            </div>
            <button
              onClick={() => notify('Full 36-Guna Ashtakoota report synced to your account!')}
              className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              Save Milan Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AstroMallPage() {
  const { placeAstromallOrder, astromallOrders } = useAppState();
  const [cat, setCat] = useState('All');
  const categories = ['All', 'Bracelets', 'E-Pooja', 'Rudraksha', 'Yantra'];

  const items = ASTROMALL_PRODUCTS.filter((p) => cat === 'All' || p.category === cat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">AstroMall & Energized Remedies</h1>
          <p className="text-xs text-slate-400">Lab-certified Rudraksha, Temple Siddhi Bracelets & Live Vedic E-Pooja</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                cat === c ? 'gold-gradient text-slate-950 border-transparent' : 'bg-slate-900 text-slate-300 border-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((p) => (
          <div key={p.id} className="rounded-2xl glass-card glass-card-hover p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold uppercase">
                  {p.badge}
                </span>
                <span className="text-xs text-slate-400">{p.category}</span>
              </div>
              <h3 className="font-bold text-base text-white">{p.name}</h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{p.benefit}</p>
              <div className="text-[11px] text-slate-500 mt-2">Listed by: {p.listedBy}</div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <div className="text-lg font-bold text-[#F4C44E]">₹{p.priceInr}</div>
              <button
                onClick={() => placeAstromallOrder(p)}
                className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Order via Wallet
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Tracking */}
      <section className="rounded-3xl glass-card p-5">
        <h2 className="font-display text-lg font-bold text-[#F4C44E] mb-3">My AstroMall Orders</h2>
        <div className="space-y-2.5">
          {astromallOrders.map((ord) => (
            <div key={ord.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-white">{ord.product}</div>
                <div className="text-xs text-slate-400">{ord.id} • {ord.date}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-[#F4C44E]">₹{ord.amount}</div>
                <div className="text-xs text-emerald-400">{ord.status}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AssistantChatPage({ role = 'user' }) {
  const { assistantThreads, sendAssistantReply, astrologers, startConsultation } = useAppState();
  const [selectedId, setSelectedId] = useState(assistantThreads[0]?.id || '');
  const [text, setText] = useState('');

  const activeThread = assistantThreads.find((t) => t.id === selectedId) || assistantThreads[0];

  const handleSend = (e) => {
    e.preventDefault();
    if (!activeThread) return;
    if (sendAssistantReply(activeThread.id, text, role)) {
      setText('');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">
          {role === 'astrologer' ? 'Partner Assistant Chat Inbox' : 'Free Assistant Follow-Up Chat'}
        </h1>
        <p className="text-xs text-slate-400">
          Complimentary post-paid follow-ups ({ASSISTANT_CHAT_CONFIG.userMessagesPerPaidSession} user messages / {ASSISTANT_CHAT_CONFIG.threadOpenDays}-day window) • Never billed • Protected by Anti-Bypass & 24×7 Crisis Guard
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2.5">
          {assistantThreads.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left p-4 rounded-2xl border cursor-pointer ${
                activeThread?.id === t.id ? 'glass-card border-[#E5B23E]/60' : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-bold text-white">
                <span>{role === 'astrologer' ? t.userName : t.astrologerName}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                  {t.userMessagesUsed}/{t.userMessagesCap} msgs
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <Clock className="w-3 h-3" /> {t.expiresInDays}d left • SLA {t.replyDeadlineHoursLeft}h
              </div>
            </button>
          ))}
        </div>

        {activeThread && (
          <div className="lg:col-span-2 rounded-3xl glass-card overflow-hidden flex flex-col border border-[#E5B23E]/25">
            <div className="p-4 bg-[#090F1E] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-white">
                  {role === 'astrologer' ? activeThread.userName : activeThread.astrologerName}
                </div>
                <div className="text-xs text-slate-400">
                  Quota: {activeThread.userMessagesUsed}/{activeThread.userMessagesCap} free messages used • Expires in {activeThread.expiresInDays} days
                </div>
              </div>
              {role === 'user' && (
                <button
                  onClick={() => {
                    const astro = astrologers.find((a) => a.id === activeThread.astrologerId) || astrologers[0];
                    if (astro) startConsultation(astro, 'chat');
                  }}
                  className="px-3.5 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Book Paid Session
                </button>
              )}
            </div>

            <div className="p-4 h-72 overflow-y-auto space-y-3 bg-[#070B16]/70">
              {activeThread.messages.map((m) => {
                const isMine = m.senderRole === role;
                return (
                  <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm ${
                        isMine
                          ? 'gold-gradient text-slate-950 font-medium'
                          : 'bg-slate-800 text-slate-100 border border-slate-700'
                      }`}
                    >
                      <div>{m.text}</div>
                      <div className={`text-[10px] mt-1 ${isMine ? 'text-slate-800' : 'text-slate-400'}`}>{m.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} className="p-3 bg-[#090F1E] border-t border-slate-800 flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a free follow-up message..."
                className="flex-1 rounded-xl bg-slate-900 border border-slate-700 focus:border-[#E5B23E] px-3.5 py-2 text-sm outline-none"
              />
              <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export function OutboundInvitesPage() {
  const { outboundInvites, respondOutboundInvite, walletBalance } = useAppState();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Astrologer Session Invites</h1>
        <p className="text-xs text-slate-400">
          Explicit consent required before any paid session starts — zero silent billing, wallet balance verified upfront.
        </p>
      </div>

      <div className="space-y-3">
        {outboundInvites.map((inv) => (
          <div key={inv.id} className="rounded-2xl glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-white">{inv.astrologerName}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#E5B23E]/15 text-[#F4C44E]">
                  {inv.mode} • ₹{inv.ratePerMin}/min
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    inv.status === 'pending'
                      ? 'bg-amber-500/20 text-amber-300'
                      : inv.status === 'accepted'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {inv.status}
                </span>
              </div>
              <p className="text-sm text-slate-300">{inv.note}</p>
              <div className="text-xs text-slate-500">
                Sent {inv.createdAt} • Expires in {inv.expiresInMins} mins • Your Wallet: ₹{walletBalance}
              </div>
            </div>

            {inv.status === 'pending' && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => respondOutboundInvite(inv.id, 'declined')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4 text-rose-400" /> Decline
                </button>
                <button
                  onClick={() => respondOutboundInvite(inv.id, 'accepted')}
                  className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Accept & Start (₹{inv.ratePerMin}/m)
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function WalletPage() {
  const { walletBalance, transactions, rechargeWallet } = useAppState();
  const packs = [
    { amount: 100, bonus: 0, tag: 'Starter' },
    { amount: 200, bonus: 20, tag: '+10% Bonus' },
    { amount: 500, bonus: 75, tag: 'Most Popular' },
    { amount: 1000, bonus: 200, tag: '+20% Bonus' },
    { amount: 2000, bonus: 500, tag: 'Best Value' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl glass-card p-6 border border-[#E5B23E]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Unified Prepaid Balance</div>
          <div className="text-4xl font-display font-bold text-[#F4C44E] mt-1">₹{walletBalance}</div>
          <div className="text-xs text-emerald-400 mt-1 flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5" /> Synced instantly across Web & Android App via Atomic Ledger
          </div>
        </div>
        <div className="text-xs text-slate-400 bg-[#090F1E] p-3.5 rounded-2xl border border-slate-800 max-w-xs">
          <div className="font-semibold text-slate-200 mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#F4C44E]" /> Razorpay HMAC Verified
          </div>
          Zero-loophole idempotent credits. Unused balance never expires.
        </div>
      </div>

      <section>
        <h2 className="font-display text-lg font-bold text-[#F4C44E] mb-3">Instant Recharge Packs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {packs.map((p) => (
            <button
              key={p.amount}
              onClick={() => rechargeWallet(p.amount, p.bonus)}
              className="p-4 rounded-2xl glass-card glass-card-hover text-left cursor-pointer"
            >
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold mb-2">
                {p.tag}
              </span>
              <div className="text-2xl font-bold text-white">₹{p.amount}</div>
              <div className="text-xs text-emerald-400 mt-1">
                {p.bonus > 0 ? `+ ₹${p.bonus} Promo Bonus` : 'Standard Pack'}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-3xl glass-card p-5">
        <h2 className="font-display text-lg font-bold text-[#F4C44E] mb-3">Unified Transaction Ledger</h2>
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div key={tx.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">{tx.title}</div>
                <div className="text-xs text-slate-400">{tx.date} • {tx.channel}</div>
              </div>
              <div className={`text-sm font-bold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {tx.type === 'credit' ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function HistoryPage() {
  const { chatHistory } = useAppState();
  const [openId, setOpenId] = useState(chatHistory[0]?.id || '');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Consultation History & Transcripts</h1>
        <p className="text-xs text-slate-400">Every Chat, Call & Video consultation synced automatically between Android & Web</p>
      </div>
      <div className="space-y-3">
        {chatHistory.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="rounded-2xl glass-card overflow-hidden">
              <button
                onClick={() => setOpenId(isOpen ? '' : item.id)}
                className="w-full p-4 flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E5B23E]/15 text-[#F4C44E] flex items-center justify-center">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{item.astrologerName}</div>
                    <div className="text-xs text-slate-400">
                      {item.mode.toUpperCase()} • {Math.max(1, Math.ceil(item.durationSec / 60))} min • {item.date} • {item.platform}
                    </div>
                  </div>
                </div>
                <div className="text-sm font-bold text-[#F4C44E]">₹{item.costInr}</div>
              </button>
              {isOpen && item.messages?.length > 0 && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-800 space-y-2 bg-[#080D1B]">
                  {item.messages.map((m) => (
                    <div key={m.id} className="text-xs text-slate-300">
                      <span className="font-bold text-[#F4C44E] capitalize">{m.sender}: </span>
                      {m.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, setAuthModalOpen, notify } = useAppState();
  const [reportText, setReportText] = useState('');

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Account, Sync & DPDP Privacy</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-3xl glass-card p-5 space-y-3">
          <div className="text-sm font-bold text-white">{user.name}</div>
          <div className="text-xs text-slate-400">{user.email} • {user.phone}</div>
          <div className="pt-2 space-y-2">
            <div className="text-xs uppercase tracking-wider text-[#F4C44E] font-semibold">Synced Devices</div>
            {(user.syncedDevices || ['Web Browser']).map((d) => (
              <div key={d} className="px-3 py-2 rounded-xl bg-[#090F1E] border border-slate-800 text-xs flex items-center gap-2 text-emerald-300">
                <Smartphone className="w-3.5 h-3.5" /> {d}
              </div>
            ))}
          </div>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="w-full mt-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#F4C44E]" /> Switch Account / Portal (User • Partner • Admin)
          </button>
        </div>

        <div className="rounded-3xl glass-card p-5 space-y-3">
          <div className="text-sm font-bold text-[#F4C44E] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Trust, Safety & India DPDP Controls
          </div>
          <p className="text-xs text-slate-400">
            18+ Digital Personal Data Protection consent verified. Report misconduct or request full account deletion anytime.
          </p>
          <textarea
            rows={3}
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Describe any safety concern or feedback for Trust & Safety..."
            className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs outline-none focus:border-[#E5B23E]"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (!reportText.trim()) return notify('Please enter details before submitting.', 'danger');
                setReportText('');
                notify('Safety report logged with Admin Trust & Safety team.');
              }}
              className="flex-1 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
            >
              Submit Safety Report
            </button>
            <button
              onClick={() => notify('DPDP Account & Data Deletion request queued (processed within 72h).')}
              className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 font-semibold text-xs cursor-pointer"
            >
              Request Deletion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
