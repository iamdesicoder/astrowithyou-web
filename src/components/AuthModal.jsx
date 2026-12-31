import React, { useState } from 'react';
import { ShieldCheck, Smartphone, Sparkles, X, Lock, User, Briefcase, RotateCcw } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG } from '../config/appConfig';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, switchRole, astrologers, resetDemoData, setOnboardingOpen, notify } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dpdpAgreed, setDpdpAgreed] = useState(true);
  const [showStaffPanel, setShowStaffPanel] = useState(false);

  if (!authModalOpen) return null;

  const realAstros = astrologers.filter((a) => !a.isProxy);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!dpdpAgreed) return notify('Please accept 18+ & India DPDP Privacy Consent to continue.', 'danger');
    const clean = email.trim().toLowerCase();
    if (APP_CONFIG.demoAdminEmails.includes(clean) && password === APP_CONFIG.demoAdminPassword) {
      switchRole('admin', clean);
    } else if (clean.includes('acharya') || clean.includes('astro') || clean.includes('tara') || clean.includes('rudra')) {
      const matched = realAstros.find((a) => a.email.toLowerCase() === clean) || realAstros[0];
      switchRole('astrologer', clean, matched.id);
    } else {
      switchRole('user', clean || 'aarav@astrowithyou.com');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl glass-card p-6 border border-[#E5B23E]/35 shadow-2xl relative space-y-4">
        <button onClick={() => setAuthModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl gold-gradient flex items-center justify-center text-slate-950">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Unified Account & Portal Switcher</h2>
            <p className="text-xs text-slate-400">Same account, wallet & transcripts across Web & Android</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@astrowithyou.com"
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-[#E5B23E]"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-[#E5B23E]"
            />
          </div>
          <label className="flex items-start gap-2 text-[11px] text-slate-300 cursor-pointer">
            <input type="checkbox" checked={dpdpAgreed} onChange={(e) => setDpdpAgreed(e.target.checked)} className="mt-0.5 accent-[#E5B23E]" />
            <span>I confirm I am 18+ and agree to Astro With You Terms & India DPDP Act 2023 Data Policy.</span>
          </label>
          <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm cursor-pointer">
            Sign In / Continue
          </button>
        </form>

        {/* Instant 1-Click Portal Switcher */}
        <div className="pt-3 border-t border-slate-800 space-y-2.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F4C44E]" /> Instant Portal Preview (Demo Mode)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => switchRole('user')} className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
              <User className="w-4 h-4 text-[#F4C44E]" /> User Portal
            </button>
            <button onClick={() => { setAuthModalOpen(false); setOnboardingOpen(true); }} className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
              <Smartphone className="w-4 h-4 text-emerald-400" /> 5-Step Onboarding
            </button>
          </div>
          <div className="space-y-1.5">
            <div className="text-[10px] uppercase text-slate-500 font-semibold">Astrologer Partner Portals</div>
            <div className="grid grid-cols-2 gap-1.5">
              {realAstros.slice(0, 4).map((a) => (
                <button
                  key={a.id}
                  onClick={() => switchRole('astrologer', a.email, a.id)}
                  className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold flex items-center gap-1.5 truncate cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">{a.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Discreet Authorized Staff Access (mirrors Flutter Login Settings) */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <button onClick={() => setShowStaffPanel((v) => !v)} className="text-[11px] text-slate-400 hover:text-[#F4C44E] flex items-center gap-1 cursor-pointer">
              <Lock className="w-3 h-3" /> Authorized Staff Portal (Admin)
            </button>
            <button onClick={resetDemoData} className="text-[11px] text-rose-400 hover:underline flex items-center gap-1 cursor-pointer">
              <RotateCcw className="w-3 h-3" /> Reset Demo Data
            </button>
          </div>

          {showStaffPanel && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
              <div className="text-[11px] text-emerald-300">
                Admin access is never persisted across page reloads for security. Demo credentials: <code>admin@astrowithyou.com</code> / <code>admin123</code>
              </div>
              <button onClick={() => switchRole('admin')} className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer">
                Unlock Admin Control & Transparency Panel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
