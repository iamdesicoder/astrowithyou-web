import React, { useMemo, useState } from 'react';
import {
  Sparkles, Star, MessageCircle, Phone, Video, Search, Radio, Gift, Send,
  ShoppingBag, Clock, CheckCircle2, XCircle, ArrowRight, Zap, VolumeX, Ban,
  Heart, AlertTriangle, Calendar, LifeBuoy,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG, ASSISTANT_CHAT_CONFIG } from '../config/appConfig';
import { OFFICIAL_SERVICES, DAILY_HOROSCOPES, VIRTUAL_GIFTS, INDIAN_CITIES } from '../data/mockData';
import { computeKundliReport, computeAshtakootaMatch, getTodaysPanchang } from '../services/astrologyEngine';
import KundliChartSvg from '../components/KundliChartSvg';
import { tr } from '../i18n/translations';

export function AstrologerDirectoryCard({ astro }) {
  const {
    startConsultation, setProfileAstroId, getEffectiveChannelRate,
    getEffectiveAstrologerStatus, resolveRealAstrologer, favoriteAstroIds,
  } = useAppState();

  const real = resolveRealAstrologer(astro);
  const status = getEffectiveAstrologerStatus(astro);
  const chatRate = getEffectiveChannelRate(astro, 'chat');
  const callRate = getEffectiveChannelRate(astro, 'call');
  const isFav = favoriteAstroIds.includes(astro.id);

  const statusBadge =
    status === 'online'
      ? { label: 'Available', cls: 'bg-emerald-500/20 text-emerald-300' }
      : status === 'busy_invite'
        ? { label: 'Busy (Invite)', cls: 'bg-indigo-500/20 text-indigo-300' }
        : status === 'dnd'
          ? { label: 'DND', cls: 'bg-slate-700 text-slate-300' }
          : { label: 'Busy', cls: 'bg-amber-500/20 text-amber-300' };

  return (
    <div className="rounded-2xl glass-card glass-card-hover p-4 flex flex-col justify-between gap-3.5">
      <div className="flex items-start gap-3.5">
        <button
          onClick={() => setProfileAstroId(astro.id)}
          className="relative shrink-0 cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg text-white shadow-lg" style={{ backgroundColor: astro.accent }}>
            {astro.avatarInitials}
          </div>
          <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#0B1120] ${status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <button onClick={() => setProfileAstroId(astro.id)} className="font-bold text-base text-white hover:text-[#F4C44E] truncate cursor-pointer flex items-center gap-1.5">
              {astro.name}
              {isFav && <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400 shrink-0" />}
            </button>
            <div className="flex items-center gap-1.5">
              {real.autoBoostEnabled && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold flex items-center gap-0.5">
                  <Zap className="w-2.5 h-2.5" /> Boost
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadge.cls}`}>{statusBadge.label}</span>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-xs font-bold">
                <Star className="w-3 h-3 fill-[#F4C44E]" /> {astro.rating}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-400 mt-0.5">
            {astro.specialties.join(' • ')} | {astro.experienceYears} yrs • {astro.languages.join(', ')}
          </div>
          <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{astro.bio}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
        <div className="text-xs text-slate-300">
          {chatRate.discountPercent > 0 && (
            <span className="line-through text-slate-500 mr-1">₹{chatRate.base}</span>
          )}
          <span className="font-bold text-[#F4C44E] text-sm">₹{chatRate.effective}</span>/min
          {chatRate.offerTitle && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
              {chatRate.offerTitle}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setProfileAstroId(astro.id)} className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer">
            Profile
          </button>
          {astro.chatEnabled && (
            <button onClick={() => startConsultation(astro, 'chat')} className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer">
              <MessageCircle className="w-3.5 h-3.5" /> Chat
            </button>
          )}
          {astro.callEnabled && (
            <button onClick={() => startConsultation(astro, 'call')} className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-1 cursor-pointer">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> ₹{callRate.effective}
            </button>
          )}
          {astro.videoCallEnabled && (
            <button onClick={() => startConsultation(astro, 'video')} className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-1 cursor-pointer">
              <Video className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function HomePage({ onSelectSpecialty, onOpenKundliTab }) {
  const {
    user, appLanguage, astrologers, outboundInvites, orders,
    setActiveTab, startConsultation, walletBalance, paidBalance, bonusBalance,
    getEffectiveAstrologerStatus,
  } = useAppState();

  const pendingInvites = outboundInvites.filter((i) => i.status === 'pending');
  const visibleAstros = astrologers.filter((a) => !a.suspended);
  const onlineAstros = visibleAstros.filter((a) => getEffectiveAstrologerStatus(a) === 'online');

  const handleFreeRandomChat = () => {
    const pool = onlineAstros.length > 0 ? onlineAstros : visibleAstros;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) startConsultation(picked, 'chat');
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl glass-card p-6 sm:p-7 border border-[#E5B23E]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5B23E]/15 border border-[#E5B23E]/35 text-[11px] font-bold text-[#FAD97E]">
            <Sparkles className="w-3.5 h-3.5" />
            {user.freeTrialUsed ? 'Unified Web + Android Sync Active' : '1-Time FREE 3-Min First Chat Available'}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">{APP_CONFIG.tagline}</h1>
          <p className="text-sm text-slate-300 leading-relaxed">{APP_CONFIG.subTagline}</p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button onClick={handleFreeRandomChat} className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm flex items-center gap-2 cursor-pointer">
              <MessageCircle className="w-4 h-4" />
              {user.freeTrialUsed ? tr(appLanguage, 'startChat') : tr(appLanguage, 'freeChatCta')}
            </button>
            <button onClick={() => onOpenKundliTab('janam')} className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-slate-100 flex items-center gap-2 cursor-pointer">
              <Sparkles className="w-4 h-4 text-[#F4C44E]" /> Free 14-Tab Kundli
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:min-w-[270px]">
          <div className="p-4 rounded-2xl bg-[#090F1E]/90 border border-slate-800">
            <div className="text-xs text-slate-400">Wallet (Paid + Bonus)</div>
            <div className="text-2xl font-bold text-[#F4C44E] mt-1">₹{walletBalance}</div>
            <div className="text-[10px] text-slate-400">Paid ₹{paidBalance} • Bonus ₹{bonusBalance}</div>
            <button onClick={() => setActiveTab('wallet')} className="text-[11px] text-emerald-400 mt-1 hover:underline cursor-pointer">
              + {tr(appLanguage, 'recharge')}
            </button>
          </div>
          <div className="p-4 rounded-2xl bg-[#090F1E]/90 border border-slate-800">
            <div className="text-xs text-slate-400">{tr(appLanguage, 'onlineExperts')}</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">{onlineAstros.length} Live</div>
            <button onClick={() => setActiveTab('astrologers')} className="text-[11px] text-slate-300 mt-2 hover:underline cursor-pointer">
              Browse All {visibleAstros.length}
            </button>
          </div>
        </div>
      </section>

      {/* Pending Astrologer Session Invites Banner */}
      {pendingInvites.length > 0 && (
        <section className="rounded-2xl bg-indigo-500/10 border border-indigo-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                {pendingInvites.length} Astrologer Session Invite{pendingInvites.length > 1 ? 's' : ''} Pending
              </div>
              <div className="text-xs text-slate-300">
                {pendingInvites[0].displayedAstrologerName} invited you for a paid {pendingInvites[0].mode} (₹{pendingInvites[0].ratePerMin}/min). Zero silent billing — explicit consent required.
              </div>
            </div>
          </div>
          <button onClick={() => setActiveTab('invites')} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs shrink-0 cursor-pointer">
            Review & Consent
          </button>
        </section>
      )}

      {/* 4 Quick Free Vedic Shortcuts (each opens its exact Kundli tab!) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { tab: 'horoscope', title: 'Daily Horoscope', sub: '12 Sidereal Rashis', icon: '☀' },
          { tab: 'janam', title: 'Free Janam Kundli', sub: 'North/South + 14-Tab Pro', icon: '✦' },
          { tab: 'matching', title: 'Kundli Matching', sub: '36-Guna Ashta Kuta', icon: '⚭' },
          { tab: 'panchang', title: "Today's Panchang", sub: 'Tithi, Rahu Kaal & Muhurat', icon: '☽' },
        ].map((q) => (
          <button
            key={q.tab}
            onClick={() => onOpenKundliTab(q.tab)}
            className="text-left p-4 rounded-2xl glass-card glass-card-hover flex items-center gap-3 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E5B23E]/15 text-[#F4C44E] flex items-center justify-center text-lg font-bold shrink-0">
              {q.icon}
            </div>
            <div>
              <div className="font-bold text-sm text-white">{q.title}</div>
              <div className="text-[11px] text-slate-400">{q.sub}</div>
            </div>
          </button>
        ))}
      </section>

      {/* Official Services */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Sacred Services</h2>
          <button onClick={() => setActiveTab('astrologers')} className="text-xs text-slate-400 hover:text-[#F4C44E] flex items-center gap-1 cursor-pointer">
            Consult All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {OFFICIAL_SERVICES.map((srv) => (
            <button
              key={srv.id}
              onClick={() => { onSelectSpecialty(srv.filter); setActiveTab('astrologers'); }}
              className="text-left p-4 rounded-2xl glass-card glass-card-hover cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#E5B23E]/15 text-[#F4C44E] flex items-center justify-center text-lg font-bold mb-2">
                {srv.symbol}
              </div>
              <div className="font-bold text-sm text-white">{srv.title}</div>
              <div className="text-xs text-slate-400 mt-1 line-clamp-2">{srv.subtitle}</div>
            </button>
          ))}
        </div>
      </section>

      {/* My Recent Sessions Quick Card */}
      {orders.length > 0 && (
        <section className="rounded-3xl glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">My Recent Sessions</h2>
            <button onClick={() => setActiveTab('history')} className="text-xs text-[#F4C44E] hover:underline cursor-pointer">
              View All ({orders.length})
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {orders.slice(0, 2).map((o) => (
              <div key={o.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-white">{o.displayedAstrologerName}</div>
                  <div className="text-xs text-slate-400">{o.mode.toUpperCase()} • {o.date}</div>
                </div>
                <div className="text-sm font-bold text-[#F4C44E]">₹{o.costInr}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top Astrologers */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Verified Astrologers</h2>
          <button onClick={() => setActiveTab('astrologers')} className="text-xs text-slate-400 hover:text-[#F4C44E] cursor-pointer">
            View All ({visibleAstros.length})
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleAstros.slice(0, 4).map((astro) => (
            <AstrologerDirectoryCard key={astro.id} astro={astro} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function AstrologersPage({ initialFilter = 'All', onClearFilter }) {
  const { astrologers, getEffectiveAstrologerStatus, getEffectiveChannelRate } = useAppState();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(initialFilter || 'All');
  const [sortBy, setSortBy] = useState('online');

  const categories = ['All', 'Vedic', 'Tarot', 'Love', 'Career', 'Kundli', 'Matching', 'Vastu', 'KP', 'Numerology'];

  const filtered = useMemo(() => {
    const list = astrologers
      .filter((a) => !a.suspended)
      .filter((a) => {
        const matchCat = filter === 'All' || a.specialties.includes(filter);
        const q = query.trim().toLowerCase();
        const matchQ =
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.specialties.some((s) => s.toLowerCase().includes(q)) ||
          a.languages.some((l) => l.toLowerCase().includes(q));
        return matchCat && matchQ;
      });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price') return getEffectiveChannelRate(a, 'chat').effective - getEffectiveChannelRate(b, 'chat').effective;
      if (sortBy === 'exp') return b.experienceYears - a.experienceYears;
      const sa = getEffectiveAstrologerStatus(a) === 'online' ? 0 : 1;
      const sb = getEffectiveAstrologerStatus(b) === 'online' ? 0 : 1;
      return sa - sb || b.rating - a.rating;
    });
  }, [astrologers, filter, getEffectiveAstrologerStatus, getEffectiveChannelRate, query, sortBy]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Consult Verified Astrologers</h1>
          <p className="text-xs text-slate-400">Click any astrologer to inspect Profile, Reviews, Gallery, Video Intro & Virtual Gifts</p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, Vedic, Tarot..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs outline-none focus:border-[#E5B23E]"
            />
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs outline-none">
            <option value="online">Online First</option>
            <option value="rating">Highest Rated</option>
            <option value="price">Price: Low → High</option>
            <option value="exp">Most Experienced</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setFilter(cat); if (cat === 'All') onClearFilter?.(); }}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
              filter === cat ? 'gold-gradient text-slate-950 border-transparent' : 'bg-slate-900 text-slate-300 border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((astro) => <AstrologerDirectoryCard key={astro.id} astro={astro} />)}
      </div>
    </div>
  );
}

export function LiveDarbarPage() {
  const { liveRooms, astrologers, sendVirtualGift, sendLiveComment, startConsultation } = useAppState();
  const [selectedRoomId, setSelectedRoomId] = useState(liveRooms[0]?.id || '');
  const [comment, setComment] = useState('');

  const activeRoom = liveRooms.find((r) => r.id === selectedRoomId) || liveRooms[0];
  const hostAstro = astrologers.find((a) => a.id === activeRoom?.astrologerId) || astrologers[0];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Live Darbar Sessions</h1>
        <p className="text-xs text-slate-400">Interactive Vedic Q&A livestreams • Protected by Anti-Bypass Guard & archived for Admin Transparency</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-3">
          {liveRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => setSelectedRoomId(room.id)}
              className={`w-full text-left p-4 rounded-2xl border cursor-pointer ${activeRoom?.id === room.id ? 'glass-card border-[#E5B23E]/60' : 'bg-slate-900/70 border-slate-800'}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                  <Radio className="w-3 h-3 animate-pulse" /> LIVE
                </span>
                <span className="text-xs text-slate-400">{room.viewers} watching</span>
              </div>
              <div className="font-bold text-sm text-white">{room.title}</div>
              <div className="text-xs text-[#F4C44E] mt-1">{room.astrologerName}</div>
            </button>
          ))}
        </div>

        {activeRoom && (
          <div className="lg:col-span-2 rounded-3xl glass-card overflow-hidden flex flex-col border border-[#E5B23E]/30">
            <div className="p-5 bg-gradient-to-br from-[#121C36] to-[#080E1C] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-rose-400 font-bold mb-1">● LIVE • {activeRoom.viewers} Viewers</div>
                <h2 className="font-display text-lg font-bold text-white">{activeRoom.title}</h2>
                <div className="text-xs text-slate-300">Host: {activeRoom.astrologerName}</div>
              </div>
              <button onClick={() => startConsultation(hostAstro, 'call')} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                <Phone className="w-3.5 h-3.5" /> Join 1-on-1 Call (₹{hostAstro.callRatePerMin}/m)
              </button>
            </div>

            <div className="p-4 h-64 overflow-y-auto space-y-2 bg-[#080D1B]">
              {activeRoom.comments.map((c) => (
                <div key={c.id} className={`px-3 py-2 rounded-xl text-xs ${c.isGift ? 'bg-[#E5B23E]/15 border border-[#E5B23E]/35 text-[#FAD97E] font-bold' : 'bg-slate-900 border border-slate-800 text-slate-200'}`}>
                  <span className="font-bold text-[#F4C44E] mr-1.5">{c.sender}:</span>
                  {c.text}
                </div>
              ))}
            </div>

            <div className="p-3 bg-[#090F1E] border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0"><Gift className="w-3.5 h-3.5 text-[#F4C44E]" /> Gifts:</span>
              {VIRTUAL_GIFTS.map((g) => (
                <button key={g.id} onClick={() => sendVirtualGift(hostAstro, g, activeRoom.id)} className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs flex items-center gap-1 cursor-pointer">
                  <span>{g.emoji}</span> <span>{g.name}</span> <span className="text-[#F4C44E] font-bold">₹{g.priceInr}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (sendLiveComment(activeRoom.id, comment)) setComment('');
              }}
              className="p-3 bg-[#070B16] border-t border-slate-800 flex gap-2"
            >
              <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Ask a public question in Live Darbar..." className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm outline-none" />
              <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Send</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export function KundliPage({ initialTab = 'janam' }) {
  const { birthProfiles, setBirthProfiles, setProKundliProfile, notify } = useAppState();
  const [subTab, setSubTab] = useState(initialTab);
  const [chartStyle, setChartStyle] = useState('north');
  const [selectedSign, setSelectedSign] = useState('Aries');
  const [form, setForm] = useState(birthProfiles[0] || { name: 'Aarav Verma', gender: 'Male', dob: '1999-09-07', tob: '14:45', city: 'New Delhi' });
  const [partner, setPartner] = useState(birthProfiles[1] || { name: 'Ananya Sharma', gender: 'Female', dob: '2001-06-07', tob: '10:30', city: 'New Delhi' });

  const report = useMemo(() => computeKundliReport(form), [form]);
  const match = useMemo(() => computeAshtakootaMatch(form, partner), [form, partner]);
  const panchang = useMemo(() => getTodaysPanchang(), []);

  const saveProfile = (e) => {
    e.preventDefault();
    setBirthProfiles((prev) => [{ id: `bp_${Date.now()}`, ...form }, ...prev.filter((p) => p.name !== form.name)]);
    notify(`Saved Kundli profile for ${form.name}!`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Free Vedic Kundli, 36-Guna Milan & Panchang</h1>
          <p className="text-xs text-slate-400">North & South Indian Charts • 14-Tab Pro Kundli • Ashtakoota Matching • Daily Horoscope</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'janam', label: 'Janam Kundli' },
            { id: 'matching', label: '36-Guna Matching' },
            { id: 'horoscope', label: 'Daily Horoscope' },
            { id: 'panchang', label: 'Panchang' },
          ].map((t) => (
            <button key={t.id} onClick={() => setSubTab(t.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${subTab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'janam' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={saveProfile} className="lg:col-span-5 rounded-3xl glass-card p-5 space-y-3 h-fit">
            <h2 className="font-bold text-sm text-[#F4C44E]">Birth Details</h2>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full Name" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2.5">
              <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
              <input type="time" value={form.tob} onChange={(e) => setForm({ ...form, tob: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
            </div>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm">
              {INDIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}, {c.state}</option>)}
            </select>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer">
                Save Profile
              </button>
              <button type="button" onClick={() => setProKundliProfile(form)} className="flex-1 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                Open 14-Tab Pro Kundli
              </button>
            </div>
          </form>

          <div className="lg:col-span-7 rounded-3xl glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-white">{form.name} • {report.ascendant}</div>
              <div className="flex gap-1.5">
                {['north', 'south'].map((s) => (
                  <button key={s} onClick={() => setChartStyle(s)} className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${chartStyle === s ? 'gold-gradient text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                    {s} Indian
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <KundliChartSvg housePlanets={report.housePlanets} ascendantSignNumber={report.ascendantSignNumber} styleType={chartStyle} title="Lagna Chart (D1)" />
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800"><div className="text-[#F4C44E] font-bold">Moon Sign & Nakshatra</div><div>{report.moonSign} • {report.nakshatra}</div></div>
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800"><div className="text-[#F4C44E] font-bold">Current Dasha</div><div>{report.currentDasha}</div></div>
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800"><div className="text-[#F4C44E] font-bold">Mangal & Sade Sati</div><div>{report.mangalDosha} • {report.sadeSatiStatus}</div></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'matching' && (
        <div className="rounded-3xl glass-card p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-[#F4C44E]">Person 1 (Boy / Partner A)</div>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
              <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
            </div>
            <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-[#F4C44E]">Person 2 (Girl / Partner B)</div>
              <input value={partner.name} onChange={(e) => setPartner({ ...partner, name: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
              <input type="date" value={partner.dob} onChange={(e) => setPartner({ ...partner, dob: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase font-bold text-emerald-300">Ashtakoota Milan Score</div>
              <div className="text-3xl font-display font-bold text-white">{match.total} / 36 Gunas</div>
              <div className="text-xs text-slate-300">{match.verdict}</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[#F4C44E]">
                  <th className="py-2 px-3">Koota</th>
                  <th className="py-2 px-3">Life Area</th>
                  <th className="py-2 px-3">Obtained / Max</th>
                </tr>
              </thead>
              <tbody>
                {match.kootas.map((k) => (
                  <tr key={k.name} className="border-b border-slate-800/60">
                    <td className="py-2 px-3 font-bold text-white">{k.name}</td>
                    <td className="py-2 px-3 text-slate-300">{k.area}</td>
                    <td className="py-2 px-3 font-bold text-[#F4C44E]">{k.obtained} / {k.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'horoscope' && (
        <div className="rounded-3xl glass-card p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {Object.keys(DAILY_HOROSCOPES).map((s) => (
              <button key={s} onClick={() => setSelectedSign(s)} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${selectedSign === s ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
                {s}
              </button>
            ))}
          </div>
          <div className="p-5 rounded-2xl bg-[#090F1E] border border-[#E5B23E]/30 space-y-2">
            <div className="text-base font-display font-bold text-[#F4C44E]">{selectedSign} — Daily Rashifal</div>
            <p className="text-sm text-slate-200 leading-relaxed">{DAILY_HOROSCOPES[selectedSign]}</p>
          </div>
        </div>
      )}

      {subTab === 'panchang' && (
        <div className="rounded-3xl glass-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-[#F4C44E] font-display font-bold text-lg">
            <Calendar className="w-5 h-5" /> Daily Vedic Panchang — {panchang.dateLabel}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['Vara (Day)', panchang.vara],
              ['Tithi', panchang.tithi],
              ['Nakshatra', panchang.nakshatra],
              ['Yoga', panchang.yoga],
              ['Karana', panchang.karana],
              ['Sunrise / Sunset', `${panchang.sunrise} / ${panchang.sunset}`],
              ['Abhijit Muhurat (Auspicious)', panchang.abhijitMuhurat],
              ['Rahu Kaal (Avoid New Starts)', panchang.rahuKaal],
            ].map(([k, v]) => (
              <div key={k} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800">
                <div className="text-[11px] text-slate-400">{k}</div>
                <div className="text-sm font-bold text-[#F4C44E] mt-1">{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AstroMallPage() {
  const { astromallProducts, astromallOrders, placeAstromallOrder, createSupportTicket, user, setUser, setActiveTab } = useAppState();
  const [cat, setCat] = useState('All');
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [shipAddr, setShipAddr] = useState(user.shippingAddress || '');

  const approved = astromallProducts.filter((p) => p.active && p.approvalStatus === 'approved');
  const items = approved.filter((p) => cat === 'All' || p.category === cat);
  const stages = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

  const confirmOrder = (e) => {
    e.preventDefault();
    if (!checkoutProduct) return;
    setUser((u) => ({ ...u, shippingAddress: shipAddr }));
    if (placeAstromallOrder(checkoutProduct, shipAddr)) {
      setCheckoutProduct(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">AstroMall & Live Order Tracking</h1>
          <p className="text-xs text-slate-400">Paid-balance-only checkout with mandatory shipping address & live 4-stage order stepper</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['All', 'Bracelets', 'E-Pooja', 'Rudraksha', 'Yantra'].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${cat === c ? 'gold-gradient text-slate-950 border-transparent' : 'bg-slate-900 text-slate-300 border-slate-800'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((p) => (
          <div key={p.id} className="rounded-2xl glass-card glass-card-hover p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold">{p.badge}</span>
                <span className="text-xs text-slate-400">{p.category}</span>
              </div>
              <h3 className="font-bold text-base text-white">{p.name}</h3>
              <p className="text-xs text-slate-300 mt-1.5">{p.benefit}</p>
              <div className="text-[11px] text-slate-500 mt-2">Listed by: {p.listedBy}</div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <div className="text-lg font-bold text-[#F4C44E]">₹{p.priceInr}</div>
              <button onClick={() => setCheckoutProduct(p)} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                <ShoppingBag className="w-3.5 h-3.5" /> Order Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mandatory Shipping Checkout Modal */}
      {checkoutProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={confirmOrder} className="w-full max-w-md rounded-3xl glass-card p-6 border border-[#E5B23E]/40 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Confirm AstroMall Order</h2>
            <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 text-xs">
              <div className="font-bold text-white">{checkoutProduct.name}</div>
              <div className="text-[#F4C44E] font-bold mt-1">₹{checkoutProduct.priceInr} (Deducted from Paid Balance Only)</div>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Full Shipping / Sankalp Address (Mandatory)</label>
              <textarea required rows={3} value={shipAddr} onChange={(e) => setShipAddr(e.target.value)} className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs outline-none" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCheckoutProduct(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Pay ₹{checkoutProduct.priceInr} & Place Order</button>
            </div>
          </form>
        </div>
      )}

      {/* 4-Stage Live Order Tracking + Linked Support Ticket */}
      <section className="rounded-3xl glass-card p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#F4C44E]">My Orders & Live 4-Stage Tracking</h2>
        {astromallOrders.map((ord) => {
          const curIdx = Math.max(0, stages.indexOf(ord.status));
          return (
            <div key={ord.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-white">{ord.productName}</div>
                  <div className="text-xs text-slate-400">{ord.id} • {ord.date} • Ship to: {ord.shippingAddress}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#F4C44E]">₹{ord.amountInr}</span>
                  <button
                    onClick={() => {
                      createSupportTicket(`Order Support: ${ord.id}`, `Need help regarding ${ord.productName} (Status: ${ord.status}).`, ord.id);
                      setActiveTab('profile');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    <LifeBuoy className="w-3.5 h-3.5 text-[#F4C44E]" /> Order Support
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {stages.map((st, idx) => (
                  <div key={st} className={`p-2 rounded-xl text-center text-[10px] font-bold border ${idx <= curIdx ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                    {idx + 1}. {st}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export function AssistantChatPage({ role = 'user' }) {
  const {
    assistantThreads, sendAssistantMessage, sendPartnerFollowUpReopen,
    toggleAssistantFlag, simulateOverdueSweep, astrologers, startConsultation,
    user, safetyReports, setSafetyReports, notify,
  } = useAppState();

  const sortedThreads = useMemo(() => {
    const base = role === 'astrologer'
      ? assistantThreads.filter((t) => t.realAstrologerId === user.astrologerId)
      : assistantThreads;
    // Strict Flutter partner sort: Overdue (>48h) -> Unanswered -> Rest
    return [...base].sort((a, b) => {
      if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
      const aUn = a.lastSenderRole === 'user' ? 0 : 1;
      const bUn = b.lastSenderRole === 'user' ? 0 : 1;
      return aUn - bUn;
    });
  }, [assistantThreads, role, user.astrologerId]);

  const [selectedId, setSelectedId] = useState(sortedThreads[0]?.id || '');
  const [text, setText] = useState('');
  const [authorLabel, setAuthorLabel] = useState('Astrologer');

  const activeThread = sortedThreads.find((t) => t.id === selectedId) || sortedThreads[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">
            {role === 'astrologer' ? 'Partner Assistant Chat Inbox' : 'Free Assistant Follow-Up Chat'}
          </h1>
          <p className="text-xs text-slate-400">
            5 complimentary user messages / 7-day window per paid session • Never billed • Bi-directional Anti-Bypass & 24×7 Crisis Guard
          </p>
        </div>
        {role === 'astrologer' && (
          <button onClick={simulateOverdueSweep} className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold cursor-pointer">
            Simulate 48h Overdue Alert
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2.5">
          {sortedThreads.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left p-4 rounded-2xl border cursor-pointer ${activeThread?.id === t.id ? 'glass-card border-[#E5B23E]/60' : 'bg-slate-900/70 border-slate-800'}`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-bold text-white">
                <span className="truncate">{role === 'astrologer' ? t.userName : t.displayedAstrologerName}</span>
                {t.overdue && <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px]">OVERDUE &gt;48h</span>}
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
                <span>{t.userMessagesUsed}/{t.userMessagesCap} msgs • {t.expiresInDays}d left</span>
                {t.muted && <span className="text-amber-300">Muted</span>}
              </div>
            </button>
          ))}
        </div>

        {activeThread && (
          <div className="lg:col-span-2 rounded-3xl glass-card overflow-hidden flex flex-col border border-[#E5B23E]/30">
            <div className="p-4 bg-[#090F1E] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-white">
                  {role === 'astrologer' ? activeThread.userName : activeThread.displayedAstrologerName}
                </div>
                <div className="text-xs text-slate-400">
                  {activeThread.userMessagesUsed}/{activeThread.userMessagesCap} user msgs • {activeThread.expiresInDays}d left • Follow-ups used: {activeThread.astroFollowUpsUsed}/1
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button onClick={() => toggleAssistantFlag(activeThread.id, 'muted')} className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
                  <VolumeX className="w-3.5 h-3.5" /> {activeThread.muted ? 'Unmute' : 'Mute'}
                </button>
                <button onClick={() => toggleAssistantFlag(activeThread.id, 'blocked')} className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-rose-300 flex items-center gap-1 cursor-pointer">
                  <Ban className="w-3.5 h-3.5" /> {activeThread.blocked ? 'Unblock' : 'Block'}
                </button>
                <button
                  onClick={() => {
                    setSafetyReports((prev) => [{ id: `sr_${Date.now()}`, reporterName: user.name, targetName: activeThread.id, category: 'Assistant Chat Report', details: 'Reported from Assistant Chat thread.', status: 'OPEN', date: 'Just now' }, ...prev]);
                    notify('Thread reported to Admin Trust & Safety.');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-amber-300 flex items-center gap-1 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Report
                </button>
                {role === 'user' ? (
                  <button
                    onClick={() => {
                      const astro = astrologers.find((a) => a.id === activeThread.displayedAstrologerId) || astrologers[0];
                      startConsultation(astro, 'chat');
                    }}
                    className="px-3 py-1 rounded-lg gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    Book Paid Session
                  </button>
                ) : (
                  <button
                    onClick={() => sendPartnerFollowUpReopen(activeThread.id, text)}
                    className="px-3 py-1 rounded-lg bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 font-bold text-xs cursor-pointer"
                  >
                    Send 7-Day Follow-Up Reopen
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 h-72 overflow-y-auto space-y-2.5 bg-[#070B16]">
              {activeThread.messages.map((m) => {
                const isMine = m.senderRole === role;
                return (
                  <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm ${isMine ? 'gold-gradient text-slate-950 font-medium' : 'bg-slate-800 text-slate-100 border border-slate-700'}`}>
                      <div className={`text-[10px] font-bold mb-0.5 ${isMine ? 'text-slate-800' : 'text-[#F4C44E]'}`}>{m.authorLabel}</div>
                      <div>{m.text}</div>
                      <div className={`text-[10px] mt-1 ${isMine ? 'text-slate-800' : 'text-slate-400'}`}>{m.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (sendAssistantMessage(activeThread.id, text, role, role === 'astrologer' ? authorLabel : 'User')) {
                  setText('');
                }
              }}
              className="p-3 bg-[#090F1E] border-t border-slate-800 flex flex-wrap items-center gap-2"
            >
              {role === 'astrologer' && (
                <select value={authorLabel} onChange={(e) => setAuthorLabel(e.target.value)} className="rounded-xl bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs">
                  <option value="Astrologer">As: Astrologer</option>
                  <option value="Human Helper">As: Human Helper</option>
                  <option value="AI Assistant">As: AI</option>
                </select>
              )}
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write free follow-up message..." className="flex-1 min-w-[180px] rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm outline-none" />
              <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Send</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export function OutboundInvitesPage() {
  const { outboundInvites, respondOutboundInvite, walletBalance, birthProfiles, setActiveTab } = useAppState();
  const [confirmInvite, setConfirmInvite] = useState(null);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Astrologer Session Invites</h1>
        <p className="text-xs text-slate-400">Strict No-Silent-Billing Policy: Verify wallet ≥ 1 full minute, birth chart & explicit consent before joining.</p>
      </div>

      <div className="space-y-3">
        {outboundInvites.map((inv) => (
          <div key={inv.id} className="rounded-2xl glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base text-white">{inv.displayedAstrologerName}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#E5B23E]/15 text-[#F4C44E]">
                  {inv.mode} • ₹{inv.ratePerMin}/min
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${inv.status === 'pending' ? 'bg-amber-500/20 text-amber-300' : inv.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>
                  {inv.status}
                </span>
              </div>
              <p className="text-sm text-slate-300">{inv.note}</p>
              <div className="text-xs text-slate-500">Sent {inv.createdAt} • Expires in {inv.expiresInMins} mins • Your Wallet: ₹{walletBalance}</div>
            </div>

            {inv.status === 'pending' && (
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => respondOutboundInvite(inv.id, 'declined')} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                  <XCircle className="w-4 h-4 text-rose-400" /> Decline
                </button>
                <button onClick={() => setConfirmInvite(inv)} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                  <CheckCircle2 className="w-4 h-4" /> Accept (₹{inv.ratePerMin}/m)
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Explicit Consent Confirmation Modal */}
      {confirmInvite && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl glass-card p-6 border border-[#E5B23E]/40 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Confirm Paid Session Consent</h2>
            <div className="space-y-2 text-xs text-slate-300 bg-[#090F1E] p-4 rounded-2xl border border-slate-800">
              <div><strong>Astrologer:</strong> {confirmInvite.displayedAstrologerName}</div>
              <div><strong>Channel & Rate:</strong> {confirmInvite.mode.toUpperCase()} at ₹{confirmInvite.ratePerMin}/min</div>
              <div><strong>Wallet Balance Check:</strong> ₹{walletBalance} ({walletBalance >= confirmInvite.ratePerMin ? 'Sufficient for ≥1 min' : 'Insufficient — Recharge needed'})</div>
              <div><strong>Birth Profile Ready:</strong> {birthProfiles[0]?.name || 'Default Profile'}</div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmInvite(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer">Cancel</button>
              {walletBalance < confirmInvite.ratePerMin ? (
                <button onClick={() => { setConfirmInvite(null); setActiveTab('wallet'); }} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                  Recharge Wallet First
                </button>
              ) : (
                <button
                  onClick={() => {
                    const id = confirmInvite.id;
                    setConfirmInvite(null);
                    respondOutboundInvite(id, 'accepted');
                  }}
                  className="px-5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                >
                  I Consent — Start Paid Session
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
