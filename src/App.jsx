import React, { useState } from 'react';
import { HeartHandshake, Phone, X } from 'lucide-react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { ASSISTANT_CHAT_CONFIG } from './config/appConfig';
import LayoutShell from './components/LayoutShell';
import AuthModal from './components/AuthModal';
import OnboardingModal from './components/OnboardingModal';
import ChatCallModal from './components/ChatCallModal';
import ProKundliModal from './components/ProKundliModal';
import UserAstrologerProfileModal from './components/UserAstrologerProfileModal';
import {
  HomePage,
  AstrologersPage,
  LiveDarbarPage,
  KundliPage,
  AstroMallPage,
  AssistantChatPage,
  OutboundInvitesPage,
} from './pages/UserPages';
import { WalletPage, HistoryPage, ProfilePage } from './pages/UserAccountPages';
import {
  PartnerHomePage,
  PartnerOrdersPage,
  PartnerWalletPage,
  PartnerNoticesPage,
  PartnerProfilePage,
} from './pages/PartnerPages';
import {
  AdminKycPage,
  AdminTransparencyPage,
  AdminAstrologersPage,
  AdminAstromallPage,
  AdminFinancePage,
} from './pages/AdminPages';

function MainRouter() {
  const { activeTab, setActiveTab, user, toast, crisisModal, setCrisisModal } = useAppState();
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [kundliTab, setKundliTab] = useState('janam');

  const openKundliTab = (tab) => {
    setKundliTab(tab);
    setActiveTab('kundli');
  };

  const renderPage = () => {
    if (user.role === 'admin') {
      switch (activeTab) {
        case 'admin_transparency':
          return <AdminTransparencyPage />;
        case 'admin_astrologers':
          return <AdminAstrologersPage />;
        case 'admin_astromall':
          return <AdminAstromallPage />;
        case 'admin_finance':
          return <AdminFinancePage />;
        default:
          return <AdminKycPage />;
      }
    }

    if (user.role === 'astrologer') {
      switch (activeTab) {
        case 'partner_orders':
          return <PartnerOrdersPage />;
        case 'partner_wallet':
          return <PartnerWalletPage />;
        case 'partner_notices':
          return <PartnerNoticesPage />;
        case 'partner_profile':
          return <PartnerProfilePage />;
        case 'partner_assistant':
          return <AssistantChatPage role="astrologer" />;
        default:
          return <PartnerHomePage />;
      }
    }

    switch (activeTab) {
      case 'astrologers':
        return <AstrologersPage initialFilter={specialtyFilter} onClearFilter={() => setSpecialtyFilter('All')} />;
      case 'live':
        return <LiveDarbarPage />;
      case 'kundli':
        return <KundliPage key={kundliTab} initialTab={kundliTab} />;
      case 'astromall':
        return <AstroMallPage />;
      case 'assistant':
        return <AssistantChatPage role="user" />;
      case 'invites':
        return <OutboundInvitesPage />;
      case 'wallet':
        return <WalletPage />;
      case 'history':
        return <HistoryPage />;
      case 'profile':
        return <ProfilePage onSelectSpecialty={(f) => setSpecialtyFilter(f)} />;
      default:
        return <HomePage onSelectSpecialty={(f) => setSpecialtyFilter(f)} onOpenKundliTab={openKundliTab} />;
    }
  };

  return (
    <>
      <LayoutShell>{renderPage()}</LayoutShell>
      <AuthModal />
      <OnboardingModal />
      <ChatCallModal />
      <ProKundliModal />
      <UserAstrologerProfileModal />

      {/* Global Toast */}
      {toast && (
        <div
          key={toast.id}
          className={`fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 max-w-md px-4 py-3 rounded-2xl shadow-2xl border text-xs sm:text-sm font-semibold ${
            toast.tone === 'danger'
              ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
              : 'bg-[#0F172A]/95 border-[#E5B23E]/50 text-[#FAD97E]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Verified 24x7 India Crisis Helpline Modal */}
      {crisisModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl glass-card p-6 border border-rose-500/40 space-y-4 relative">
            <button onClick={() => setCrisisModal(false)} className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 text-rose-300">
              <HeartHandshake className="w-6 h-6" />
              <h2 className="font-display text-lg font-bold">You Are Not Alone — 24×7 Support</h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Please reach out immediately to a trained counselor via these verified, free 24×7 Indian helplines:
            </p>
            <div className="space-y-2.5">
              {ASSISTANT_CHAT_CONFIG.helplines.map((h) => (
                <a key={h.phone} href={`tel:${h.phone}`} className="block p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 hover:border-rose-400/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{h.name}</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-sm"><Phone className="w-3.5 h-3.5" /> {h.phone}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{h.availability} {h.alternatePhone ? `• Alt: ${h.alternatePhone}` : ''}</div>
                </a>
              ))}
            </div>
            <button onClick={() => setCrisisModal(false)} className="w-full py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer">Close</button>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <MainRouter />
    </AppStateProvider>
  );
}
