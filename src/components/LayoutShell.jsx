import React from 'react';
import { motion } from 'motion/react';
import {
  Home,
  Users,
  Radio,
  Sparkles,
  ShoppingBag,
  Wallet,
  MessageSquareHeart,
  Send,
  History,
  Settings,
  LayoutDashboard,
  FileCheck2,
  Shield,
  Eye,
  Smartphone,
  LogIn,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG } from '../config/appConfig';

export default function LayoutShell({ children }) {
  const { user, activeTab, setActiveTab, walletBalance, syncStatus, setAuthModalOpen, outboundInvites } = useAppState();

  const pendingInvites = outboundInvites.filter((i) => i.status === 'pending').length;

  const userNav = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'astrologers', label: 'Consult', icon: Users },
    { id: 'live', label: 'Live Darbar', icon: Radio },
    { id: 'kundli', label: 'Kundli', icon: Sparkles },
    { id: 'astromall', label: 'AstroMall', icon: ShoppingBag },
    { id: 'assistant', label: 'Assistant', icon: MessageSquareHeart },
    { id: 'invites', label: 'Invites', icon: Send, badge: pendingInvites },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'history', label: 'History', icon: History },
    { id: 'profile', label: 'Account', icon: Settings },
  ];

  const partnerNav = [
    { id: 'partner_dashboard', label: 'Desk', icon: LayoutDashboard },
    { id: 'partner_invites', label: 'Start Paid', icon: Send },
    { id: 'partner_assistant', label: 'Assistant', icon: MessageSquareHeart },
    { id: 'partner_kundli', label: 'Pro Kundli', icon: Sparkles },
    { id: 'partner_kyc', label: 'Video KYC', icon: FileCheck2 },
  ];

  const adminNav = [
    { id: 'admin_overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'admin_kyc', label: 'KYC Queue', icon: FileCheck2 },
    { id: 'admin_transparency', label: 'Transparency', icon: Eye },
    { id: 'admin_proxy', label: 'Proxy Map', icon: Shield },
  ];

  const navItems = user.role === 'admin' ? adminNav : user.role === 'astrologer' ? partnerNav : userNav;
  const mobileDock = navItems.slice(0, 5);

  return (
    <div className="min-h-screen cosmic-bg text-slate-100 flex flex-col md:flex-row">
      {/* Tablet (md) Compact Rail & Desktop (lg+) Full Sidebar */}
      <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#070C18]/90 backdrop-blur-xl sticky top-0 h-screen z-30">
        <div className="p-4 lg:px-5 flex items-center gap-3 border-b border-slate-800/70">
          <div className="w-10 h-10 rounded-2xl gold-gradient flex items-center justify-center text-slate-950 font-bold shrink-0 shadow-lg shadow-[#E5B23E]/20">
            ✦
          </div>
          <div className="hidden lg:block min-w-0">
            <div className="font-display text-sm font-bold text-[#F4C44E] truncate">{APP_CONFIG.appName}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              {user.role === 'admin' ? 'Admin Transparency' : user.role === 'astrologer' ? 'Partner Portal' : 'Unified Web + App'}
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
                className={`w-full relative flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active ? 'text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="desktopNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl gold-gradient shadow-md shadow-[#E5B23E]/20"
                  />
                )}
                <Icon className="w-4 h-4 relative z-10 shrink-0" />
                <span className="hidden lg:inline relative z-10 truncate">{item.label}</span>
                {item.badge > 0 && (
                  <span className="relative z-10 lg:ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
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
            className="w-full flex items-center justify-center lg:justify-start gap-2.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#F4C44E]" />
            <span className="hidden lg:inline truncate">{user.name} • Switch</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Sticky Top Bar (All Viewports) */}
        <header className="sticky top-0 z-20 px-4 sm:px-6 py-3 bg-[#0B1120]/85 backdrop-blur-xl border-b border-slate-800/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 md:hidden">
            <div className="w-8 h-8 rounded-xl gold-gradient flex items-center justify-center text-slate-950 font-bold text-sm">
              ✦
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#F4C44E] leading-tight">{APP_CONFIG.appName}</div>
              <div className="text-[10px] text-emerald-400">Web • Android Synced</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Connected to shared Supabase DB & Render Socket.IO</span>
          </div>

          <div className="flex items-center gap-2">
            {user.role === 'user' && (
              <button
                onClick={() => setActiveTab('wallet')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5B23E]/15 border border-[#E5B23E]/40 text-[#FAD97E] text-xs font-bold hover:bg-[#E5B23E]/25 transition cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" /> ₹{walletBalance}
              </button>
            )}
            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              {user.role === 'user' ? 'Portal / Login' : `${user.role.toUpperCase()} Mode`}
            </button>
          </div>
        </header>

        {/* Secondary Horizontal Pill Bar on Mobile for Extra Tabs */}
        {user.role === 'user' && (
          <div className="md:hidden flex items-center gap-2 overflow-x-auto px-4 py-2 bg-[#080D1B]/80 border-b border-slate-800/60">
            {userNav.slice(5).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  activeTab === item.id
                    ? 'gold-gradient text-slate-950 border-transparent'
                    : 'bg-slate-900 text-slate-300 border-slate-800'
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

        {/* Clean Footer with Discreet Admin Link */}
        <footer className="px-4 sm:px-6 lg:px-8 py-6 border-t border-slate-800/70 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>{APP_CONFIG.copyrightText} • {APP_CONFIG.locationLabel}</div>
          <div className="flex items-center gap-4">
            <span>Support: {APP_CONFIG.supportPhone}</span>
            <button onClick={() => setAuthModalOpen(true)} className="hover:text-[#F4C44E] transition cursor-pointer">
              Partner & Admin Access
            </button>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Dock (<md) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#070C18]/95 backdrop-blur-xl border-t border-slate-800/90 px-2 pt-2 safe-pb flex items-center justify-around">
        {mobileDock.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                active ? 'text-[#F4C44E]' : 'text-slate-400'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="mobileNavDot"
                  className="absolute -top-2 w-6 h-1 rounded-full gold-gradient"
                />
              )}
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
