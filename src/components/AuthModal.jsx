import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Smartphone, Sparkles, X, Lock, User, Briefcase } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG } from '../config/appConfig';
import { getSupabaseClient } from '../services/supabaseClient';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, switchRoleDemo, notify } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (APP_CONFIG.demoMode) {
      if (APP_CONFIG.demoAdminEmails.includes(cleanEmail) && password === APP_CONFIG.demoAdminPassword) {
        switchRoleDemo('admin', cleanEmail);
      } else if (cleanEmail.includes('acharya') || cleanEmail.includes('astro')) {
        switchRoleDemo('astrologer', cleanEmail);
      } else {
        switchRoleDemo('user', cleanEmail || 'aarav@astrowithyou.com');
      }
      return;
    }

    setLoading(true);
    try {
      const sb = getSupabaseClient();
      const { error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) throw error;
      notify('Signed in via Unified Supabase Auth — Android & Web synced!');
      setAuthModalOpen(false);
    } catch (err) {
      notify(err.message || 'Sign-in failed', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    if (APP_CONFIG.demoMode) {
      switchRoleDemo('user');
      return;
    }
    const sb = getSupabaseClient();
    await sb?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.94, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl glass-card p-6 border border-[#E5B23E]/30 shadow-2xl relative"
        >
          <button
            onClick={() => setAuthModalOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/70 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-2xl gold-gradient flex items-center justify-center text-slate-950">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4C44E]">Unified Account Access</h2>
              <p className="text-xs text-slate-400">Same login & wallet across Web and Android App</p>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-300">
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>Netflix-style sync: Your balance, Kundlis, chats & AstroMall orders follow you across phone, tablet & PC.</span>
          </div>

          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-[#E5B23E] px-3.5 py-2.5 text-sm outline-none"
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
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-[#E5B23E] px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Continue to Astro With You'}
            </button>
          </form>

          <button
            onClick={handleGoogleOAuth}
            className="mt-3 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-slate-100 cursor-pointer"
          >
            Continue with Google (Shared Supabase OAuth)
          </button>

          {APP_CONFIG.demoMode && (
            <div className="mt-5 pt-4 border-t border-slate-800">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2.5 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F4C44E]" /> Instant Portal Preview (Demo Mode)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => switchRoleDemo('user')}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#F4C44E]" /> User
                </button>
                <button
                  onClick={() => switchRoleDemo('astrologer')}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 text-indigo-400" /> Partner
                </button>
                <button
                  onClick={() => switchRoleDemo('admin')}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-emerald-400" /> Admin
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
