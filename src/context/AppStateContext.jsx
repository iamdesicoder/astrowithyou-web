import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import {
  INITIAL_ASTROLOGERS,
  INITIAL_ASTROMALL_PRODUCTS,
  INITIAL_LIVE_ROOMS,
  INITIAL_ORDERS,
  INITIAL_ASTROMALL_ORDERS,
  INITIAL_ASSISTANT_THREADS,
  INITIAL_OUTBOUND_INVITES,
  INITIAL_INCOMING_REQUESTS,
  INITIAL_WAITLIST,
  INITIAL_REMEDIES,
  INITIAL_FOLLOWERS,
  INITIAL_PARTNER_OFFERS,
  INITIAL_REVIEWS,
  INITIAL_PARTNER_NOTICES,
  INITIAL_USER_NOTICES,
  INITIAL_KYC_QUEUE,
  INITIAL_PAYOUTS,
  INITIAL_PRICE_REQUESTS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_SAFETY_REPORTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_LIVE_AUDIT_MESSAGES,
} from '../data/mockData';
import { getSupabaseClient } from '../services/supabaseClient';
import { connectUnifiedSocket, disconnectUnifiedSocket } from '../services/socketClient';
import { apiClient, openRazorpayWebCheckout } from '../services/apiClient';
import { inspectMessageSafety } from '../services/safetyGuard';
import { generateUniquePseudonym } from '../services/pseudonymGenerator';

const AppStateContext = createContext(null);
const STORAGE_KEY = 'astrowithyou_web_v13_state';

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppStateProvider({ children }) {
  const saved = useMemo(() => loadSaved(), []);

  // Theme & 6-Language Localization
  const [appLanguage, setAppLanguage] = useState(saved?.appLanguage || 'en');
  const [darkMode, setDarkMode] = useState(saved?.darkMode ?? true);

  // User / Session Identity (Admin is never persisted across reloads just like Flutter app)
  const initialUser = saved?.user && saved.user.role !== 'admin'
    ? saved.user
    : {
        id: 'USR-4410',
        name: 'Aarav Verma',
        email: 'aarav@astrowithyou.com',
        phone: '+91 98110 22334',
        zodiacAvatar: '♍ Virgo',
        role: 'user', // 'user' | 'astrologer' | 'admin'
        astrologerId: 'astro_1',
        kycStatus: 'approved', // 'none' | 'pending' | 'approved' | 'rejected'
        freeTrialUsed: false,
        onboardingComplete: true,
        dpdpConsentGiven: true,
        billingState: 'Delhi',
        shippingAddress: 'House 42, Sector 11 Rohini, New Delhi - 110085',
        syncedDevices: ['Web Browser', 'Android App v11.7'],
      };

  const [user, setUser] = useState(initialUser);
  const [activeTab, setActiveTab] = useState(
    initialUser.role === 'astrologer' ? 'partner_home' : 'home'
  );

  // Zero-loophole separated Prepaid Wallet (Paid vs Promo Bonus)
  const [paidBalance, setPaidBalance] = useState(saved?.paidBalance ?? 450);
  const [bonusBalance, setBonusBalance] = useState(saved?.bonusBalance ?? 75);
  const walletBalance = paidBalance + bonusBalance;

  const [transactions, setTransactions] = useState(
    saved?.transactions || [
      { id: 'tx_1', title: 'Razorpay Recharge ₹500 (GST State: Delhi)', amount: 500, paidDelta: 500, bonusDelta: 75, type: 'credit', date: '30 Dec, 09:20 PM', channel: 'Android -> Web Sync' },
      { id: 'tx_2', title: 'Chat — Acharya Vedansh (10 min)', amount: -270, paidDelta: -270, bonusDelta: 0, type: 'debit', date: '30 Dec, 10:05 PM', channel: 'Unified Ledger' },
    ]
  );

  // Core Entities
  const [astrologers, setAstrologers] = useState(saved?.astrologers || INITIAL_ASTROLOGERS);
  const [astromallProducts, setAstromallProducts] = useState(saved?.astromallProducts || INITIAL_ASTROMALL_PRODUCTS);
  const [orders, setOrders] = useState(saved?.orders || INITIAL_ORDERS);
  const [astromallOrders, setAstromallOrders] = useState(saved?.astromallOrders || INITIAL_ASTROMALL_ORDERS);
  const [liveRooms, setLiveRooms] = useState(saved?.liveRooms || INITIAL_LIVE_ROOMS);
  const [liveAuditMessages, setLiveAuditMessages] = useState(saved?.liveAuditMessages || INITIAL_LIVE_AUDIT_MESSAGES);
  const [assistantThreads, setAssistantThreads] = useState(saved?.assistantThreads || INITIAL_ASSISTANT_THREADS);
  const [outboundInvites, setOutboundInvites] = useState(saved?.outboundInvites || INITIAL_OUTBOUND_INVITES);
  const [incomingRequests, setIncomingRequests] = useState(saved?.incomingRequests || INITIAL_INCOMING_REQUESTS);
  const [waitlist, setWaitlist] = useState(saved?.waitlist || INITIAL_WAITLIST);
  const [remedies, setRemedies] = useState(saved?.remedies || INITIAL_REMEDIES);
  const [followers, setFollowers] = useState(saved?.followers || INITIAL_FOLLOWERS);
  const [partnerOffers, setPartnerOffers] = useState(saved?.partnerOffers || INITIAL_PARTNER_OFFERS);
  const [offerHistory, setOfferHistory] = useState(
    saved?.offerHistory || [
      { id: 'oh_1', astrologerId: 'astro_1', title: 'Happy Hours — 20% Off', action: 'Deactivated', date: '29 Dec, 11:00 PM' },
    ]
  );
  const [reviews, setReviews] = useState(saved?.reviews || INITIAL_REVIEWS);
  const [partnerNotices, setPartnerNotices] = useState(saved?.partnerNotices || INITIAL_PARTNER_NOTICES);
  const [userNotices, setUserNotices] = useState(saved?.userNotices || INITIAL_USER_NOTICES);
  const [kycQueue, setKycQueue] = useState(saved?.kycQueue || INITIAL_KYC_QUEUE);
  const [payouts, setPayouts] = useState(saved?.payouts || INITIAL_PAYOUTS);
  const [priceRequests, setPriceRequests] = useState(saved?.priceRequests || INITIAL_PRICE_REQUESTS);
  const [supportTickets, setSupportTickets] = useState(saved?.supportTickets || INITIAL_SUPPORT_TICKETS);
  const [safetyReports, setSafetyReports] = useState(saved?.safetyReports || INITIAL_SAFETY_REPORTS);
  const [ceoFeedbacks, setCeoFeedbacks] = useState(
    saved?.ceoFeedbacks || [
      { id: 'ceo_1', astrologerName: 'Acharya Vedansh', rating: 5, message: 'The 14-tab Pro Kundli & Start Paid Session features are super helpful!', date: '30 Dec 2026' },
    ]
  );
  const [deletionRequests, setDeletionRequests] = useState(saved?.deletionRequests || []);
  const [consentRecords, setConsentRecords] = useState(
    saved?.consentRecords || [
      { id: 'c_1', userName: 'Aarav Verma', type: '18+ Age & India DPDP Act 2023 Consent', acceptedAt: '28 Dec 2026, 09:00 AM', version: 'v1.2' },
    ]
  );
  const [auditLogs, setAuditLogs] = useState(saved?.auditLogs || INITIAL_AUDIT_LOGS);

  // User Personal Collections
  const [birthProfiles, setBirthProfiles] = useState(
    saved?.birthProfiles || [
      { id: 'bp_1', name: 'Aarav Verma', gender: 'Male', dob: '1999-09-07', tob: '14:45', city: 'New Delhi' },
      { id: 'bp_2', name: 'Ananya Sharma', gender: 'Female', dob: '2001-06-07', tob: '10:30', city: 'New Delhi' },
    ]
  );
  const [followingIds, setFollowingIds] = useState(saved?.followingIds || ['astro_1', 'astro_2']);
  const [favoriteAstroIds, setFavoriteAstroIds] = useState(saved?.favoriteAstroIds || ['astro_1']);
  const [blockedAstroIds, setBlockedAstroIds] = useState(saved?.blockedAstroIds || []);
  const [completedTrainings, setCompletedTrainings] = useState(saved?.completedTrainings || ['tr_1']);
  const [loyaltySecondsMap, setLoyaltySecondsMap] = useState(saved?.loyaltySecondsMap || { 'USR-4410_astro_1': 1020 });
  const [partnerPrefs, setPartnerPrefs] = useState(saved?.partnerPrefs || { soundAlerts: true, vibration: true, whatsappDigest: false });

  // Active UI Modals & Session State
  const [activeSession, setActiveSession] = useState(null); // { id, displayedAstrologer, realAstrologer, mode, ratePerMin, freeTrial, isPartnerDesk, partnerSimMinutes, elapsedSec, messages, ringing, ringSec, minimized }
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [profileAstroId, setProfileAstroId] = useState(null);
  const [proKundliProfile, setProKundliProfile] = useState(null);
  const [auditAstroId, setAuditAstroId] = useState(null);
  const [crisisModal, setCrisisModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [syncStatus, setSyncStatus] = useState(APP_CONFIG.demoMode ? 'Synced (Demo Unified Store)' : 'Connecting to Supabase...');

  // Sync light/dark class on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add('dark');
      html.classList.remove('light-theme');
    } else {
      html.classList.remove('dark');
      html.classList.add('light-theme');
    }
  }, [darkMode]);

  const notify = useCallback((message, tone = 'gold') => {
    const id = Date.now() + Math.random();
    setToast({ message, tone, id });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

  const logAdminAction = useCallback((actorRole, actor, category, action, target, astrologerId = null) => {
    setAuditLogs((prev) => [
      {
        id: `aud_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        actorRole,
        actor,
        category,
        action,
        target,
        astrologerId,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        platform: 'Unified Web v13',
      },
      ...prev,
    ]);
  }, []);

  // Persist to localStorage (never persist admin role across reloads)
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          appLanguage,
          darkMode,
          user: user.role === 'admin' ? { ...user, role: 'user' } : user,
          paidBalance,
          bonusBalance,
          transactions,
          astrologers,
          astromallProducts,
          orders,
          astromallOrders,
          liveRooms,
          liveAuditMessages,
          assistantThreads,
          outboundInvites,
          incomingRequests,
          waitlist,
          remedies,
          followers,
          partnerOffers,
          offerHistory,
          reviews,
          partnerNotices,
          userNotices,
          kycQueue,
          payouts,
          priceRequests,
          supportTickets,
          safetyReports,
          ceoFeedbacks,
          deletionRequests,
          consentRecords,
          auditLogs: auditLogs.slice(0, 150),
          birthProfiles,
          followingIds,
          favoriteAstroIds,
          blockedAstroIds,
          completedTrainings,
          loyaltySecondsMap,
          partnerPrefs,
        })
      );
    } catch {
      // ignore storage quota
    }
  }, [
    appLanguage, darkMode, user, paidBalance, bonusBalance, transactions,
    astrologers, astromallProducts, orders, astromallOrders, liveRooms,
    liveAuditMessages, assistantThreads, outboundInvites, incomingRequests,
    waitlist, remedies, followers, partnerOffers, offerHistory, reviews,
    partnerNotices, userNotices, kycQueue, payouts, priceRequests,
    supportTickets, safetyReports, ceoFeedbacks, deletionRequests,
    consentRecords, auditLogs, birthProfiles, followingIds, favoriteAstroIds,
    blockedAstroIds, completedTrainings, loyaltySecondsMap, partnerPrefs,
  ]);

  // Live backend sync when VITE_DEMO_MODE=false
  useEffect(() => {
    if (APP_CONFIG.demoMode) return;
    const sb = getSupabaseClient();
    if (!sb) return;
    let mounted = true;
    (async () => {
      const { data } = await sb.auth.getSession();
      if (data?.session?.user && mounted) {
        try {
          const boot = await apiClient.syncBootstrap();
          if (boot?.walletBalance !== undefined) setPaidBalance(boot.walletBalance);
          setSyncStatus('Live Synced • Supabase + Render');
        } catch {
          setSyncStatus('Supabase Auth Ready');
        }
        await connectUnifiedSocket(data.session.user.id, user.role);
      }
    })();
    return () => {
      mounted = false;
      disconnectUnifiedSocket();
    };
  }, [user.role]);

  // Keyboard shortcut Ctrl+Shift+A for Discreet Admin Access
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAuthModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Background Active Consultation Timer (ticks even when minimized!)
  useEffect(() => {
    if (!activeSession) return;
    const timer = setInterval(() => {
      setActiveSession((prev) => {
        if (!prev) return null;
        if (prev.ringing) {
          if (prev.ringSec <= 1) {
            notify('Astrologer did not join within 60s — upfront hold automatically refunded.', 'danger');
            return null;
          }
          return { ...prev, ringSec: prev.ringSec - 1 };
        }
        return { ...prev, elapsedSec: prev.elapsedSec + 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSession?.id, activeSession?.ringing, notify]);

  // ---- HELPERS: Stealth Proxy Resolution, Effective Rates & Status ----
  const resolveRealAstrologer = useCallback(
    (astroOrId) => {
      const id = typeof astroOrId === 'string' ? astroOrId : astroOrId?.id;
      const found = astrologers.find((a) => a.id === id);
      if (!found) return astrologers[0];
      if (found.isProxy && found.linkedRealAstrologerId) {
        return astrologers.find((a) => a.id === found.linkedRealAstrologerId) || found;
      }
      return found;
    },
    [astrologers]
  );

  const hasPendingOutboundInvite = useCallback(
    (realAstroId) =>
      outboundInvites.some((i) => i.realAstrologerId === realAstroId && i.status === 'pending'),
    [outboundInvites]
  );

  const activeOfferForAstrologer = useCallback(
    (realAstroId) => partnerOffers.find((o) => o.astrologerId === realAstroId && o.active) || null,
    [partnerOffers]
  );

  const getEffectiveChannelRate = useCallback(
    (astro, mode = 'chat') => {
      const real = resolveRealAstrologer(astro);
      const base =
        mode === 'video' ? astro.videoRatePerMin : mode === 'call' ? astro.callRatePerMin : astro.ratePerMin;
      const offer = activeOfferForAstrologer(real.id);
      if (offer && offer.discountPercent > 0) {
        const discounted = Math.max(5, Math.round(base * (1 - offer.discountPercent / 100)));
        return { base, effective: discounted, discountPercent: offer.discountPercent, offerTitle: offer.title };
      }
      if (real.po5OfferEnabled && !user.freeTrialUsed && mode !== 'video') {
        return { base, effective: 5, discountPercent: Math.round((1 - 5 / base) * 100), offerTitle: 'PO@5 New-User Offer' };
      }
      return { base, effective: base, discountPercent: 0, offerTitle: '' };
    },
    [activeOfferForAstrologer, resolveRealAstrologer, user.freeTrialUsed]
  );

  const getEffectiveAstrologerStatus = useCallback(
    (astro) => {
      const real = resolveRealAstrologer(astro);
      if (astro.suspended || real.suspended) return 'suspended';
      if (real.quickDnd) return 'dnd';
      if (activeSession && activeSession.realAstrologer?.id === real.id) return 'busy';
      if (hasPendingOutboundInvite(real.id)) return 'busy_invite';
      return real.status;
    },
    [activeSession, hasPendingOutboundInvite, resolveRealAstrologer]
  );

  // ---- ROLE & AUTH ACTIONS ----
  const switchRole = useCallback(
    (role, customEmail = '', targetAstroId = 'astro_1') => {
      if (role === 'admin') {
        setUser((prev) => ({
          ...prev,
          id: 'ADMIN-1',
          name: 'Pramod Bhardwaj (Admin)',
          email: customEmail || APP_CONFIG.demoAdminEmails[0],
          role: 'admin',
        }));
        setActiveTab('admin_kyc');
        logAdminAction('Admin', customEmail || APP_CONFIG.demoAdminEmails[0], 'Auth', 'ADMIN_LOGIN', 'Opened Admin Control & Transparency Panel');
        notify('Authorized Staff Portal unlocked');
      } else if (role === 'astrologer') {
        const target = astrologers.find((a) => a.id === targetAstroId && !a.isProxy) || astrologers[0];
        setUser((prev) => ({
          ...prev,
          id: `PARTNER-${target.partnerCode}`,
          name: target.name,
          email: customEmail || target.email,
          phone: target.phone,
          role: 'astrologer',
          astrologerId: target.id,
          kycStatus: 'approved',
        }));
        setActiveTab('partner_home');
        logAdminAction('Astrologer', target.name, 'Auth', 'PARTNER_LOGIN', 'Signed into Astrologer Partner Portal', target.id);
        notify(`Signed in as Partner: ${target.name}`);
      } else {
        setUser((prev) => ({
          ...prev,
          id: 'USR-4410',
          name: prev.role === 'user' ? prev.name : 'Aarav Verma',
          email: customEmail || 'aarav@astrowithyou.com',
          phone: '+91 98110 22334',
          role: 'user',
        }));
        setActiveTab('home');
        notify('Signed in as User — Unified Wallet & History synced');
      }
      setAuthModalOpen(false);
    },
    [astrologers, logAdminAction, notify]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  }, []);

  // ---- USER WALLET & CONSULTATIONS ----
  const rechargeWallet = useCallback(
    (amountInr, bonusInr = 0, billingStateOverride = null) => {
      const stateUsed = billingStateOverride || user.billingState || 'Delhi';
      if (APP_CONFIG.demoMode) {
        setPaidBalance((b) => b + amountInr);
        if (bonusInr > 0) setBonusBalance((b) => b + bonusInr);
        setTransactions((prev) => [
          {
            id: `tx_${Date.now()}`,
            title: `Razorpay Verified Recharge ₹${amountInr}${bonusInr ? ` (+₹${bonusInr} Promo Bonus)` : ''} • GST: ${stateUsed}`,
            amount: amountInr + bonusInr,
            paidDelta: amountInr,
            bonusDelta: bonusInr,
            type: 'credit',
            date: 'Just now',
            channel: 'Web -> Android Sync',
          },
          ...prev,
        ]);
        logAdminAction('User', user.name, 'Wallet', 'WALLET_CREDIT_ATOMIC', `+₹${amountInr} Paid / +₹${bonusInr} Bonus (GST State: ${stateUsed})`);
        notify(`₹${amountInr} Paid${bonusInr ? ` + ₹${bonusInr} Bonus` : ''} added to Unified Wallet!`);
      } else {
        openRazorpayWebCheckout({
          amountInr,
          user,
          onSuccess: (res) => {
            setPaidBalance(res.newBalance ?? paidBalance + amountInr);
            notify(`Payment verified! ₹${amountInr} credited.`);
          },
          onFailure: (msg) => notify(msg, 'danger'),
        });
      }
    },
    [logAdminAction, notify, paidBalance, user]
  );

  const startConsultation = useCallback(
    (displayedAstro, mode = 'chat', options = {}) => {
      if (activeSession) {
        setActiveSession((s) => (s ? { ...s, minimized: false } : null));
        notify('Resumed your ongoing consultation.');
        return;
      }
      const realAstro = resolveRealAstrologer(displayedAstro);
      if (blockedAstroIds.includes(displayedAstro.id) || blockedAstroIds.includes(realAstro.id)) {
        notify('You have blocked this astrologer. Unblock from Privacy & Data settings first.', 'danger');
        return;
      }

      const { effective: rate } = getEffectiveChannelRate(displayedAstro, mode);
      const isPartnerDesk = Boolean(options.isPartnerDesk);
      const canFreeTrial = !isPartnerDesk && !user.freeTrialUsed && mode === 'chat' && !options.skipFreeTrial;

      if (!isPartnerDesk && !canFreeTrial && walletBalance < rate) {
        notify(`Minimum ₹${rate} needed in Wallet to start ${mode}. Please recharge.`, 'danger');
        setActiveTab('wallet');
        return;
      }

      const sessionObj = {
        id: `sess_${Date.now()}`,
        displayedAstrologer: displayedAstro,
        realAstrologer: realAstro,
        viaStealthProxy: Boolean(displayedAstro.isProxy),
        customerName: options.customerName || user.name,
        customerId: options.customerId || user.id,
        mode,
        ratePerMin: rate,
        freeTrial: canFreeTrial,
        isPartnerDesk,
        partnerSimLimitSec: isPartnerDesk ? 900 : null, // 15:00 Partner Desk timer matching v11.7
        ringing: !isPartnerDesk,
        ringSec: 60,
        elapsedSec: 0,
        minimized: false,
        maskedAttempts: 0,
        recommendedProducts: [],
        messages: [
          {
            id: 'sys_1',
            sender: 'system',
            text: canFreeTrial
              ? 'Connected! Your 3-minute FREE first consultation is live. Anti-Bypass Contact Guard is active.'
              : isPartnerDesk
                ? `Partner Consultation Desk live (15:00 session timer). Client: ${options.customerName || 'Aarav Verma'}.`
                : `Connected at ₹${rate}/min (1st-minute upfront hold active). Anti-Bypass Contact Guard is protecting this chat.`,
          },
          {
            id: 'ast_1',
            sender: 'astrologer',
            text: displayedAstro.defaultChatMessage || `Namaste! I am ${displayedAstro.name}. Please share your question or birth details.`,
          },
        ],
      };

      setActiveSession(sessionObj);
      logAdminAction(
        isPartnerDesk ? 'Astrologer' : 'User',
        isPartnerDesk ? realAstro.name : user.name,
        mode === 'chat' ? 'Chat' : 'Call',
        'SESSION_STARTED',
        `${mode.toUpperCase()} with ${displayedAstro.name}${displayedAstro.isProxy ? ` [Stealth Proxy → ${realAstro.name}]` : ''} at ₹${rate}/min`,
        realAstro.id
      );
    },
    [activeSession, blockedAstroIds, getEffectiveChannelRate, logAdminAction, notify, resolveRealAstrologer, user, walletBalance]
  );

  const acceptSessionRingNow = useCallback(() => {
    setActiveSession((prev) => (prev ? { ...prev, ringing: false } : null));
  }, []);

  const cancelRingingSession = useCallback(() => {
    setActiveSession(null);
    notify('Consultation cancelled before join — ₹0 charged (auto-refunded).');
  }, [notify]);

  const sendActiveSessionMessage = useCallback(
    (text, senderRoleOverride = null) => {
      if (!activeSession) return false;
      const recentText = activeSession.messages.slice(-3).map((m) => m.text).join(' ');
      const check = inspectMessageSafety(text, recentText);

      if (!check.allowed) {
        if (check.type === 'crisis') {
          setCrisisModal(true);
          logAdminAction('System', 'Crisis Guard', 'Safety', 'CRISIS_ALERT_TRIGGERED', `Crisis phrase detected in ${activeSession.id}`, activeSession.realAstrologer.id);
        } else {
          notify(check.reason, 'danger');
          setActiveSession((prev) =>
            prev
              ? {
                  ...prev,
                  maskedAttempts: (prev.maskedAttempts || 0) + 1,
                  messages: [
                    ...prev.messages,
                    { id: `mask_${Date.now()}`, sender: 'system', text: check.masked || '[BLOCKED by Anti-Bypass Guard]' },
                  ],
                }
              : null
          );
          logAdminAction('System', 'Anti-Bypass Guard', 'Safety', 'BLOCKED_CONTACT_SHARE', `${activeSession.id}: ${check.reason}`, activeSession.realAstrologer.id);
        }
        return false;
      }

      const sender = senderRoleOverride || (activeSession.isPartnerDesk ? 'astrologer' : 'user');
      const clean = text.trim();
      setActiveSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, { id: `m_${Date.now()}`, sender, text: clean }] } : null
      );

      if (check.fearFlag) {
        logAdminAction('System', 'Fear-Selling Monitor', 'Safety', 'FEAR_SELLING_FLAGGED', `${activeSession.id}: "${clean.slice(0, 80)}"`, activeSession.realAstrologer.id);
      }

      // Simulated counterpart reply in Demo Mode
      setTimeout(() => {
        setActiveSession((prev) => {
          if (!prev) return null;
          const replySender = sender === 'user' ? 'astrologer' : 'user';
          const replyText =
            replySender === 'astrologer'
              ? `Examining your Lagna & D9 Navamsa regarding "${clean.slice(0, 44)}${clean.length > 44 ? '...' : ''}" — Jupiter's aspect brings clear momentum over the next 90 days.`
              : `Thank you ${prev.displayedAstrologer.name}, that gives me huge clarity! Could you suggest a simple remedy as well?`;
          return {
            ...prev,
            messages: [...prev.messages, { id: `r_${Date.now()}`, sender: replySender, text: replyText }],
          };
        });
      }, 900);

      return true;
    },
    [activeSession, logAdminAction, notify]
  );

  const recommendProductInSession = useCallback(
    (product) => {
      if (!activeSession) return;
      setActiveSession((prev) =>
        prev
          ? {
              ...prev,
              recommendedProducts: Array.from(new Set([...(prev.recommendedProducts || []), product.name])),
              messages: [
                ...prev.messages,
                {
                  id: `prod_${Date.now()}`,
                  sender: 'astrologer',
                  text: `Recommended Remedy: ${product.name} (₹${product.priceInr}) — ${product.benefit}`,
                  productCard: product,
                },
              ],
            }
          : null
      );
      logAdminAction('Astrologer', activeSession.realAstrologer.name, 'AstroMall', 'IN_CHAT_RECOMMENDATION', `Recommended ${product.name} in ${activeSession.id}`, activeSession.realAstrologer.id);
      notify(`Shared ${product.name} card inside chat!`);
    },
    [activeSession, logAdminAction, notify]
  );

  const finishActiveConsultation = useCallback(
    (ratingGiven = 5, reviewText = '') => {
      if (!activeSession) return;
      const elapsed = activeSession.elapsedSec;
      const billableSec = activeSession.freeTrial ? Math.max(0, elapsed - APP_CONFIG.freeTrialSeconds) : elapsed;
      const billedInr = activeSession.isPartnerDesk
        ? Math.max(1, Math.ceil(elapsed / 60)) * activeSession.ratePerMin
        : billableSec > 0
          ? Math.max(1, Math.ceil(billableSec / 60)) * activeSession.ratePerMin
          : 0;

      const realAstro = activeSession.realAstrologer;
      const dispAstro = activeSession.displayedAstrologer;
      const astroShare = Math.round((billedInr * (realAstro.commissionPercent || 50)) / 100);

      // Deduct from User wallet (Promo Bonus used up to 20%, Paid balance covers rest — zero-loophole split)
      if (!activeSession.isPartnerDesk && billedInr > 0) {
        const bonusUse = Math.min(bonusBalance, Math.floor(billedInr * 0.2));
        const paidUse = Math.min(paidBalance, billedInr - bonusUse);
        setBonusBalance((b) => Math.max(0, b - bonusUse));
        setPaidBalance((b) => Math.max(0, b - paidUse));
        setTransactions((prev) => [
          {
            id: `tx_${Date.now()}`,
            title: `${activeSession.mode.toUpperCase()} — ${dispAstro.name} (${Math.max(1, Math.ceil(elapsed / 60))} min)`,
            amount: -billedInr,
            paidDelta: -paidUse,
            bonusDelta: -bonusUse,
            type: 'debit',
            date: 'Just now',
            channel: 'Web Studio',
          },
          ...prev,
        ]);
      }

      if (activeSession.freeTrial) {
        setUser((u) => ({ ...u, freeTrialUsed: true }));
      }

      // Credit real astrologer earnings (even if user consulted a stealth dummy profile!)
      if (astroShare > 0) {
        setAstrologers((prev) =>
          prev.map((a) =>
            a.id === realAstro.id
              ? {
                  ...a,
                  totalOrders: a.totalOrders + 1,
                  walletEarnings: a.walletEarnings + astroShare,
                  walletWeekly: a.walletWeekly + astroShare,
                  walletMonthly: a.walletMonthly + astroShare,
                  walletLast3Months: a.walletLast3Months + astroShare,
                }
              : a
          )
        );
      }

      // Track cumulative 15-min loyalty
      const loyalKey = `${activeSession.customerId}_${realAstro.id}`;
      setLoyaltySecondsMap((prev) => ({ ...prev, [loyalKey]: (prev[loyalKey] || 0) + elapsed }));

      // Save Order & Full Transcript
      const newOrder = {
        id: activeSession.id,
        customerId: activeSession.customerId,
        userName: activeSession.customerName,
        displayedAstrologerId: dispAstro.id,
        displayedAstrologerName: dispAstro.name,
        realAstrologerId: realAstro.id,
        realAstrologerName: realAstro.name,
        viaStealthProxy: activeSession.viaStealthProxy,
        mode: activeSession.mode,
        status: 'completed',
        durationSec: elapsed,
        costInr: billedInr,
        astrologerShareInr: astroShare,
        date: 'Just now',
        platform: 'Web -> Android Synced',
        favorite: false,
        note: '',
        refundStatus: 'none',
        refundReason: '',
        maskedAttempts: activeSession.maskedAttempts || 0,
        recommendedProducts: activeSession.recommendedProducts || [],
        messages: activeSession.messages,
      };
      setOrders((prev) => [newOrder, ...prev]);

      // Optional user review submission
      if (!activeSession.isPartnerDesk && reviewText.trim()) {
        setReviews((prev) => [
          {
            id: `rev_${Date.now()}`,
            astrologerId: realAstro.id,
            displayedAstrologerId: dispAstro.id,
            userName: user.name,
            rating: ratingGiven,
            comment: reviewText.trim(),
            date: 'Just now',
            pinned: false,
            reply: '',
            flagged: false,
            removalStatus: 'none',
            hidden: false,
          },
          ...prev,
        ]);
      }

      // Unlock or Reset Free Assistant Chat (ONLY for paid sessions, never free trial!)
      if (billedInr > 0) {
        setAssistantThreads((prev) => {
          const exists = prev.find((t) => t.displayedAstrologerId === dispAstro.id && t.customerId === activeSession.customerId);
          if (exists) {
            return prev.map((t) =>
              t.id === exists.id
                ? { ...t, userMessagesUsed: 0, expiresInDays: 7, status: 'open', overdue: false }
                : t
            );
          }
          return [
            {
              id: `thr_${Date.now()}`,
              customerId: activeSession.customerId,
              userName: activeSession.customerName,
              displayedAstrologerId: dispAstro.id,
              displayedAstrologerName: dispAstro.name,
              realAstrologerId: realAstro.id,
              viaStealthProxy: activeSession.viaStealthProxy,
              userMessagesUsed: 0,
              userMessagesCap: 5,
              astroFollowUpsUsed: 0,
              expiresInDays: 7,
              replyDeadlineHoursLeft: 48,
              overdue: false,
              status: 'open',
              muted: false,
              blocked: false,
              favorite: false,
              flaggedFearSelling: false,
              lastSenderRole: 'astrologer',
              messages: [
                {
                  id: `am_${Date.now()}`,
                  senderRole: 'astrologer',
                  authorLabel: 'Astrologer',
                  text: `Thank you for consulting with ${dispAstro.name}! You now have 5 free Assistant Chat follow-ups open for 7 days.`,
                  time: 'Just now',
                },
              ],
            },
            ...prev,
          ];
        });
      }

      logAdminAction(
        activeSession.isPartnerDesk ? 'Astrologer' : 'User',
        activeSession.isPartnerDesk ? realAstro.name : user.name,
        activeSession.mode === 'chat' ? 'Chat' : 'Call',
        'SESSION_COMPLETED',
        `${activeSession.id}: ${Math.max(1, Math.ceil(elapsed / 60))}m • ₹${billedInr} billed (Partner share ₹${astroShare})`,
        realAstro.id
      );

      setActiveSession(null);
      notify(
        billedInr > 0
          ? `Session saved! ₹${billedInr} billed • Free Assistant Chat unlocked for 7 days.`
          : 'Free 3-minute consultation completed & saved!'
      );
    },
    [activeSession, bonusBalance, logAdminAction, notify, paidBalance, user.name]
  );

  // ---- ASSISTANT CHAT ACTIONS ----
  const sendAssistantMessage = useCallback(
    (threadId, text, senderRole, authorLabel = null) => {
      const check = inspectMessageSafety(text);
      const thread = assistantThreads.find((t) => t.id === threadId);
      if (!thread) return false;

      if (!check.allowed) {
        if (check.type === 'crisis') {
          setCrisisModal(true);
          logAdminAction('System', 'Crisis Guard', 'AssistantChat', 'CRISIS_ALERT_TRIGGERED', `Thread ${threadId} triggered 24x7 crisis helplines`, thread.realAstrologerId);
        } else {
          notify(check.reason, 'danger');
          logAdminAction('System', 'Anti-Bypass Guard', 'AssistantChat', 'BLOCKED_CONTACT_SHARE', `Thread ${threadId}: ${check.reason}`, thread.realAstrologerId);
        }
        return false;
      }

      if (thread.blocked) {
        notify('This Assistant Chat thread is blocked.', 'danger');
        return false;
      }
      if (senderRole === 'user' && thread.userMessagesUsed >= thread.userMessagesCap) {
        notify('5-message complimentary cap reached. Book a fresh paid session to unlock 5 more follow-ups.', 'danger');
        return false;
      }

      setAssistantThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                userMessagesUsed: senderRole === 'user' ? t.userMessagesUsed + 1 : t.userMessagesUsed,
                overdue: senderRole === 'astrologer' ? false : t.overdue,
                replyDeadlineHoursLeft: 48,
                flaggedFearSelling: t.flaggedFearSelling || check.fearFlag,
                lastSenderRole: senderRole,
                messages: [
                  ...t.messages,
                  {
                    id: `am_${Date.now()}`,
                    senderRole,
                    authorLabel: authorLabel || (senderRole === 'user' ? 'User' : 'Astrologer'),
                    text: text.trim(),
                    time: 'Just now',
                  },
                ],
              }
            : t
        )
      );

      logAdminAction(
        senderRole === 'user' ? 'User' : 'Astrologer',
        senderRole === 'user' ? thread.userName : thread.displayedAstrologerName,
        'AssistantChat',
        check.fearFlag ? 'FEAR_SELLING_FLAGGED' : 'ASSISTANT_MESSAGE_SENT',
        `Thread ${threadId} (${authorLabel || senderRole}): "${text.trim().slice(0, 60)}"`,
        thread.realAstrologerId
      );
      return true;
    },
    [assistantThreads, logAdminAction, notify]
  );

  const sendPartnerFollowUpReopen = useCallback(
    (threadId, text) => {
      const thread = assistantThreads.find((t) => t.id === threadId);
      if (!thread) return;
      if (thread.astroFollowUpsUsed >= 1) {
        notify('Follow-up quota reached (1 partner follow-up per user per 7 days).', 'danger');
        return;
      }
      setAssistantThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                astroFollowUpsUsed: t.astroFollowUpsUsed + 1,
                userMessagesCap: Math.max(t.userMessagesCap, t.userMessagesUsed + 1),
                status: 'open',
                overdue: false,
                messages: [
                  ...t.messages,
                  {
                    id: `fu_${Date.now()}`,
                    senderRole: 'astrologer',
                    authorLabel: 'Astrologer (Follow-Up)',
                    text: text.trim() || 'Checking in on your remedies! You have 1 complimentary reply unlocked for 48 hours.',
                    time: 'Just now',
                  },
                ],
              }
            : t
        )
      );
      logAdminAction('Astrologer', user.name, 'AssistantChat', 'PARTNER_FOLLOWUP_REOPEN', `Reopened thread ${threadId} for 48h`, thread.realAstrologerId);
      notify('Follow-up sent! Thread reopened for 1 complimentary user reply (48h window).');
    },
    [assistantThreads, logAdminAction, notify, user.name]
  );

  const toggleAssistantFlag = useCallback((threadId, field) => {
    setAssistantThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, [field]: !t[field] } : t)));
  }, []);

  const simulateOverdueSweep = useCallback(() => {
    setAssistantThreads((prev) =>
      prev.map((t, idx) => (idx === 0 ? { ...t, overdue: true, replyDeadlineHoursLeft: 50 } : t))
    );
    notify('Simulated 48h overdue alert — thread prioritized at top of Partner Inbox.');
  }, [notify]);

  // ---- OUTBOUND PAID SESSION INVITES ----
  const createOutboundInvite = useCallback(
    ({ userName, customerId = 'USR-4410', mode = 'chat', note = '', displayedAstroId = null }) => {
      const realAstro = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];
      if (hasPendingOutboundInvite(realAstro.id)) {
        notify('You already have a pending outbound invite (Busy Lock active). Cancel or wait for response first.', 'danger');
        return;
      }
      const dispAstro = astrologers.find((a) => a.id === displayedAstroId) || realAstro;
      const { effective: rate } = getEffectiveChannelRate(dispAstro, mode);
      const inv = {
        id: `inv_${Date.now()}`,
        customerId,
        userName,
        displayedAstrologerId: dispAstro.id,
        displayedAstrologerName: dispAstro.name,
        realAstrologerId: realAstro.id,
        viaStealthProxy: Boolean(dispAstro.isProxy),
        mode,
        ratePerMin: rate,
        note: note || 'Your planetary transit update is ready — accept to start a paid consultation.',
        status: 'pending',
        createdAt: 'Just now',
        expiresInMins: 30,
      };
      setOutboundInvites((prev) => [inv, ...prev]);
      setUserNotices((prev) => [
        {
          id: `un_${Date.now()}`,
          title: `Paid ${mode.toUpperCase()} Invite from ${dispAstro.name}`,
          body: `₹${rate}/min — explicit consent required before billing.`,
          time: 'Just now',
          read: false,
          targetTab: 'invites',
        },
        ...prev,
      ]);
      logAdminAction('Astrologer', realAstro.name, 'OutboundInvite', 'SENT_PAID_INVITE', `Invited ${userName} (${mode} ₹${rate}/m) via ${dispAstro.name}`, realAstro.id);
      notify(`Invite sent to ${userName}! Status locked to Busy (Invite Pending).`);
    },
    [astrologers, getEffectiveChannelRate, hasPendingOutboundInvite, logAdminAction, notify, user.astrologerId]
  );

  const respondOutboundInvite = useCallback(
    (inviteId, decision) => {
      const target = outboundInvites.find((i) => i.id === inviteId);
      if (!target) return;
      if (decision === 'accepted') {
        if (walletBalance < target.ratePerMin) {
          notify(`Insufficient balance (need ₹${target.ratePerMin} for 1 full minute). Please recharge first.`, 'danger');
          setActiveTab('wallet');
          return;
        }
        setOutboundInvites((prev) => prev.map((i) => (i.id === inviteId ? { ...i, status: 'accepted' } : i)));
        const dispAstro = astrologers.find((a) => a.id === target.displayedAstrologerId) || astrologers[0];
        logAdminAction('User', user.name, 'OutboundInvite', 'INVITE_ACCEPTED', `Accepted ${target.id} with ${dispAstro.name}`, target.realAstrologerId);
        startConsultation(dispAstro, target.mode, { skipFreeTrial: true });
      } else {
        setOutboundInvites((prev) => prev.map((i) => (i.id === inviteId ? { ...i, status: decision } : i)));
        logAdminAction(
          decision === 'cancelled' ? 'Astrologer' : 'User',
          user.name,
          'OutboundInvite',
          `INVITE_${decision.toUpperCase()}`,
          `Invite ${target.id} marked ${decision}`,
          target.realAstrologerId
        );
        notify(`Invite ${decision}. Busy lock released.`);
      }
    },
    [astrologers, logAdminAction, notify, outboundInvites, startConsultation, user.name, walletBalance]
  );

  // ---- ASTROMALL & REMEDIES ----
  const placeAstromallOrder = useCallback(
    (product, shippingAddressOverride = null) => {
      // Strictly Paid-Balance-Only (matches Flutter app!)
      if (paidBalance < product.priceInr) {
        notify(`AstroMall requires Paid Balance (₹${product.priceInr}). Current Paid Balance: ₹${paidBalance}. Promo bonus cannot buy physical items.`, 'danger');
        setActiveTab('wallet');
        return false;
      }
      const addr = (shippingAddressOverride || user.shippingAddress || '').trim();
      if (!addr) {
        notify('Please enter a delivery shipping address.', 'danger');
        return false;
      }
      setPaidBalance((b) => b - product.priceInr);
      const ordId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      const realAstro = product.astrologerId ? resolveRealAstrologer(product.astrologerId) : null;

      setTransactions((prev) => [
        {
          id: `tx_${Date.now()}`,
          title: `AstroMall Order ${ordId} — ${product.name}`,
          amount: -product.priceInr,
          paidDelta: -product.priceInr,
          bonusDelta: 0,
          type: 'debit',
          date: 'Just now',
          channel: 'AstroMall Checkout',
        },
        ...prev,
      ]);

      setAstromallOrders((prev) => [
        {
          id: ordId,
          customerId: user.id,
          customerName: user.name,
          productId: product.id,
          productName: product.name,
          astrologerId: realAstro?.id || null,
          astrologerName: realAstro?.name || 'Astro With You Official',
          amountInr: product.priceInr,
          status: 'PLACED',
          date: 'Today',
          shippingAddress: addr,
          favorite: false,
        },
        ...prev,
      ]);

      if (realAstro) {
        const share = Math.round((product.priceInr * (100 - (product.adminCommissionPercent || 30))) / 100);
        setAstrologers((prev) =>
          prev.map((a) =>
            a.id === realAstro.id
              ? { ...a, walletEarnings: a.walletEarnings + share, walletMonthly: a.walletMonthly + share }
              : a
          )
        );
      }

      logAdminAction('User', user.name, 'AstroMall', 'ASTROMALL_ORDER_PLACED', `${ordId}: ${product.name} (₹${product.priceInr})`, realAstro?.id || null);
      notify(`Order ${ordId} placed! Track live 4-stage shipping inside AstroMall.`);
      return true;
    },
    [logAdminAction, notify, paidBalance, resolveRealAstrologer, user]
  );

  const bookSuggestedRemedy = useCallback(
    (remedyId) => {
      const rem = remedies.find((r) => r.id === remedyId);
      if (!rem || rem.booked) return;
      const product = astromallProducts.find((p) => p.id === rem.productId) || {
        id: rem.id,
        name: rem.title,
        priceInr: rem.priceInr,
        astrologerId: rem.astrologerId,
        adminCommissionPercent: 30,
      };
      const ok = placeAstromallOrder(product);
      if (ok) {
        setRemedies((prev) => prev.map((r) => (r.id === remedyId ? { ...r, booked: true } : r)));
        logAdminAction('User', user.name, 'Remedy', 'REMEDY_BOOKED', `Booked suggested remedy: ${rem.title}`, rem.astrologerId);
      }
    },
    [astromallProducts, logAdminAction, placeAstromallOrder, remedies, user.name]
  );

  const updateAstromallOrderStatus = useCallback(
    (orderId, nextStatus) => {
      setAstromallOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      setUserNotices((prev) => [
        { id: `un_${Date.now()}`, title: `Order ${orderId} is now ${nextStatus}`, body: 'Check live tracking stepper inside AstroMall.', time: 'Just now', read: false, targetTab: 'astromall' },
        ...prev,
      ]);
      logAdminAction('Admin', user.email, 'AstroMall', 'ORDER_STATUS_UPDATED', `${orderId} → ${nextStatus}`);
      notify(`Order ${orderId} updated to ${nextStatus}`);
    },
    [logAdminAction, notify, user.email]
  );

  // ---- LIVE DARBAR & GIFTS ----
  const sendVirtualGift = useCallback(
    (displayedAstro, gift, liveRoomId = null) => {
      if (paidBalance < gift.priceInr) {
        notify(`Need ₹${gift.priceInr} Paid Balance to send ${gift.name}.`, 'danger');
        setActiveTab('wallet');
        return;
      }
      const realAstro = resolveRealAstrologer(displayedAstro);
      const share = Math.round((gift.priceInr * (realAstro.commissionPercent || 50)) / 100);
      setPaidBalance((b) => b - gift.priceInr);
      setAstrologers((prev) =>
        prev.map((a) => (a.id === realAstro.id ? { ...a, walletEarnings: a.walletEarnings + share, walletWeekly: a.walletWeekly + share } : a))
      );
      setTransactions((prev) => [
        { id: `tx_${Date.now()}`, title: `Virtual Gift ${gift.emoji} ${gift.name} → ${displayedAstro.name}`, amount: -gift.priceInr, paidDelta: -gift.priceInr, bonusDelta: 0, type: 'debit', date: 'Just now', channel: liveRoomId ? 'Live Darbar' : 'Profile Gift' },
        ...prev,
      ]);
      setOrders((prev) => [
        {
          id: `gift_${Date.now()}`,
          customerId: user.id,
          userName: user.name,
          displayedAstrologerId: displayedAstro.id,
          displayedAstrologerName: displayedAstro.name,
          realAstrologerId: realAstro.id,
          realAstrologerName: realAstro.name,
          viaStealthProxy: Boolean(displayedAstro.isProxy),
          mode: 'gift',
          status: 'completed',
          durationSec: 0,
          costInr: gift.priceInr,
          astrologerShareInr: share,
          date: 'Just now',
          platform: liveRoomId ? 'Live Darbar' : 'Astrologer Profile',
          favorite: false,
          note: `Sent ${gift.emoji} ${gift.name}`,
          refundStatus: 'none',
          messages: [],
        },
        ...prev,
      ]);

      if (liveRoomId) {
        setLiveRooms((prev) =>
          prev.map((r) =>
            r.id === liveRoomId
              ? { ...r, comments: [...r.comments, { id: `lg_${Date.now()}`, sender: user.name, text: `Sent ${gift.emoji} ${gift.name} (₹${gift.priceInr})`, isGift: true, time: 'Just now' }] }
              : r
          )
        );
        setLiveAuditMessages((prev) => [
          { id: `la_${Date.now()}`, roomId: liveRoomId, astrologerId: realAstro.id, astrologerName: displayedAstro.name, sender: user.name, type: 'gift', text: `Sent ${gift.emoji} ${gift.name} (₹${gift.priceInr})`, masked: false, time: 'Just now' },
          ...prev,
        ]);
      }

      logAdminAction('User', user.name, 'LiveRoom', 'VIRTUAL_GIFT_SENT', `${gift.emoji} ${gift.name} (₹${gift.priceInr}) → ${displayedAstro.name}`, realAstro.id);
      notify(`Sent ${gift.emoji} ${gift.name} to ${displayedAstro.name}!`);
    },
    [logAdminAction, notify, paidBalance, resolveRealAstrologer, user]
  );

  const sendLiveComment = useCallback(
    (roomId, text) => {
      const room = liveRooms.find((r) => r.id === roomId);
      if (!room) return false;
      const check = inspectMessageSafety(text);
      if (!check.allowed) {
        if (check.type === 'crisis') setCrisisModal(true);
        else {
          notify(check.reason, 'danger');
          setLiveAuditMessages((prev) => [
            { id: `la_${Date.now()}`, roomId, astrologerId: room.astrologerId, astrologerName: room.astrologerName, sender: user.name, type: 'blocked', text: `[BLOCKED] ${text.trim()}`, masked: true, time: 'Just now' },
            ...prev,
          ]);
          logAdminAction('System', 'Anti-Bypass Guard', 'LiveRoom', 'BLOCKED_LIVE_COMMENT', `${room.title}: ${check.reason}`, room.astrologerId);
        }
        return false;
      }
      setLiveRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? { ...r, comments: [...r.comments, { id: `lc_${Date.now()}`, sender: user.name, text: text.trim(), time: 'Just now' }] }
            : r
        )
      );
      setLiveAuditMessages((prev) => [
        { id: `la_${Date.now()}`, roomId, astrologerId: room.astrologerId, astrologerName: room.astrologerName, sender: user.name, type: 'comment', text: text.trim(), masked: false, time: 'Just now' },
        ...prev,
      ]);
      return true;
    },
    [liveRooms, logAdminAction, notify, user.name]
  );

  // ---- PARTNER DESK & ENGAGEMENT ACTIONS ----
  const toggleAstrologerField = useCallback(
    (astroId, field) => {
      setAstrologers((prev) =>
        prev.map((a) =>
          a.id === astroId
            ? {
                ...a,
                [field]: !a[field],
                [`${field.replace('Enabled', '')}LastChanged`]: 'Just now',
              }
            : a
        )
      );
      logAdminAction('Astrologer', user.name, 'Settings', `TOGGLED_${field.toUpperCase()}`, `Updated ${field} for ${astroId}`, astroId);
      notify('Partner status synced in real time across Web & Android');
    },
    [logAdminAction, notify, user.name]
  );

  const togglePartnerOffer = useCallback(
    (offerId) => {
      const target = partnerOffers.find((o) => o.id === offerId);
      if (!target) return;
      const activating = !target.active;
      setPartnerOffers((prev) =>
        prev.map((o) =>
          o.astrologerId === target.astrologerId
            ? { ...o, active: o.id === offerId ? activating : false }
            : o
        )
      );
      setOfferHistory((prev) => [
        { id: `oh_${Date.now()}`, astrologerId: target.astrologerId, title: target.title, action: activating ? 'Activated' : 'Deactivated', date: 'Just now' },
        ...prev,
      ]);
      logAdminAction('Astrologer', user.name, 'Settings', activating ? 'OFFER_ACTIVATED' : 'OFFER_DEACTIVATED', target.title, target.astrologerId);
      notify(activating ? `${target.title} is LIVE! User prices updated immediately.` : `${target.title} turned off.`);
    },
    [logAdminAction, notify, partnerOffers, user.name]
  );

  const acceptIncomingRequest = useCallback(
    (reqId) => {
      const req = incomingRequests.find((r) => r.id === reqId);
      if (!req) return;
      setIncomingRequests((prev) => prev.filter((r) => r.id !== reqId));
      const astro = astrologers.find((a) => a.id === req.astrologerId) || astrologers[0];
      startConsultation(astro, req.mode, {
        isPartnerDesk: true,
        customerName: req.userName,
        customerId: req.customerId,
      });
    },
    [astrologers, incomingRequests, startConsultation]
  );

  const declineIncomingRequest = useCallback(
    (reqId) => {
      setIncomingRequests((prev) => prev.filter((r) => r.id !== reqId));
      notify('Incoming request declined.');
    },
    [notify]
  );

  const simulateIncomingRequest = useCallback(() => {
    const names = ['Rohan Kapoor', 'Divya Menon', 'Siddharth Joshi', 'Meenakshi Iyer'];
    const name = names[Math.floor(Math.random() * names.length)];
    const mode = Math.random() > 0.5 ? 'chat' : 'call';
    const me = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];
    setIncomingRequests((prev) => [
      {
        id: `req_${Date.now()}`,
        customerId: `USR-${Math.floor(4000 + Math.random() * 5000)}`,
        userName: name,
        astrologerId: me.id,
        mode,
        ratePerMin: me.ratePerMin,
        birthSummary: '19 Nov 1996 • 06:20 PM • Pune',
        waitSec: 5,
        status: 'waiting',
      },
      ...prev,
    ]);
    notify(`New incoming ${mode.toUpperCase()} request from ${name}!`);
  }, [astrologers, notify, user.astrologerId]);

  const requestOrderRefund = useCallback(
    (orderId, reason) => {
      const ord = orders.find((o) => o.id === orderId);
      if (!ord) return;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, refundStatus: 'requested', refundReason: reason || 'Partner goodwill refund' } : o))
      );
      logAdminAction('Astrologer', user.name, 'Wallet', 'PARTNER_REFUND_REQUESTED', `Order ${orderId} (₹${ord.costInr}): ${reason}`, ord.realAstrologerId);
      notify(`Refund request for ${orderId} queued in Admin Finance!`);
    },
    [logAdminAction, notify, orders, user.name]
  );

  const adminResolveOrderRefund = useCallback(
    (orderId, approve) => {
      const ord = orders.find((o) => o.id === orderId);
      if (!ord) return;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, refundStatus: approve ? 'approved' : 'declined' } : o))
      );
      if (approve) {
        setPaidBalance((b) => b + ord.costInr);
        setTransactions((prev) => [
          { id: `tx_${Date.now()}`, title: `Refund Approved — Session ${ord.id}`, amount: ord.costInr, paidDelta: ord.costInr, bonusDelta: 0, type: 'credit', date: 'Just now', channel: 'Admin Finance' },
          ...prev,
        ]);
        setUserNotices((prev) => [
          { id: `un_${Date.now()}`, title: `₹${ord.costInr} Refund Credited`, body: `Admin approved refund for session ${ord.id}.`, time: 'Just now', read: false, targetTab: 'wallet' },
          ...prev,
        ]);
      }
      logAdminAction('Admin', user.email, 'Wallet', approve ? 'REFUND_APPROVED' : 'REFUND_DECLINED', `Order ${orderId} (₹${ord.costInr})`, ord.realAstrologerId);
      notify(approve ? `Refund ₹${ord.costInr} credited to User Paid Wallet!` : `Refund for ${orderId} declined.`);
    },
    [logAdminAction, notify, orders, user.email]
  );

  // ---- ADMIN GOVERNANCE ACTIONS ----
  const reviewKyc = useCallback(
    (kycId, decision, approvalConfig = {}) => {
      const app = kycQueue.find((k) => k.id === kycId);
      if (!app) return;
      setKycQueue((prev) => prev.map((k) => (k.id === kycId ? { ...k, status: decision } : k)));
      if (decision === 'approved') {
        const publicName = approvalConfig.pseudonym || generateUniquePseudonym(astrologers.map((a) => a.name));
        const newAstro = {
          id: `astro_${Date.now()}`,
          partnerCode: String(Math.floor(15100 + Math.random() * 8000)),
          name: publicName,
          realName: app.applicantName,
          email: app.email,
          phone: app.phone || '+91 98000 00000',
          bio: `${app.specialties.join(', ')} specialist with ${app.experienceYears}+ years of verified practice.`,
          specialties: app.specialties,
          languages: ['Hindi', 'English'],
          experienceYears: app.experienceYears,
          rating: 5.0,
          totalOrders: 0,
          ratePerMin: Number(approvalConfig.ratePerMin) || 20,
          callRatePerMin: Number(approvalConfig.callRatePerMin) || 22,
          videoRatePerMin: Number(approvalConfig.videoRatePerMin) || 28,
          commissionPercent: Number(approvalConfig.commissionPercent) || 50,
          status: 'online',
          suspended: false,
          isProxy: false,
          linkedRealAstrologerId: null,
          avatarInitials: publicName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
          accent: '#8B5CF6',
          walletEarnings: 0,
          walletWeekly: 0,
          walletMonthly: 0,
          walletLast3Months: 0,
          partnerRank: 9000,
          city: app.city,
          astrologyInstitute: app.degreeName || 'Verified Institute',
          chatEnabled: true,
          callEnabled: true,
          videoCallEnabled: true,
          po5OfferEnabled: true,
          quickDnd: false,
          restTimeLabel: 'Off (Available)',
          autoBoostEnabled: false,
          autoBoostHistory: [],
          videoIntroTitle: 'Partner Intro Pending',
          defaultChatMessage: `Namaste! I am ${publicName}. How may I guide you today?`,
          galleryPhotos: [],
          monthlyInvoiceAcknowledged: true,
          flagsUsedThisMonth: 0,
          performance: { avgRating: 5.0, repeatRate: 0, avgSessionMins: 0, missedCalls: 0, revenueLossInr: 0, monthlySessions: 0, tier: 'New Partner', nextTierTarget: 50 },
          chatLastChanged: 'Just now',
          callLastChanged: 'Just now',
          videoLastChanged: 'Just now',
        };
        setAstrologers((prev) => [newAstro, ...prev]);
        logAdminAction('Admin', user.email, 'KYC', 'KYC_APPROVED', `Approved ${app.applicantName} as "${publicName}" (₹${newAstro.ratePerMin}/m, ${newAstro.commissionPercent}%)`, newAstro.id);
        notify(`Approved ${app.applicantName} as public pseudonym "${publicName}"!`);
      } else {
        logAdminAction('Admin', user.email, 'KYC', 'KYC_REJECTED', `Rejected ${app.applicantName} (${kycId})`);
        notify(`KYC ${kycId} rejected.`);
      }
    },
    [astrologers, kycQueue, logAdminAction, notify, user.email]
  );

  const adminUpdateAstrologer = useCallback(
    (astroId, updates) => {
      setAstrologers((prev) =>
        prev.map((a) => {
          if (a.id === astroId) return { ...a, ...updates };
          // Also sync linked stealth dummy profiles' rates/commission if updated on real astrologer
          if (a.isProxy && a.linkedRealAstrologerId === astroId && updates.syncProxies) {
            return {
              ...a,
              ratePerMin: updates.ratePerMin ?? a.ratePerMin,
              callRatePerMin: updates.callRatePerMin ?? a.callRatePerMin,
              videoRatePerMin: updates.videoRatePerMin ?? a.videoRatePerMin,
              commissionPercent: updates.commissionPercent ?? a.commissionPercent,
            };
          }
          return a;
        })
      );
      logAdminAction('Admin', user.email, 'Settings', 'ADMIN_EDITED_ASTROLOGER', `Updated ${astroId}: Chat ₹${updates.ratePerMin}, Call ₹${updates.callRatePerMin}, Comm ${updates.commissionPercent}%`, astroId);
      notify('Astrologer rates & commission synced across all portals!');
    },
    [logAdminAction, notify, user.email]
  );

  const createProxyAstrologer = useCallback(
    (realAstroId, customName = '') => {
      const real = astrologers.find((a) => a.id === realAstroId);
      if (!real) return;
      const name = customName.trim() || generateUniquePseudonym(astrologers.map((a) => a.name));
      const proxy = {
        ...real,
        id: `proxy_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        partnerCode: String(Math.floor(90000 + Math.random() * 9999)),
        name,
        realName: 'Stealth Showcase Profile',
        email: `proxy.${Date.now()}@astrowithyou.internal`,
        isProxy: true,
        linkedRealAstrologerId: real.id,
        avatarInitials: name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
        accent: ['#6366F1', '#14B8A6', '#F97316', '#A855F7', '#06B6D4'][Math.floor(Math.random() * 5)],
        walletEarnings: 0,
        totalOrders: Math.floor(300 + Math.random() * 1400),
      };
      setAstrologers((prev) => [...prev, proxy]);
      logAdminAction('Admin', user.email, 'KYC', 'STEALTH_PROXY_CREATED', `${name} linked silently → ${real.name}`, real.id);
      notify(`Stealth Dummy Profile "${name}" linked to ${real.name}`);
    },
    [astrologers, logAdminAction, notify, user.email]
  );

  const bulkGenerateProxies = useCallback(
    (realAstroId, count = 10) => {
      const real = astrologers.find((a) => a.id === realAstroId);
      if (!real) return;
      const taken = astrologers.map((a) => a.name);
      const batch = [];
      for (let i = 0; i < count; i++) {
        const name = generateUniquePseudonym([...taken, ...batch.map((b) => b.name)]);
        batch.push({
          ...real,
          id: `proxy_${Date.now()}_${i}`,
          partnerCode: String(91000 + i + Math.floor(Math.random() * 800)),
          name,
          realName: 'Stealth Showcase Profile',
          email: `proxy.${Date.now()}.${i}@astrowithyou.internal`,
          isProxy: true,
          linkedRealAstrologerId: real.id,
          avatarInitials: name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
          accent: ['#6366F1', '#14B8A6', '#F97316', '#A855F7', '#06B6D4'][i % 5],
          walletEarnings: 0,
          totalOrders: Math.floor(250 + Math.random() * 1600),
        });
      }
      setAstrologers((prev) => [...prev, ...batch]);
      logAdminAction('Admin', user.email, 'KYC', 'BULK_PROXIES_GENERATED', `Generated +${count} stealth dummy profiles linked → ${real.name}`, real.id);
      notify(`+${count} Stealth Showcase Profiles generated & linked to ${real.name}!`);
    },
    [astrologers, logAdminAction, notify, user.email]
  );

  const reassignProxy = useCallback(
    (proxyId, newRealId) => {
      const newReal = astrologers.find((a) => a.id === newRealId);
      setAstrologers((prev) => prev.map((a) => (a.id === proxyId ? { ...a, linkedRealAstrologerId: newRealId } : a)));
      logAdminAction('Admin', user.email, 'KYC', 'STEALTH_PROXY_REASSIGNED', `${proxyId} → ${newReal?.name || newRealId}`, newRealId);
      notify(`Proxy reassigned to ${newReal?.name}`);
    },
    [astrologers, logAdminAction, notify, user.email]
  );

  const deleteProxy = useCallback(
    (proxyId) => {
      setAstrologers((prev) => prev.filter((a) => a.id !== proxyId));
      logAdminAction('Admin', user.email, 'KYC', 'STEALTH_PROXY_DELETED', `Deleted proxy ${proxyId}`);
      notify('Stealth dummy profile removed.');
    },
    [logAdminAction, notify, user.email]
  );

  // ---- SUPPORT TICKETS, REVIEWS, PAYOUTS, PRICE REQUESTS, SAFETY ----
  const createSupportTicket = useCallback(
    (subject, message, linkedOrderId = '') => {
      const id = `TKT-${Math.floor(400 + Math.random() * 599)}`;
      const tkt = {
        id,
        role: user.role,
        authorName: user.name,
        subject: subject.trim(),
        linkedOrderId,
        status: 'OPEN',
        createdAt: 'Just now',
        messages: [{ id: `tm_${Date.now()}`, sender: user.name, role: user.role, text: message.trim(), time: 'Just now' }],
      };
      setSupportTickets((prev) => [tkt, ...prev]);
      logAdminAction(user.role === 'astrologer' ? 'Astrologer' : 'User', user.name, 'Support', 'TICKET_CREATED', `${id}: ${subject}`);
      notify(`Support Ticket ${id} created!`);
      return id;
    },
    [logAdminAction, notify, user]
  );

  const replySupportTicket = useCallback(
    (ticketId, text) => {
      if (!text.trim()) return;
      setSupportTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `tm_${Date.now()}`,
                    sender: user.role === 'admin' ? 'Admin Support' : user.name,
                    role: user.role,
                    text: text.trim(),
                    time: 'Just now',
                  },
                ],
              }
            : t
        )
      );
      logAdminAction(user.role === 'admin' ? 'Admin' : user.role === 'astrologer' ? 'Astrologer' : 'User', user.name, 'Support', 'TICKET_REPLY', `${ticketId}: "${text.trim().slice(0, 50)}"`);
    },
    [logAdminAction, user]
  );

  const resolveSupportTicket = useCallback(
    (ticketId) => {
      setSupportTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: 'RESOLVED' } : t)));
      logAdminAction('Admin', user.email, 'Support', 'TICKET_RESOLVED', ticketId);
      notify(`Ticket ${ticketId} marked RESOLVED.`);
    },
    [logAdminAction, notify, user.email]
  );

  const value = {
    // Theme & i18n
    appLanguage,
    setAppLanguage,
    darkMode,
    setDarkMode,
    // Auth & Session
    user,
    setUser,
    activeTab,
    setActiveTab,
    switchRole,
    resetDemoData,
    syncStatus,
    // Wallet
    paidBalance,
    bonusBalance,
    walletBalance,
    transactions,
    rechargeWallet,
    // Entities
    astrologers,
    setAstrologers,
    astromallProducts,
    setAstromallProducts,
    orders,
    setOrders,
    astromallOrders,
    setAstromallOrders,
    liveRooms,
    liveAuditMessages,
    assistantThreads,
    outboundInvites,
    incomingRequests,
    waitlist,
    setWaitlist,
    remedies,
    setRemedies,
    followers,
    setFollowers,
    partnerOffers,
    offerHistory,
    reviews,
    setReviews,
    partnerNotices,
    setPartnerNotices,
    userNotices,
    setUserNotices,
    kycQueue,
    setKycQueue,
    payouts,
    setPayouts,
    priceRequests,
    setPriceRequests,
    supportTickets,
    safetyReports,
    setSafetyReports,
    ceoFeedbacks,
    setCeoFeedbacks,
    deletionRequests,
    setDeletionRequests,
    consentRecords,
    setConsentRecords,
    auditLogs,
    // User personal data
    birthProfiles,
    setBirthProfiles,
    followingIds,
    setFollowingIds,
    favoriteAstroIds,
    setFavoriteAstroIds,
    blockedAstroIds,
    setBlockedAstroIds,
    completedTrainings,
    setCompletedTrainings,
    loyaltySecondsMap,
    partnerPrefs,
    setPartnerPrefs,
    // Modals & Active Session
    activeSession,
    setActiveSession,
    authModalOpen,
    setAuthModalOpen,
    onboardingOpen,
    setOnboardingOpen,
    profileAstroId,
    setProfileAstroId,
    proKundliProfile,
    setProKundliProfile,
    auditAstroId,
    setAuditAstroId,
    crisisModal,
    setCrisisModal,
    toast,
    notify,
    // Helpers & Actions
    logAdminAction,
    resolveRealAstrologer,
    hasPendingOutboundInvite,
    activeOfferForAstrologer,
    getEffectiveChannelRate,
    getEffectiveAstrologerStatus,
    startConsultation,
    acceptSessionRingNow,
    cancelRingingSession,
    sendActiveSessionMessage,
    recommendProductInSession,
    finishActiveConsultation,
    sendAssistantMessage,
    sendPartnerFollowUpReopen,
    toggleAssistantFlag,
    simulateOverdueSweep,
    createOutboundInvite,
    respondOutboundInvite,
    placeAstromallOrder,
    bookSuggestedRemedy,
    updateAstromallOrderStatus,
    sendVirtualGift,
    sendLiveComment,
    toggleAstrologerField,
    togglePartnerOffer,
    acceptIncomingRequest,
    declineIncomingRequest,
    simulateIncomingRequest,
    requestOrderRefund,
    adminResolveOrderRefund,
    reviewKyc,
    adminUpdateAstrologer,
    createProxyAstrologer,
    bulkGenerateProxies,
    reassignProxy,
    deleteProxy,
    createSupportTicket,
    replySupportTicket,
    resolveSupportTicket,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
