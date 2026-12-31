import React, { useState } from 'react';
import { Sparkles, X, CheckCircle2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { INDIAN_CITIES } from '../data/mockData';
import { ZODIAC_AVATARS } from '../config/appConfig';

export default function OnboardingModal() {
  const { onboardingOpen, setOnboardingOpen, user, setUser, setBirthProfiles, astrologers, startConsultation, notify } = useAppState();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: user.name || 'Aarav Verma',
    gender: 'Male',
    dob: '1999-09-07',
    tob: '14:45',
    city: 'New Delhi',
    zodiacAvatar: user.zodiacAvatar || '♍ Virgo',
  });

  if (!onboardingOpen) return null;

  const finish = () => {
    setUser((u) => ({ ...u, name: form.name, zodiacAvatar: form.zodiacAvatar, onboardingComplete: true, freeTrialUsed: false }));
    setBirthProfiles((prev) => [{ id: `bp_${Date.now()}`, ...form }, ...prev]);
    setOnboardingOpen(false);
    setStep(1);
    notify('5-Step Birth Onboarding complete! Claim your FREE 3-Min First Chat now.');
    const online = astrologers.filter((a) => a.status === 'online' && !a.suspended);
    if (online.length > 0) {
      const randomAstro = online[Math.floor(Math.random() * online.length)];
      startConsultation(randomAstro, 'chat');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl glass-card p-6 border border-[#E5B23E]/40 space-y-4 relative">
        <button onClick={() => setOnboardingOpen(false)} className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-[#F4C44E] font-display font-bold text-lg">
          <Sparkles className="w-5 h-5" /> Birth Onboarding (Step {step}/5)
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full gold-gradient transition-all" style={{ width: `${step * 20}%` }} />
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <label className="text-xs text-slate-300 block">1. What is your Full Name?</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm" />
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <label className="text-xs text-slate-300 block">2. Select Gender</label>
            <div className="grid grid-cols-3 gap-2">
              {['Male', 'Female', 'Other'].map((g) => (
                <button key={g} onClick={() => setForm({ ...form, gender: g })} className={`py-2.5 rounded-xl text-xs font-bold cursor-pointer ${form.gender === g ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-300'}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-3">
            <label className="text-xs text-slate-300 block">3. Date & Time of Birth</label>
            <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm" />
            <input type="time" value={form.tob} onChange={(e) => setForm({ ...form, tob: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm" />
          </div>
        )}
        {step === 4 && (
          <div className="space-y-3">
            <label className="text-xs text-slate-300 block">4. Birth City (For Exact Lagna Coordinates)</label>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm">
              {INDIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}, {c.state}</option>)}
            </select>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-3">
            <label className="text-xs text-slate-300 block">5. Choose Your Zodiac Avatar</label>
            <div className="grid grid-cols-3 gap-2">
              {ZODIAC_AVATARS.map((z) => (
                <button key={z} onClick={() => setForm({ ...form, zodiacAvatar: z })} className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${form.zodiacAvatar === z ? 'gold-gradient text-slate-950 font-bold' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
                  {z}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <button disabled={step === 1} onClick={() => setStep((s) => s - 1)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 disabled:opacity-40 cursor-pointer">
            Back
          </button>
          {step < 5 ? (
            <button onClick={() => setStep((s) => s + 1)} className="px-5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
              Next Step
            </button>
          ) : (
            <button onClick={finish} className="px-5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
              <CheckCircle2 className="w-4 h-4" /> Finish & Start Free 3-Min Chat
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
