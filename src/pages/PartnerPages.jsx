import React, { useState } from 'react';
import {
  Send,
  Sparkles,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  Award,
  Wallet,
  MessageCircle,
  Phone,
  Video,
  FileCheck2,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import KundliChartSvg from '../components/KundliChartSvg';
import VideoKycRecorder from '../components/VideoKycRecorder';

export function PartnerDashboardPage() {
  const { user, astrologers, togglePartnerChannel, chatHistory, setActiveTab } = useAppState();
  const me = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];

  const channels = [
    { key: 'chatEnabled', label: 'Live Chat', rate: `₹${me.ratePerMin}/min`, icon: MessageCircle, changed: me.chatLastChanged },
    { key: 'callEnabled', label: 'Audio Call', rate: `₹${me.callRatePerMin}/min`, icon: Phone, changed: me.callLastChanged },
    { key: 'videoCallEnabled', label: 'Video Call', rate: `₹${me.videoRatePerMin}/min`, icon: Video, changed: me.videoLastChanged },
    { key: 'po5OfferEnabled', label: 'PO@5 New-User Offer', rate: 'Boosted Discovery', icon: Sparkles, changed: 'Synced Live' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Partner Desk — {me.name}</h1>
          <p className="text-xs text-slate-400">
            Partner Code #{me.partnerCode} • {me.city} • Commission Share: {me.commissionPercent}% • Rank #{me.partnerRank}
          </p>
        </div>
        <button
          onClick={() => setActiveTab('partner_invites')}
          className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" /> Start Paid Session with Users
        </button>
      </div>

      {/* Earnings KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl glass-card">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5 text-[#F4C44E]" /> Wallet Earnings</div>
          <div className="text-2xl font-bold text-[#F4C44E] mt-1">₹{me.walletEarnings.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Weekly Earnings</div>
          <div className="text-2xl font-bold text-white mt-1">₹{me.walletWeekly.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Monthly Earnings</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">₹{me.walletMonthly.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-2xl glass-card">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-indigo-400" /> 3-Month Revenue</div>
          <div className="text-2xl font-bold text-indigo-300 mt-1">₹{me.walletLast3Months.toLocaleString()}</div>
        </div>
      </div>

      {/* Live Availability Toggles */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-[#F4C44E]">Live Channel Availability (Synced to Android & Web)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {channels.map((ch) => {
            const Icon = ch.icon;
            const enabled = !!me[ch.key];
            return (
              <div key={ch.key} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-[#F4C44E]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{ch.label}</div>
                    <div className="text-xs text-slate-400">{ch.rate} • {ch.changed}</div>
                  </div>
                </div>
                <button onClick={() => togglePartnerChannel(me.id, ch.key)} className="cursor-pointer">
                  {enabled ? (
                    <ToggleRight className="w-9 h-9 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-slate-600" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Consultations */}
      <section className="rounded-3xl glass-card p-5">
        <h2 className="font-display text-lg font-bold text-[#F4C44E] mb-3">Recent Client Consultations</h2>
        <div className="space-y-2.5">
          {chatHistory.map((h) => (
            <div key={h.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">{h.userName} • {h.mode.toUpperCase()}</div>
                <div className="text-xs text-slate-400">{h.date} • {Math.max(1, Math.ceil(h.durationSec / 60))} min</div>
              </div>
              <div className="text-sm font-bold text-emerald-400">₹{h.costInr}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PartnerInvitesPage() {
  const { outboundInvites, createOutboundInvite } = useAppState();
  const [userName, setUserName] = useState('Aarav Verma');
  const [mode, setMode] = useState('chat');
  const [note, setNote] = useState('Your Jupiter Antardasha transition is active — let us review your career window.');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!userName.trim()) return;
    createOutboundInvite({ userName: userName.trim(), mode, note: note.trim() });
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Start Paid Session with Users</h1>
        <p className="text-xs text-slate-400">
          Invite returning clients to an explicit prepaid Chat, Audio, or Video session (strict user consent & wallet validation).
        </p>
      </div>

      <form onSubmit={handleCreate} className="rounded-3xl glass-card p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Client Name</label>
            <input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm outline-none focus:border-[#E5B23E]"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Session Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {['chat', 'call', 'video'].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-2.5 rounded-xl text-xs font-bold uppercase cursor-pointer ${
                    mode === m ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Personalized Context Note (Shown to User)</label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share why you are reaching out..."
            className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-sm outline-none focus:border-[#E5B23E]"
          />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm flex items-center gap-2 cursor-pointer">
          <Send className="w-4 h-4" /> Send Paid Session Invite
        </button>
      </form>

      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-[#F4C44E]">Sent Invites Tracker</h2>
        {outboundInvites.map((inv) => (
          <div key={inv.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">{inv.userName} • {inv.mode.toUpperCase()} (₹{inv.ratePerMin}/min)</div>
              <div className="text-xs text-slate-400 mt-0.5">{inv.note}</div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-slate-800 text-[#F4C44E]">
              {inv.status}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}

export function PartnerProKundliPage() {
  const { notify } = useAppState();
  const [clientName, setClientName] = useState('Aarav Verma');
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Pro Kundli Workbench</h1>
          <p className="text-xs text-slate-400">Dual D1 Lagna & D9 Navamsa inspector with Shad Bala & Mahadasha reference</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs outline-none"
          />
          <button
            onClick={() => notify(`Shared Pro Kundli summary card with ${clientName}`)}
            className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
          >
            Share in Chat
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-3xl glass-card p-5">
          <KundliChartSvg title={`${clientName} — Lagna Chart (D1)`} />
        </div>
        <div className="rounded-3xl glass-card p-5">
          <KundliChartSvg title={`${clientName} — Navamsa Chart (D9)`} houses={d9Houses} />
        </div>
      </div>
    </div>
  );
}

export function PartnerKycPage() {
  const { user, submitKycApplication } = useAppState();
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    city: 'New Delhi',
    experienceYears: 8,
    specialties: 'Vedic, Kundli, Career',
    idProofType: 'Aadhaar + PAN Verified',
    videoKycRecorded: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    submitKycApplication({
      ...form,
      specialties: form.specialties.split(',').map((s) => s.trim()).filter(Boolean),
    });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Mandatory Astrologer KYC & Video Verification</h1>
        <p className="text-xs text-slate-400">
          Current Status: <span className="uppercase font-bold text-emerald-400">{user.kycStatus}</span> • All Aadhaar details are salted/hashed for India DPDP compliance.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl glass-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Full Legal Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Verified Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Years of Experience</label>
            <input
              type="number"
              min="1"
              value={form.experienceYears}
              onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Specialties (comma-separated)</label>
          <input
            value={form.specialties}
            onChange={(e) => setForm({ ...form, specialties: e.target.value })}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          />
        </div>

        <VideoKycRecorder onRecorded={(ok) => setForm((f) => ({ ...f, videoKycRecorded: ok }))} />

        <button
          type="submit"
          className="w-full py-3 rounded-xl gold-gradient text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <FileCheck2 className="w-4 h-4" /> Submit KYC Application to Admin Queue
        </button>
      </form>
    </div>
  );
}
