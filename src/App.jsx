import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HeartHandshake, Phone, X } from 'lucide-react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { ASSISTANT_CHAT_CONFIG } from './config/appConfig';
import LayoutShell from './components/LayoutShell';
import AuthModal from './components/AuthModal';
import ChatCallModal from './components/ChatCallModal';
import {
  HomePage,
  AstrologersPage,
  LiveDarbarPage,
  KundliPage,
  AstroMallPage,
  AssistantChatPage,
  OutboundInvitesPage,
  WalletPage,
  HistoryPage,
  ProfilePage,
} from './pages/UserPages';
import {
  PartnerDashboardPage,
  PartnerInvitesPage,
  PartnerProKundliPage,
  PartnerKycPage,
} from './pages/PartnerPages';
import {
  AdminOverviewPage,
  AdminKycPage,
  AdminTransparencyPage,
  AdminProxyPage,
} from './pages/AdminPages';

function MainRouter() {
  const { activeTab, user, toast, crisisModal, setCrisisModal } = useAppState();
  const [specialtyFilter, setSpecialtyFilter] = useState('All');

  const renderPage = () => {
    if (user.role === 'admin') {
      switch (activeTab) {
        case 'admin_kyc':
          return <AdminKycPage />;
        case 'admin_transparency':
          return <AdminTransparencyPage />;
        case 'admin_proxy':
          return <AdminProxyPage />;
        default:
          return <AdminOverviewPage />;
      }
    }

    if (user.role === 'astrologer') {
      switch (activeTab) {
        case 'partner_invites':
          return <PartnerInvitesPage />;
        case 'partner_assistant':
          return <AssistantChatPage role="astrologer" />;
        case 'partner_kundli':
          return <PartnerProKundliPage />;
        case 'partner_kyc':
          return <PartnerKycPage />;
        default:
          return <PartnerDashboardPage />;
      }
    }

    switch (activeTab) {
      case 'astrologers':
        return <AstrologersPage initialFilter={specialtyFilter} onClearFilter={() => setSpecialtyFilter('All')} />;
      case 'live':
        return <LiveDarbarPage />;
      case 'kundli':
        return <KundliPage />;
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
        return <ProfilePage />;
      default:
        return <HomePage onSelectSpecialty={(f) => setSpecialtyFilter(f)} />;
    }
  };

  return (
    <>
      <LayoutShell>{renderPage()}</LayoutShell>
      <AuthModal />
      <ChatCallModal />

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className={`fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 max-w-md px-4 py-3 rounded-2xl shadow-2xl border text-xs sm:text-sm font-semibold ${
              toast.tone === 'danger'
                ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
                : 'bg-[#0F172A]/95 border-[#E5B23E]/50 text-[#FAD97E]'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verified 24x7 India Crisis Helpline Modal */}
      <AnimatePresence>
        {crisisModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-3xl glass-card p-6 border border-rose-500/40 space-y-4 relative">
              <button
                onClick={() => setCrisisModal(false)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5 text-rose-300">
                <HeartHandshake className="w-6 h-6" />
                <h2 className="font-display text-lg font-bold">You Are Not Alone — 24×7 Support</h2>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                If you are feeling overwhelmed or unsafe, please connect immediately with a trained counselor via these free, verified Indian helplines:
              </p>
              <div className="space-y-2.5">
                {ASSISTANT_CHAT_CONFIG.helplines.map((h) => (
                  <a
                    key={h.phone}
                    href={`tel:${h.phone}`}
                    className="block p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 hover:border-rose-400/50 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-white">{h.name}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-sm">
                        <Phone className="w-3.5 h-3.5" /> {h.phone}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {h.availability} {h.alternatePhone ? `• Alt: ${h.alternatePhone}` : ''}
                    </div>
                  </a>
                ))}
              </div>
              <button
                onClick={() => setCrisisModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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
