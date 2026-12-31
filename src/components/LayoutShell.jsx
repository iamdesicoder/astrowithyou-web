import React, { useState } from 'react';
import {
  Home, Users, Radio, Sparkles, ShoppingBag, Wallet, MessageSquareHeart, Send,
  History, Settings, LayoutDashboard, FileCheck2, Shield, Eye, Smartphone,
  LogIn, Bell, Sun, Moon, Globe, PhoneCall, Coins,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG } from '../config/appConfig';
import { LANGUAGES, tr } from '../i18n/translations';

export default function LayoutShell({ children }) {
  const {
    user, activeTab, setActiveTab, walletBalance, paidBalance, bonusBalance,
    syncStatus, setAuthModalOpen, outboundInvites, appLanguage, setAppLanguage,
    darkMode, setDarkMode, activeSession, setActiveSession, finishActiveConsultation,
    userNotices, setUserNotices, partnerNotices, setPartnerNotices,
    kycQueue, orders, priceRequests,
  } = useAppState();

  const [notifOpen, setNotifOpen] = useState(false);

  const pendingInvites = outboundInvites.filter((i) => i.status === 'pending').length;
  const unreadUserNotices = userNotices.filter((n) => !n.read).length;
  const unreadPartnerNotices = partnerNotices.filter((n) => !n.read).length;
  const pendingKycCount = kycQueue.filter((k) => k.status === 'pending').length;
  const pendingFinanceCount = orders.filter((o) => o.refundStatus === 'requested').length + priceRequests.filter((p) => p.status === 'PENDING').length;

  const userNav = [
    { id: 'home', label: tr(appLanguage, 'home'), icon: Home },
    { id: 'astrologers', label: tr(appLanguage, 'consult'), icon: Users },
    { id: 'live', label: tr(appLanguage, 'live'), icon: Radio },
    { id: 'kundli', label: tr(appLanguage, 'kundli'), icon: Sparkles },
    { id: 'astromall', label: tr(appLanguage, 'astromall'), icon: ShoppingBag },
    { id: 'assistant', label: tr(appLanguage, 'assistant'), icon: MessageSquareHeart },
    { id: 'invites', label: tr(appLanguage, 'invites'), icon: Send, badge: pendingInvites },
    { id: 'wallet', label: tr(appLanguage, 'wallet'), icon: Wallet },
    { id: 'history', label: tr(appLanguage, 'history'), icon: History },
    { id: 'profile', label: tr(appLanguage, 'profile'), icon: Settings },
  ];

  const partnerNav = [
    { id: 'partner_home', label: 'Home Desk', icon: LayoutDashboard },
    { id: 'partner_orders', label: 'Orders', icon: History },
    { id: 'partner_wallet', label: 'Wallet', icon: Wallet },
    { id: 'partner_notices', label: 'Notices', icon: Bell, badge: unreadPartnerNotices },
    { id: 'partner_profile', label: 'Profile & KYC', icon: Settings },
  ];

  const adminNav = [
    { id: 'admin_kyc', label: 'KYC Queue', icon: FileCheck2, badge: pendingKycCount },
    { id: 'admin_transparency', label: 'Transparency Hub', icon: Eye },
    { id: 'admin_astrologers', label: 'Astrologers & Proxies', icon: Shield },
    { id: 'admin_astromall', label: 'AstroMall & Orders', icon: ShoppingBag },
    { id: 'admin_finance', label: 'Finance & Safety', icon: Coins, badge: pendingFinanceCount },
  ];

  const navItems = user.role === 'admin' ? adminNav : user.role === 'astrologer' ? partnerNav : userNav;
  const mobileDock = navItems.slice(0, 5);
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="min-h-screen cosmic-bg flex flex-col md:flex-row">
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#070C18]/95 backdrop-blur-xl sticky top-0 h-screen z-30 text-slate-100">
        <div className="p-4 lg:px-5 flex items-center gap-3 border-b border-slate-800/70">
          <div className="w-10 h-10 rounded-2xl gold-gradient flex items-center justify-center text-slate-950 font-bold shrink-0">
            ✦
          </div>
          <div className="hidden lg:block min-w-0">
            <div className="font-display text-sm font-bold text-[#F4C44E] truncate">{APP_CONFIG.appName}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              {user.role === 'admin' ? 'Admin Control Panel' : user.role === 'astrologer' ? 'Partner Portal' : 'Unified Web + App'}
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-2.5 lg:p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                className={`w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active ? 'gold-gradient text-slate-950 font-bold shadow-md' : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline truncate">{item.label}</span>
                {item.badge > 0 && (
                  <span className="lg:ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/70 space-y-2">
          <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300">
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{syncStatus}</span>
          </div>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="w-full flex items-center justify-center lg:justify-start gap-2.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#F4C44E]" />
            <span className="hidden lg:inline truncate">{user.name} • Switch</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Persistent Minimized Live Consultation Resume Bar */}
        {activeSession && activeSession.minimized && (
          <div className="sticky top-0 z-40 px-4 py-2 bg-emerald-600 text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold shadow-lg">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 animate-pulse" />
              <span>Ongoing {activeSession.mode.toUpperCase()} with {activeSession.displayedAstrologer.name} • {fmt(activeSession.elapsedSec)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setActiveSession((s) => (s ? { ...s, minimized: false } : null))} className="px-3 py-1 rounded-lg bg-white text-emerald-900 font-bold cursor-pointer">
                RESUME
              </button>
              <button onClick={() => finishActiveConsultation(5, '')} className="px-3 py-1 rounded-lg bg-rose-600 text-white cursor-pointer">
                Finish
              </button>
            </div>
          </div>
        )}

        {/* Top Sticky Header */}
        <header className="sticky top-0 z-20 px-4 sm:px-6 py-3 bg-[#0B1120]/90 backdrop-blur-xl border-b border-slate-800/80 flex items-center justify-between gap-2 text-slate-100">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-8 h-8 rounded-xl gold-gradient flex items-center justify-center text-slate-950 font-bold text-sm">✦</div>
            <div className="font-display text-sm font-bold text-[#F4C44E]">{APP_CONFIG.appName}</div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{APP_CONFIG.version} • Full User, Partner & Admin Parity</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 6-Language Switcher */}
            <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs">
              <Globe className="w-3.5 h-3.5 text-[#F4C44E]" />
              <select
                value={appLanguage}
                onChange={(e) => setAppLanguage(e.target.value)}
                className="bg-transparent text-xs outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white">{l.label}</option>
                ))}
              </select>
            </div>

            {/* Dark/Light Toggle */}
            <button
              onClick={() => setDarkMode((d) => !d)}
              title="Toggle Light / Dark Mode"
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#F4C44E]" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
            </button>

            {/* User Notifications Bell */}
            {user.role === 'user' && (
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5 text-[#F4C44E]" />
                  {unreadUserNotices > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-bold flex items-center justify-center text-white">
                      {unreadUserNotices}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#090F1E] border border-[#E5B23E]/35 shadow-2xl p-3 space-y-2 z-50">
                    <div className="flex items-center justify-between text-xs font-bold text-[#F4C44E]">
                      <span>Notifications</span>
                      <button
                        onClick={() => setUserNotices((prev) => prev.map((n) => ({ ...n, read: true })))}
                        className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    {userNotices.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          setUserNotices((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                          if (n.targetTab) setActiveTab(n.targetTab);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs cursor-pointer ${n.read ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-900 border-[#E5B23E]/40 text-white'}`}
                      >
                        <div className="font-bold">{n.title}</div>
                        <div className="text-[11px] opacity-80 mt-0.5">{n.body}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wallet Pill */}
            {user.role === 'user' && (
              <button
                onClick={() => setActiveTab('wallet')}
                title={`Paid: ₹${paidBalance} | Bonus: ₹${bonusBalance}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5B23E]/15 border border-[#E5B23E]/40 text-[#FAD97E] text-xs font-bold cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" /> ₹{walletBalance}
              </button>
            )}

            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 cursor-pointer"
            >
              {user.role === 'user' ? 'Switch Portal' : `${user.role.toUpperCase()} Portal`}
            </button>
          </div>
        </header>

        {/* Mobile Extra Tabs Strip for User */}
        {user.role === 'user' && (
          <div className="md:hidden flex items-center gap-2 overflow-x-auto px-4 py-2 bg-[#080D1B] border-b border-slate-800/70">
            {userNav.slice(5).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                  activeTab === item.id ? 'gold-gradient text-slate-950 border-transparent' : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {item.label} {item.badge > 0 ? `(${item.badge})` : ''}
              </button>
            ))}
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-slate-800/70 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>{APP_CONFIG.copyrightText} • {APP_CONFIG.locationLabel}</div>
          <div className="flex items-center gap-4">
            <span>Support: {APP_CONFIG.supportPhone}</span>
            <button onClick={() => setAuthModalOpen(true)} className="hover:text-[#F4C44E] cursor-pointer">
              Partner & Staff Access
            </button>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Dock */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#070C18]/95 backdrop-blur-xl border-t border-slate-800 px-2 pt-2 safe-pb flex items-center justify-around">
        {mobileDock.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer ${active ? 'text-[#F4C44E]' : 'text-slate-400'}`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
