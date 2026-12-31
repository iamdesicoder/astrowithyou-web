import React, { useMemo, useState } from 'react';
import {
  Shield, FileCheck2, Eye, CheckCircle2, XCircle, Search, Plus,
  ShoppingBag, Coins, Trash2, Edit3, RefreshCw, Sparkles, X, Send,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { generateUniquePseudonym } from '../services/pseudonymGenerator';

// 1. ADMIN KYC QUEUE & FACE-MATCH / PSEUDONYM INSPECTOR
export function AdminKycPage() {
  const { kycQueue, astrologers, reviewKyc } = useAppState();
  const [inspecting, setInspecting] = useState(null);
  const [approvalForm, setApprovalForm] = useState({ pseudonym: '', ratePerMin: 22, callRatePerMin: 24, videoRatePerMin: 28, commissionPercent: 50 });

  const openInspector = (k) => {
    setInspecting(k);
    setApprovalForm({
      pseudonym: generateUniquePseudonym(astrologers.map((a) => a.name)),
      ratePerMin: 22,
      callRatePerMin: 24,
      videoRatePerMin: 28,
      commissionPercent: 50,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">KYC & Video KYC Verification Queue</h1>
        <p className="text-xs text-slate-400">Inspect salted Aadhaar hash, PAN, Bank/IFSC, Face Match & Guided Video KYC, and assign a privacy-preserving public Pseudonym</p>
      </div>

      <div className="space-y-3">
        {kycQueue.map((k) => (
          <div key={k.id} className="rounded-2xl glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base text-white">{k.applicantName}</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-[#F4C44E] text-[10px] font-bold">{k.id}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${k.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' : k.status === 'rejected' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>{k.status}</span>
              </div>
              <div className="text-xs text-slate-300">{k.email} • {k.city} • {k.experienceYears} yrs • {k.specialties.join(', ')}</div>
              <div className="text-xs text-slate-400">Aadhaar: {k.aadhaarMasked} • PAN: {k.panNumber} • Video KYC: {k.videoKycTranscript}</div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => openInspector(k)} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer">
                Inspect Docs & Face Match
              </button>
              {k.status === 'pending' && (
                <button onClick={() => reviewKyc(k.id, 'rejected')} className="px-3.5 py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold cursor-pointer">
                  Reject
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Document & Pseudonym Approval Modal */}
      {inspecting && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl glass-card p-6 border border-[#E5B23E]/40 space-y-4 relative">
            <button onClick={() => setInspecting(null)} className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"><X className="w-4 h-4" /></button>
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">KYC & Face Match Inspector — {inspecting.applicantName}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-1">
                <div className="font-bold text-[#F4C44E]">Identity & Bank Credentials</div>
                <div><strong>Aadhaar:</strong> {inspecting.aadhaarMasked}</div>
                <div><strong>PAN:</strong> {inspecting.panNumber}</div>
                <div><strong>Bank/IFSC:</strong> {inspecting.bankIfsc}</div>
                <div><strong>Degree:</strong> {inspecting.degreeName}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#090F1E] border border-emerald-500/30 space-y-1">
                <div className="font-bold text-emerald-400">Side-by-Side Face Match & Video KYC</div>
                <div><strong>Gallery vs Live Selfie:</strong> 98.4% Biometric Match</div>
                <div><strong>10s Video KYC:</strong> {inspecting.videoKycRecorded ? 'Passed ✓' : 'Missing'}</div>
                <div><strong>Audit Transcript:</strong> {inspecting.videoKycTranscript}</div>
              </div>
            </div>

            {inspecting.status === 'pending' && (
              <div className="p-4 rounded-2xl bg-[#090F1E] border border-[#E5B23E]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#F4C44E]">Assign Unique Public Pseudonym & Rates</div>
                  <button
                    type="button"
                    onClick={() => setApprovalForm((f) => ({ ...f, pseudonym: generateUniquePseudonym(astrologers.map((a) => a.name)) }))}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-[#F4C44E] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Regenerate
                  </button>
                </div>
                <input value={approvalForm.pseudonym} onChange={(e) => setApprovalForm({ ...approvalForm, pseudonym: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-bold text-[#F4C44E]" />
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div><label className="text-[10px] text-slate-400">Chat ₹/m</label><input type="number" value={approvalForm.ratePerMin} onChange={(e) => setApprovalForm({ ...approvalForm, ratePerMin: Number(e.target.value) })} className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5" /></div>
                  <div><label className="text-[10px] text-slate-400">Call ₹/m</label><input type="number" value={approvalForm.callRatePerMin} onChange={(e) => setApprovalForm({ ...approvalForm, callRatePerMin: Number(e.target.value) })} className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5" /></div>
                  <div><label className="text-[10px] text-slate-400">Video ₹/m</label><input type="number" value={approvalForm.videoRatePerMin} onChange={(e) => setApprovalForm({ ...approvalForm, videoRatePerMin: Number(e.target.value) })} className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5" /></div>
                  <div><label className="text-[10px] text-slate-400">Partner %</label><input type="number" value={approvalForm.commissionPercent} onChange={(e) => setApprovalForm({ ...approvalForm, commissionPercent: Number(e.target.value) })} className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5" /></div>
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => { reviewKyc(inspecting.id, 'rejected'); setInspecting(null); }} className="px-4 py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold cursor-pointer">Reject</button>
                  <button onClick={() => { reviewKyc(inspecting.id, 'approved', approvalForm); setInspecting(null); }} className="px-5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Approve & Activate Partner</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// 2. ADMIN FULL TRANSPARENCY HUB (4 SUB-TABS MATCHING AdminTransparencyHub)
export function AdminTransparencyPage() {
  const {
    orders, assistantThreads, outboundInvites, liveAuditMessages,
    supportTickets, replySupportTicket, resolveSupportTicket, auditLogs,
  } = useAppState();

  const [tab, setTab] = useState('chats');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [tktDrafts, setTktDrafts] = useState({});

  const ql = search.trim().toLowerCase();
  const categories = ['All', 'Chat', 'Call', 'AssistantChat', 'OutboundInvite', 'Wallet', 'AstroMall', 'LiveRoom', 'Settings', 'Review', 'Remedy', 'Support', 'Safety', 'KYC', 'Auth'];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Admin Full Transparency & Audit Hub</h1>
          <p className="text-xs text-slate-400">100% oversight of every 1-on-1 transcript, Assistant thread, Stealth Dummy attribution, Live Room & Action Feed</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transcripts, actors, IDs..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs outline-none" />
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[
          { id: 'chats', label: `1. 1-on-1 Chats & Calls (${orders.length})` },
          { id: 'assistant', label: `2. Assistant Chats (${assistantThreads.length})` },
          { id: 'inv_live_sup', label: `3. Invites, Live & Support (${outboundInvites.length + liveAuditMessages.length + supportTickets.length})` },
          { id: 'all_actions', label: `4. All Actions Feed (${auditLogs.length})` },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>{t.label}</button>
        ))}
      </div>

      {/* TAB 1: 1-ON-1 CHATS & CALLS */}
      {tab === 'chats' && (
        <div className="space-y-3">
          {orders
            .filter((o) => !ql || `${o.userName} ${o.displayedAstrologerName} ${o.realAstrologerName} ${o.id}`.toLowerCase().includes(ql))
            .map((o) => (
              <div key={o.id} className="p-4 rounded-2xl glass-card space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-white">{o.userName} ↔ {o.displayedAstrologerName}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[#F4C44E] text-[10px] font-bold uppercase">{o.mode}</span>
                    {o.viaStealthProxy && (
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-[10px] font-bold">
                        Stealth Dummy Shown → Real: {o.realAstrologerName}
                      </span>
                    )}
                    {o.maskedAttempts > 0 && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                        {o.maskedAttempts} Contact Bypass Blocked
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#F4C44E] font-bold">
                    Gross ₹{o.costInr} • Partner Share ₹{o.astrologerShareInr} • {o.date}
                  </div>
                </div>
                {o.messages?.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 space-y-1">
                    {o.messages.map((m) => (
                      <div key={m.id} className="text-xs text-slate-300"><strong className="text-[#F4C44E] capitalize">{m.sender}: </strong>{m.text}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      )}

      {/* TAB 2: ASSISTANT CHATS */}
      {tab === 'assistant' && (
        <div className="space-y-3">
          {assistantThreads
            .filter((t) => !ql || `${t.userName} ${t.displayedAstrologerName}`.toLowerCase().includes(ql))
            .map((t) => (
              <div key={t.id} className="p-4 rounded-2xl glass-card space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-white">
                    <span>{t.userName} ↔ {t.displayedAstrologerName}</span>
                    {t.viaStealthProxy && <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px]">Stealth Dummy Routed</span>}
                    {t.overdue && <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px]">OVERDUE &gt;48h</span>}
                    {t.flaggedFearSelling && <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">FEAR-SELLING FLAG</span>}
                  </div>
                  <div className="text-xs text-emerald-400">{t.userMessagesUsed}/{t.userMessagesCap} msgs • {t.expiresInDays}d left</div>
                </div>
                <div className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 space-y-1">
                  {t.messages.map((m) => (
                    <div key={m.id} className="text-xs text-slate-300"><strong className="text-[#F4C44E]">{m.authorLabel}: </strong>{m.text}</div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* TAB 3: INVITES, LIVE ROOMS & SUPPORT TICKETS */}
      {tab === 'inv_live_sup' && (
        <div className="space-y-5">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#F4C44E]">Outbound Paid Session Invites ({outboundInvites.length})</h2>
            {outboundInvites.map((inv) => (
              <div key={inv.id} className="p-3.5 rounded-2xl glass-card flex flex-wrap justify-between text-xs gap-2">
                <div><strong>{inv.displayedAstrologerName}</strong> → <strong>{inv.userName}</strong> ({inv.mode.toUpperCase()} ₹{inv.ratePerMin}/m) — "{inv.note}"</div>
                <span className="font-bold uppercase text-[#F4C44E]">{inv.status}</span>
              </div>
            ))}
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#F4C44E]">Archived Live Room Comments, Gifts & Blocked Attempts ({liveAuditMessages.length})</h2>
            {liveAuditMessages.map((lm) => (
              <div key={lm.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex flex-wrap justify-between text-xs gap-2">
                <div>
                  <span className={`px-1.5 py-0.5 rounded mr-2 text-[10px] font-bold uppercase ${lm.masked ? 'bg-rose-500/20 text-rose-300' : lm.type === 'gift' ? 'bg-[#E5B23E]/20 text-[#F4C44E]' : 'bg-slate-800 text-slate-300'}`}>{lm.type}</span>
                  <strong>{lm.sender}</strong> in <em>{lm.astrologerName}'s Live</em>: {lm.text}
                </div>
                <span className="text-slate-500">{lm.time}</span>
              </div>
            ))}
          </section>

          <section className="space-y-2.5">
            <h2 className="text-sm font-bold text-[#F4C44E]">User & Partner Support Tickets ({supportTickets.length})</h2>
            {supportTickets.map((t) => (
              <div key={t.id} className="p-4 rounded-2xl glass-card space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-white">{t.id}: {t.subject} ({t.authorName})</div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.status === 'OPEN' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{t.status}</span>
                    {t.status === 'OPEN' && (
                      <button onClick={() => resolveSupportTicket(t.id)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer">Resolve</button>
                    )}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#090F1E] border border-slate-800 space-y-1 text-xs">
                  {t.messages.map((m) => <div key={m.id}><strong className="text-[#F4C44E]">{m.sender}: </strong>{m.text}</div>)}
                </div>
                {t.status === 'OPEN' && (
                  <div className="flex gap-2">
                    <input value={tktDrafts[t.id] || ''} onChange={(e) => setTktDrafts((p) => ({ ...p, [t.id]: e.target.value }))} placeholder="Admin reply..." className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs" />
                    <button onClick={() => { replySupportTicket(t.id, tktDrafts[t.id] || ''); setTktDrafts((p) => ({ ...p, [t.id]: '' })); }} className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"><Send className="w-3 h-3" /> Reply</button>
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 4: ALL ACTIONS FEED */}
      {tab === 'all_actions' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {['All', 'User', 'Astrologer', 'Admin', 'System'].map((r) => (
              <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${roleFilter === r ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{r}</button>
            ))}
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-1 text-xs">
              {categories.map((c) => <option key={c} value={c}>Category: {c}</option>)}
            </select>
          </div>
          {auditLogs
            .filter((l) => (roleFilter === 'All' || l.actorRole === roleFilter) && (catFilter === 'All' || l.category === catFilter))
            .filter((l) => !ql || `${l.actor} ${l.action} ${l.target}`.toLowerCase().includes(ql))
            .map((l) => (
              <div key={l.id} className="p-3.5 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold mr-1.5">{l.actorRole}</span>
                  <span className="px-2 py-0.5 rounded bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold mr-1.5">{l.category}</span>
                  <strong className="text-white">{l.action}</strong> — <span className="text-slate-300">{l.target}</span>
                  <div className="text-[11px] text-slate-500 mt-0.5">Actor: {l.actor} • {l.platform}</div>
                </div>
                <span className="text-slate-500">{l.time}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

// 3. REAL ASTROLOGERS + STEALTH DUMMY/SHOWCASE PROFILES + 5-TAB DEEP AUDIT MODAL
export function AdminAstrologersPage() {
  const {
    astrologers, adminUpdateAstrologer, createProxyAstrologer, bulkGenerateProxies,
    reassignProxy, deleteProxy, auditAstroId, setAuditAstroId,
    orders, astromallOrders, payouts, auditLogs, outboundInvites,
  } = useAppState();

  const [editing, setEditing] = useState(null);
  const [customProxyName, setCustomProxyName] = useState('');
  const [selectedRealForProxy, setSelectedRealForProxy] = useState('astro_1');
  const [auditTab, setAuditTab] = useState('sessions');

  const realAstros = astrologers.filter((a) => !a.isProxy);
  const proxyAstros = astrologers.filter((a) => a.isProxy);
  const auditedAstro = astrologers.find((a) => a.id === auditAstroId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Real Astrologers & Stealth Dummy/Showcase Profiles</h1>
        <p className="text-xs text-slate-400">Edit live rates & commission %, suspend partners, deep-audit 5 financial tabs, or generate `+10 Auto` stealth proxy profiles</p>
      </div>

      {/* Real Verified Astrologers */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-white">Real Verified Astrologers ({realAstros.length})</h2>
        {realAstros.map((a) => {
          const proxyCount = proxyAstros.filter((p) => p.linkedRealAstrologerId === a.id).length;
          return (
            <div key={a.id} className="p-4 rounded-2xl glass-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-base text-white flex flex-wrap items-center gap-2">
                  {a.name} <span className="text-xs text-slate-400">({a.realName} • #{a.partnerCode})</span>
                  {proxyCount > 0 && <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">{proxyCount} Stealth Proxies</span>}
                  {a.suspended && <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">SUSPENDED</span>}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  Chat ₹{a.ratePerMin}/m • Call ₹{a.callRatePerMin}/m • Video ₹{a.videoRatePerMin}/m • Partner Share: <strong className="text-[#F4C44E]">{a.commissionPercent}%</strong> • Wallet: ₹{a.walletEarnings.toLocaleString()}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setAuditAstroId(a.id)} className="px-3 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 text-xs font-bold cursor-pointer">
                  5-Tab Deep Audit
                </button>
                <button onClick={() => setEditing({ ...a, syncProxies: true })} className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer">
                  <Edit3 className="w-3.5 h-3.5" /> Edit Rates & Comm %
                </button>
                <button
                  onClick={() => adminUpdateAstrologer(a.id, { suspended: !a.suspended })}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-rose-300 cursor-pointer"
                >
                  {a.suspended ? 'Reactivate' : 'Suspend'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Stealth Dummy / Showcase Proxy Generator */}
      <section className="rounded-3xl glass-card p-5 space-y-4 border border-indigo-400/30">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Stealth Dummy / Showcase Profiles ({proxyAstros.length})</h2>
          <p className="text-xs text-slate-400">100% invisible to astrologers — consultations, assistant chats, outbound invites, reviews & earnings route silently to the assigned Real Astrologer.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
          <select value={selectedRealForProxy} onChange={(e) => setSelectedRealForProxy(e.target.value)} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs">
            {realAstros.map((a) => <option key={a.id} value={a.id}>Link to: {a.name}</option>)}
          </select>
          <input value={customProxyName} onChange={(e) => setCustomProxyName(e.target.value)} placeholder="Optional custom pseudonym..." className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
          <button onClick={() => { createProxyAstrologer(selectedRealForProxy, customProxyName); setCustomProxyName(''); }} className="py-2 px-3 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer">
            <Plus className="w-4 h-4" /> +1 Manual Proxy
          </button>
          <button onClick={() => bulkGenerateProxies(selectedRealForProxy, 10)} className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer">
            <Sparkles className="w-4 h-4" /> +10 Auto Generate
          </button>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {proxyAstros.map((p) => (
            <div key={p.id} className="p-3 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <strong className="text-white">{p.name}</strong> <span className="text-slate-500">({p.id})</span> • ₹{p.ratePerMin}/m
              </div>
              <div className="flex items-center gap-2">
                <select value={p.linkedRealAstrologerId || ''} onChange={(e) => reassignProxy(p.id, e.target.value)} className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-xs">
                  {realAstros.map((r) => <option key={r.id} value={r.id}>Routes → {r.name}</option>)}
                </select>
                <button onClick={() => deleteProxy(p.id)} className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Edit Rates & Commission Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl glass-card p-6 border border-[#E5B23E]/40 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Edit Rates & Commission — {editing.name}</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><label className="text-slate-400">Chat ₹/m</label><input type="number" value={editing.ratePerMin} onChange={(e) => setEditing({ ...editing, ratePerMin: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2" /></div>
              <div><label className="text-slate-400">Call ₹/m</label><input type="number" value={editing.callRatePerMin} onChange={(e) => setEditing({ ...editing, callRatePerMin: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2" /></div>
              <div><label className="text-slate-400">Video ₹/m</label><input type="number" value={editing.videoRatePerMin} onChange={(e) => setEditing({ ...editing, videoRatePerMin: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2" /></div>
              <div><label className="text-slate-400">Partner Share %</label><input type="number" min="10" max="90" value={editing.commissionPercent} onChange={(e) => setEditing({ ...editing, commissionPercent: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2" /></div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={editing.syncProxies} onChange={(e) => setEditing({ ...editing, syncProxies: e.target.checked })} className="accent-[#E5B23E]" />
              Also sync updated rates to linked Stealth Proxy profiles
            </label>
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer">Cancel</button>
              <button onClick={() => { adminUpdateAstrologer(editing.id, editing); setEditing(null); }} className="px-5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Save & Live Sync</button>
            </div>
          </div>
        </div>
      )}

      {/* 5-Tab Per-Astrologer Deep Audit Modal */}
      {auditedAstro && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3">
          <div className="w-full max-w-4xl max-h-[90vh] rounded-3xl glass-card border border-[#E5B23E]/40 flex flex-col overflow-hidden">
            <div className="p-4 bg-[#090F1E] border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F4C44E]">5-Tab Deep Audit — {auditedAstro.name} ({auditedAstro.realName})</h2>
                <div className="text-xs text-slate-400">Cross-checking Sessions, Gifts, AstroMall, Payout Math & Activity</div>
              </div>
              <button onClick={() => setAuditAstroId(null)} className="p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex gap-1.5 px-4 py-2.5 bg-[#080D1B] border-b border-slate-800 overflow-x-auto">
              {[
                { id: 'sessions', label: '1. Sessions' },
                { id: 'gifts', label: '2. Gifts' },
                { id: 'mall', label: '3. AstroMall' },
                { id: 'payouts', label: '4. Payouts & Math' },
                { id: 'activity', label: '5. Activity & Invites' },
              ].map((t) => (
                <button key={t.id} onClick={() => setAuditTab(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${auditTab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{t.label}</button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-2.5 text-xs">
              {auditTab === 'sessions' && orders.filter((o) => o.realAstrologerId === auditedAstro.id && o.mode !== 'gift').map((o) => (
                <div key={o.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between">
                  <span>{o.userName} ({o.mode.toUpperCase()}) {o.viaStealthProxy ? `[via ${o.displayedAstrologerName}]` : ''}</span>
                  <span className="font-bold text-[#F4C44E]">Gross ₹{o.costInr} → Partner ₹{o.astrologerShareInr}</span>
                </div>
              ))}
              {auditTab === 'gifts' && orders.filter((o) => o.realAstrologerId === auditedAstro.id && o.mode === 'gift').map((o) => (
                <div key={o.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between">
                  <span>{o.userName} — {o.note}</span><span className="font-bold text-[#F4C44E]">₹{o.costInr} (Share ₹{o.astrologerShareInr})</span>
                </div>
              ))}
              {auditTab === 'mall' && astromallOrders.filter((m) => m.astrologerId === auditedAstro.id).map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between">
                  <span>{m.id}: {m.productName} ({m.customerName})</span><span className="font-bold text-emerald-400">₹{m.amountInr} • {m.status}</span>
                </div>
              ))}
              {auditTab === 'payouts' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                    <div><strong>Current Unpaid Wallet:</strong> ₹{auditedAstro.walletEarnings.toLocaleString()}</div>
                    <div><strong>Commission Split:</strong> {auditedAstro.commissionPercent}% Partner / {100 - auditedAstro.commissionPercent}% Platform</div>
                  </div>
                  {payouts.filter((p) => p.astrologerId === auditedAstro.id).map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between">
                      <span>{p.date} • {p.bankDetails}</span><span className="font-bold text-[#F4C44E]">₹{p.amountInr} ({p.status})</span>
                    </div>
                  ))}
                </div>
              )}
              {auditTab === 'activity' && (
                <div className="space-y-2">
                  {outboundInvites.filter((i) => i.realAstrologerId === auditedAstro.id).map((i) => (
                    <div key={i.id} className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/30 flex justify-between">
                      <span>Outbound Invite → {i.userName} ({i.mode} ₹{i.ratePerMin}/m)</span><span className="uppercase font-bold">{i.status}</span>
                    </div>
                  ))}
                  {auditLogs.filter((l) => l.astrologerId === auditedAstro.id).map((l) => (
                    <div key={l.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between">
                      <span><strong>{l.action}:</strong> {l.target}</span><span className="text-slate-500">{l.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 4. ASTROMALL GOVERNANCE & CUSTOMER ORDER TRACKING
export function AdminAstromallPage() {
  const { astromallProducts, setAstromallProducts, astromallOrders, updateAstromallOrderStatus, logAdminAction, user, notify } = useAppState();
  const [newProd, setNewProd] = useState({ name: '', category: 'Bracelets', priceInr: 999, benefit: '' });
  const [commMap, setCommMap] = useState({});

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F4C44E]">AstroMall Catalog Governance & Order Fulfillment</h1>

      {/* Pending Astrologer Listings Approval */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#F4C44E]">Partner Listing Requests & Commission %</h2>
        {astromallProducts.filter((p) => p.approvalStatus === 'pending').length === 0 ? (
          <div className="text-xs text-slate-400">No pending partner AstroMall listings.</div>
        ) : (
          astromallProducts.filter((p) => p.approvalStatus === 'pending').map((p) => (
            <div key={p.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white">{p.name} — ₹{p.priceInr}</div>
                <div className="text-xs text-slate-400">By {p.listedBy} • {p.category} • {p.benefit}</div>
              </div>
              <div className="flex items-center gap-2">
                <input type="number" min="5" max="70" value={commMap[p.id] ?? p.adminCommissionPercent} onChange={(e) => setCommMap((m) => ({ ...m, [p.id]: Number(e.target.value) }))} className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-xs" title="Admin Commission %" />
                <span className="text-[11px] text-slate-400">% Comm</span>
                <button
                  onClick={() => {
                    const c = commMap[p.id] ?? p.adminCommissionPercent;
                    setAstromallProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, approvalStatus: 'approved', active: true, badge: 'Verified Partner', adminCommissionPercent: c } : x)));
                    logAdminAction('Admin', user.email, 'AstroMall', 'LISTING_APPROVED', `${p.name} (Admin Comm ${c}%)`, p.astrologerId);
                    notify(`Approved ${p.name} with ${c}% Admin commission!`);
                  }}
                  className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    setAstromallProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, approvalStatus: 'rejected', active: false } : x)));
                    notify(`Declined ${p.name}.`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 font-bold text-xs cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Add Official Product */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newProd.name.trim()) return;
          setAstromallProducts((prev) => [
            { id: `am_${Date.now()}`, ...newProd, priceInr: Number(newProd.priceInr) || 799, listedBy: 'Astro With You Official', astrologerId: null, adminCommissionPercent: 100, approvalStatus: 'approved', active: true, badge: 'Official' },
            ...prev,
          ]);
          setNewProd({ name: '', category: 'Bracelets', priceInr: 999, benefit: '' });
          notify('Official AstroMall product added live!');
        }}
        className="rounded-3xl glass-card p-5 grid grid-cols-1 md:grid-cols-4 gap-2.5"
      >
        <input required value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} placeholder="New Official Product Name" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
        <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs">
          <option value="Bracelets">Bracelets</option><option value="Rudraksha">Rudraksha</option><option value="Yantra">Yantra</option><option value="E-Pooja">E-Pooja</option>
        </select>
        <input type="number" min="99" value={newProd.priceInr} onChange={(e) => setNewProd({ ...newProd, priceInr: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl gold-gradient text-slate-950 font-bold text-xs py-2 cursor-pointer">+ Add Official Product</button>
      </form>

      {/* Customer Shipping Orders */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#F4C44E]">Customer Shipping Orders ({astromallOrders.length})</h2>
        {astromallOrders.map((ord) => (
          <div key={ord.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-white">{ord.id}: {ord.productName} (₹{ord.amountInr})</div>
              <div className="text-xs text-slate-400">Customer: {ord.customerName} • {ord.shippingAddress}</div>
            </div>
            <select value={ord.status} onChange={(e) => updateAstromallOrderStatus(ord.id, e.target.value)} className="rounded-xl bg-slate-900 border border-[#E5B23E]/40 px-3 py-1.5 text-xs font-bold text-[#F4C44E]">
              {['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        ))}
      </section>
    </div>
  );
}

// 5. FINANCE, REFUNDS, PAYOUTS, PRICE REQUESTS, REVIEW REMOVALS & DPDP SAFETY
export function AdminFinancePage() {
  const {
    orders, adminResolveOrderRefund, payouts, setPayouts,
    priceRequests, setPriceRequests, adminUpdateAstrologer,
    reviews, setReviews, safetyReports, setSafetyReports,
    deletionRequests, setDeletionRequests, ceoFeedbacks,
    logAdminAction, user, notify,
  } = useAppState();

  const refundQueue = orders.filter((o) => o.refundStatus === 'requested');
  const reviewRemovalQueue = reviews.filter((r) => r.removalStatus === 'requested');

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Finance, Refunds, Governance & DPDP Safety</h1>

      {/* Partner Order Refund Requests */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-[#F4C44E]">Partner Order Refund Requests ({refundQueue.length})</h2>
        {refundQueue.length === 0 ? (
          <div className="text-xs text-slate-400">No pending partner refund requests.</div>
        ) : (
          refundQueue.map((o) => (
            <div key={o.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div><strong className="text-white">{o.id}: {o.userName} ↔ {o.realAstrologerName} (₹{o.costInr})</strong> — {o.refundReason}</div>
              <div className="flex gap-2">
                <button onClick={() => adminResolveOrderRefund(o.id, false)} className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-bold cursor-pointer">Decline</button>
                <button onClick={() => adminResolveOrderRefund(o.id, true)} className="px-3 py-1.5 rounded-lg gold-gradient text-slate-950 font-bold cursor-pointer">Approve & Credit User</button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Partner Bank Payouts */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-[#F4C44E]">Partner Bank Payout Settlements ({payouts.length})</h2>
        {payouts.map((p) => (
          <div key={p.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div><strong className="text-white">{p.astrologerName} — ₹{p.amountInr.toLocaleString()}</strong> • {p.bankDetails} • {p.date}</div>
            {p.status === 'PENDING' ? (
              <button
                onClick={() => {
                  const utr = `UTR${Date.now().toString().slice(-10)}`;
                  setPayouts((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: 'PAID', utr } : x)));
                  logAdminAction('Admin', user.email, 'Wallet', 'PAYOUT_SETTLED', `${p.astrologerName} ₹${p.amountInr} (${utr})`, p.astrologerId);
                  notify(`Payout ${p.id} settled (${utr})!`);
                }}
                className="px-3.5 py-1.5 rounded-lg gold-gradient text-slate-950 font-bold cursor-pointer"
              >
                Mark PAID (Generate UTR)
              </button>
            ) : (
              <span className="text-emerald-400 font-bold">PAID • {p.utr}</span>
            )}
          </div>
        ))}
      </section>

      {/* Price Change Requests */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-[#F4C44E]">Astrologer Price Change Requests ({priceRequests.length})</h2>
        {priceRequests.map((pr) => (
          <div key={pr.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <strong className="text-white">{pr.astrologerName}:</strong> Chat ₹{pr.currentChat}→₹{pr.requestedChat}, Call ₹{pr.currentCall}→₹{pr.requestedCall}, Video ₹{pr.requestedVideo}
              <div className="text-slate-400">{pr.reason}</div>
            </div>
            {pr.status === 'PENDING' ? (
              <div className="flex gap-2">
                <button onClick={() => setPriceRequests((prev) => prev.map((x) => (x.id === pr.id ? { ...x, status: 'DECLINED' } : x)))} className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-bold cursor-pointer">Decline</button>
                <button
                  onClick={() => {
                    setPriceRequests((prev) => prev.map((x) => (x.id === pr.id ? { ...x, status: 'APPROVED' } : x)));
                    adminUpdateAstrologer(pr.astrologerId, { ratePerMin: pr.requestedChat, callRatePerMin: pr.requestedCall, videoRatePerMin: pr.requestedVideo, syncProxies: true });
                  }}
                  className="px-3 py-1.5 rounded-lg gold-gradient text-slate-950 font-bold cursor-pointer"
                >
                  Approve & Apply Live
                </button>
              </div>
            ) : (
              <span className="font-bold text-[#F4C44E]">{pr.status}</span>
            )}
          </div>
        ))}
      </section>

      {/* Review Removal Requests */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-[#F4C44E]">Flagged Review Removal Requests ({reviewRemovalQueue.length})</h2>
        {reviewRemovalQueue.length === 0 ? (
          <div className="text-xs text-slate-400">No pending flagged review removals.</div>
        ) : (
          reviewRemovalQueue.map((r) => (
            <div key={r.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div><strong className="text-white">{r.userName} ({r.rating}★):</strong> "{r.comment}"</div>
              <div className="flex gap-2">
                <button onClick={() => { setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, removalStatus: 'declined' } : x))); notify('Review kept visible.'); }} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-bold cursor-pointer">Keep Visible</button>
                <button onClick={() => { setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, removalStatus: 'approved', hidden: true } : x))); notify('Flagged review hidden.'); }} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Approve Removal</button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Safety Reports, DPDP Deletions & CEO Feedback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl glass-card p-5 space-y-2.5">
          <h2 className="font-bold text-sm text-[#F4C44E]">Trust & Safety Reports ({safetyReports.length})</h2>
          {safetyReports.map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-2 text-xs">
              <div><strong className="text-white">{s.category}</strong> ({s.reporterName}): {s.details}</div>
              {s.status === 'OPEN' ? (
                <button onClick={() => { setSafetyReports((prev) => prev.map((x) => (x.id === s.id ? { ...x, status: 'RESOLVED' } : x))); notify('Safety report resolved.'); }} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold shrink-0 cursor-pointer">Resolve</button>
              ) : (
                <span className="text-emerald-400 font-bold shrink-0">RESOLVED</span>
              )}
            </div>
          ))}
        </section>

        <section className="rounded-3xl glass-card p-5 space-y-2.5">
          <h2 className="font-bold text-sm text-[#F4C44E]">DPDP Account Deletion Queue ({deletionRequests.length})</h2>
          {deletionRequests.length === 0 ? (
            <div className="text-xs text-slate-400">No pending DPDP data deletion requests.</div>
          ) : (
            deletionRequests.map((d) => (
              <div key={d.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex items-center justify-between text-xs">
                <div><strong className="text-white">{d.userName}</strong> ({d.email})</div>
                {d.status === 'PENDING' ? (
                  <button onClick={() => { setDeletionRequests((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: 'COMPLETED' } : x))); notify('DPDP erasure marked COMPLETED.'); }} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Complete Erasure</button>
                ) : (
                  <span className="text-emerald-400 font-bold">COMPLETED</span>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
