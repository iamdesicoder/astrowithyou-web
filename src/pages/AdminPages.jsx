import React, { useState } from 'react';
import {
  Shield,
  FileCheck2,
  Eye,
  CheckCircle2,
  XCircle,
  Users,
  Search,
  Plus,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export function AdminOverviewPage() {
  const { astrologers, kycQueue, auditLogs, proxyLinks, setActiveTab } = useAppState();
  const pendingKyc = kycQueue.filter((k) => k.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Admin Command & Transparency Overview</h1>
        <p className="text-xs text-slate-400">Real-time visibility across Android App & Web Portal — KYC, Chats, Audits & Proxy Routing</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button onClick={() => setActiveTab('admin_kyc')} className="text-left p-4 rounded-2xl glass-card glass-card-hover cursor-pointer">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><FileCheck2 className="w-3.5 h-3.5 text-amber-400" /> Pending KYC</div>
          <div className="text-2xl font-bold text-amber-300 mt-1">{pendingKyc}</div>
        </button>
        <div className="p-4 rounded-2xl glass-card">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#F4C44E]" /> Active Astrologers</div>
          <div className="text-2xl font-bold text-white mt-1">{astrologers.length}</div>
        </div>
        <button onClick={() => setActiveTab('admin_transparency')} className="text-left p-4 rounded-2xl glass-card glass-card-hover cursor-pointer">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Eye className="w-3.5 h-3.5 text-emerald-400" /> Audit Events</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{auditLogs.length}</div>
        </button>
        <button onClick={() => setActiveTab('admin_proxy')} className="text-left p-4 rounded-2xl glass-card glass-card-hover cursor-pointer">
          <div className="text-xs text-slate-400 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-indigo-400" /> Proxy Links</div>
          <div className="text-2xl font-bold text-indigo-300 mt-1">{proxyLinks.length}</div>
        </button>
      </div>

      <section className="rounded-3xl glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Latest Platform Audit Feed</h2>
          <button onClick={() => setActiveTab('admin_transparency')} className="text-xs text-[#F4C44E] hover:underline cursor-pointer">
            Open Full Transparency Hub
          </button>
        </div>
        <div className="space-y-2">
          {auditLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold mr-2">
                  {log.action}
                </span>
                <span className="text-xs font-semibold text-white">{log.target}</span>
                <div className="text-[11px] text-slate-400 mt-0.5">Actor: {log.actor} • {log.platform}</div>
              </div>
              <div className="text-xs text-slate-500">{log.time}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AdminKycPage() {
  const { kycQueue, reviewKyc } = useAppState();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Astrologer KYC & Video KYC Review Queue</h1>
        <p className="text-xs text-slate-400">Verify Aadhaar/PAN hashes, credentials & live Video KYC clips before partner activation</p>
      </div>

      <div className="space-y-3">
        {kycQueue.map((k) => (
          <div key={k.id} className="rounded-2xl glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base text-white">{k.applicantName}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-800 text-[#F4C44E]">
                  {k.id}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    k.status === 'approved'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : k.status === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {k.status}
                </span>
              </div>
              <div className="text-xs text-slate-300">
                {k.email} • {k.city} • {k.experienceYears} yrs • {k.specialties.join(', ')}
              </div>
              <div className="text-xs text-slate-400">
                ID Proof: {k.idProofType} • Video KYC: {k.videoKycRecorded ? 'Recorded & Verified' : 'Missing'} • Submitted {k.submittedAt}
              </div>
            </div>

            {k.status === 'pending' && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => reviewKyc(k.id, 'rejected')}
                  className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" /> Reject
                </button>
                <button
                  onClick={() => reviewKyc(k.id, 'approved')}
                  className="px-4 py-2 rounded-xl gold-gradient text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve Partner
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTransparencyPage() {
  const { chatHistory, assistantThreads, auditLogs } = useAppState();
  const [tab, setTab] = useState('audit');
  const [q, setQ] = useState('');

  const ql = q.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Admin Full Transparency Hub</h1>
          <p className="text-xs text-slate-400">Complete oversight of 1-on-1 consultations, Assistant Chat threads & security audit events</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter logs or chats..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs outline-none"
          />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'audit', label: `All Actions Feed (${auditLogs.length})` },
          { id: 'chats', label: `1-on-1 Chats & Calls (${chatHistory.length})` },
          { id: 'assistant', label: `Assistant Threads (${assistantThreads.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'audit' && (
        <div className="space-y-2.5">
          {auditLogs
            .filter((l) => !ql || `${l.actor} ${l.action} ${l.target}`.toLowerCase().includes(ql))
            .map((log) => (
              <div key={log.id} className="p-4 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold mr-2">
                    {log.action}
                  </span>
                  <span className="text-sm font-semibold text-white">{log.target}</span>
                  <div className="text-xs text-slate-400 mt-0.5">{log.actor} • {log.platform}</div>
                </div>
                <div className="text-xs text-slate-500">{log.time}</div>
              </div>
            ))}
        </div>
      )}

      {tab === 'chats' && (
        <div className="space-y-3">
          {chatHistory
            .filter((c) => !ql || `${c.astrologerName} ${c.userName}`.toLowerCase().includes(ql))
            .map((c) => (
              <div key={c.id} className="p-4 rounded-2xl glass-card space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-white">
                    {c.userName} ↔ {c.astrologerName} ({c.mode.toUpperCase()})
                  </div>
                  <div className="text-xs text-[#F4C44E] font-bold">₹{c.costInr} • {c.platform}</div>
                </div>
                <div className="space-y-1 bg-[#090F1E] p-3 rounded-xl border border-slate-800">
                  {(c.messages || []).map((m) => (
                    <div key={m.id} className="text-xs text-slate-300">
                      <span className="font-bold text-[#F4C44E] capitalize">{m.sender}: </span>
                      {m.text}
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {tab === 'assistant' && (
        <div className="space-y-3">
          {assistantThreads.map((t) => (
            <div key={t.id} className="p-4 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-sm font-bold text-white">
                <span>{t.userName} ↔ {t.astrologerName}</span>
                <span className="text-xs text-emerald-400">{t.userMessagesUsed}/{t.userMessagesCap} msgs • {t.expiresInDays}d left</span>
              </div>
              <div className="space-y-1 bg-[#090F1E] p-3 rounded-xl border border-slate-800">
                {t.messages.map((m) => (
                  <div key={m.id} className="text-xs text-slate-300">
                    <span className="font-bold text-[#F4C44E] capitalize">{m.senderRole}: </span>
                    {m.text}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminProxyPage() {
  const { proxyLinks, setProxyLinks, astrologers, notify } = useAppState();
  const [displayAstroId, setDisplayAstroId] = useState(astrologers[1]?.id || 'astro_2');
  const [operatorEmail, setOperatorEmail] = useState('acharya.vedansh@gmail.com');

  const handleAdd = (e) => {
    e.preventDefault();
    const astro = astrologers.find((a) => a.id === displayAstroId);
    if (!astro || !operatorEmail.trim()) return;
    setProxyLinks((prev) => [
      { displayAstroId: astro.id, displayName: astro.name, operatorEmail: operatorEmail.trim(), active: true },
      ...prev,
    ]);
    notify(`Stealth Proxy linked: ${astro.name} → ${operatorEmail.trim()}`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Stealth Proxy Astrologer Mapping</h1>
        <p className="text-xs text-slate-400">Admin-only routing table mapping showcase profiles silently to verified operator accounts</p>
      </div>

      <form onSubmit={handleAdd} className="rounded-3xl glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Display Profile</label>
          <select
            value={displayAstroId}
            onChange={(e) => setDisplayAstroId(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          >
            {astrologers.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.id})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Real Operator Email</label>
          <input
            type="email"
            value={operatorEmail}
            onChange={(e) => setOperatorEmail(e.target.value)}
            required
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          />
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Link Proxy Route
        </button>
      </form>

      <div className="space-y-2.5">
        {proxyLinks.map((p, idx) => (
          <div key={`${p.displayAstroId}_${idx}`} className="p-4 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-white">
                {p.displayName} <span className="text-slate-500">({p.displayAstroId})</span> → <span className="text-[#F4C44E]">{p.operatorEmail}</span>
              </div>
              <div className="text-xs text-slate-400">Silent consultation, wallet & review attribution</div>
            </div>
            <button
              onClick={() =>
                setProxyLinks((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, active: !item.active } : item))
                )
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                p.active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {p.active ? 'ACTIVE ROUTE' : 'PAUSED'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
