import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import {
  INITIAL_ASTROLOGERS,
  INITIAL_LIVE_ROOMS,
  INITIAL_ASSISTANT_THREADS,
  INITIAL_OUTBOUND_INVITES,
  INITIAL_KYC_QUEUE,
  INITIAL_AUDIT_LOGS,
} from '../data/mockData';
import { getSupabaseClient } from '../services/supabaseClient';
import { connectUnifiedSocket, disconnectUnifiedSocket } from '../services/socketClient';
import { apiClient, openRazorpayWebCheckout } from '../services/apiClient';
import { inspectMessageSafety } from '../services/safetyGuard';

const AppStateContext = createContext(null);

const STORAGE_KEY = 'astrowithyou_web_state_v12';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppStateProvider({ children }) {
  const saved = useMemo(() => loadSavedState(), []);

  const [user, setUser] = useState(
    saved?.user || {
      id: 'user_demo_1',
      name: 'Aarav Verma',
      email: 'aarav@astrowithyou.com',
      phone: '+91 98110 22334',
      role: 'user', // 'user' | 'astrologer' | 'admin'
      astrologerId: 'astro_1',
      kycStatus: 'approved', // 'none' | 'pending' | 'approved'
      freeTrialUsed: false,
      syncedDevices: ['Web (Chrome)', 'Android App v11.7'],
    }
  );
  const [isAuthenticated, setIsAuthenticated] = useState(saved?.isAuthenticated ?? true);
  const [activeTab, setActiveTab] = useState('home');
  const [walletBalance, setWalletBalance] = useState(saved?.walletBalance ?? 450);
  const [transactions, setTransactions] = useState(
    saved?.transactions || [
      { id: 'tx_1', title: 'Wallet Recharge via Razorpay (Android App)', amount: 500, type: 'credit', date: '30 Dec, 09:20 PM', channel: 'Android Sync' },
      { id: 'tx_2', title: 'Consultation — Acharya Vedansh (4 min)', amount: -50, type: 'debit', date: '30 Dec, 10:05 PM', channel: 'Unified Ledger' },
    ]
  );

  const [astrologers, setAstrologers] = useState(saved?.astrologers || INITIAL_ASTROLOGERS);
  const [liveRooms, setLiveRooms] = useState(INITIAL_LIVE_ROOMS);
  const [assistantThreads, setAssistantThreads] = useState(saved?.assistantThreads || INITIAL_ASSISTANT_THREADS);
  const [outboundInvites, setOutboundInvites] = useState(saved?.outboundInvites || INITIAL_OUTBOUND_INVITES);
  const [astromallOrders, setAstromallOrders] = useState(
    saved?.astromallOrders || [
      { id: 'ORD-7821', product: 'Raw Pyrite Bracelet + Free Selenite Plate', amount: 899, status: 'Temple Siddhi Completed — Dispatched', date: '29 Dec 2026' },
    ]
  );
  const [chatHistory, setChatHistory] = useState(
    saved?.chatHistory || [
      {
        id: 'sess_8841',
        astrologerId: 'astro_1',
        astrologerName: 'Acharya Vedansh',
        userName: 'Aarav Verma',
        mode: 'chat',
        durationSec: 420,
        costInr: 108,
        date: '30 Dec, 10:05 PM',
        platform: 'Android -> Web Synced',
        messages: [
          { id: 'h1', sender: 'user', text: 'Namaste Acharya ji, when will my Saturn Sade Sati ease up?' },
          { id: 'h2', sender: 'astrologer', text: 'Namaste Aarav! Your Moon placement shows major career relief starting April 2027.' },
        ],
      },
    ]
  );

  const [kycQueue, setKycQueue] = useState(saved?.kycQueue || INITIAL_KYC_QUEUE);
  const [auditLogs, setAuditLogs] = useState(saved?.auditLogs || INITIAL_AUDIT_LOGS);
  const [proxyLinks, setProxyLinks] = useState([
    { displayAstroId: 'astro_1', displayName: 'Acharya Vedansh', operatorEmail: 'pramod101083@gmail.com', active: true },
  ]);
  const [activeSession, setActiveSession] = useState(null); // { astrologer, mode, startedAt, freeTrial }
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [crisisModal, setCrisisModal] = useState(false);
  const [syncStatus, setSyncStatus] = useState(APP_CONFIG.demoMode ? 'Synced (Demo Unified Store)' : 'Connecting to Supabase...');

  const notify = useCallback((message, tone = 'gold') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3600 ? null : prev));
    }, 3800);
  }, []);

  // Persist unified state in Demo Mode
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          isAuthenticated,
          walletBalance,
          transactions,
          astrologers,
          assistantThreads,
          outboundInvites,
          astromallOrders,
          chatHistory,
          kycQueue,
          auditLogs,
        })
      );
    } catch {
      // ignore storage quota
    }
  }, [user, isAuthenticated, walletBalance, transactions, astrologers, assistantThreads, outboundInvites, astromallOrders, chatHistory, kycQueue, auditLogs]);

  // Live Mode: Supabase Auth + Socket.IO Real-Time Sync with Android App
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
          if (boot?.walletBalance !== undefined) setWalletBalance(boot.walletBalance);
          if (boot?.profile) setUser((prev) => ({ ...prev, ...boot.profile }));
          setSyncStatus('Live Synced • Supabase + Render');
        } catch {
          setSyncStatus('Supabase Auth Ready');
        }
        const sock = await connectUnifiedSocket(data.session.user.id, user.role);
        sock?.on('wallet_synced', ({ balanceInr }) => {
          setWalletBalance(balanceInr);
          notify(`Wallet synced across devices: ₹${balanceInr}`);
        });
        sock?.on('outbound_invite_received', (invite) => {
          setOutboundInvites((prev) => [invite, ...prev]);
          notify(`New Paid Session Invite from ${invite.astrologerName}!`);
        });
        sock?.on('kyc_status_updated', ({ status }) => {
          setUser((prev) => ({ ...prev, kycStatus: status }));
          notify(`KYC status updated: ${status.toUpperCase()}`);
        });
      }
    })();

    return () => {
      mounted = false;
      disconnectUnifiedSocket();
    };
  }, [notify, user.role]);

  // Keyboard shortcut Ctrl+Shift+A for discreet Admin switch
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

  const switchRoleDemo = useCallback(
    (role, customEmail = '') => {
      if (role === 'admin') {
        setUser({
          id: 'admin_1',
          name: 'Pramod Bhardwaj (Admin)',
          email: customEmail || APP_CONFIG.demoAdminEmails[0],
          phone: APP_CONFIG.supportPhone,
          role: 'admin',
          kycStatus: 'approved',
          freeTrialUsed: true,
          syncedDevices: ['Web Admin Console', 'Android Admin Shell'],
        });
        setActiveTab('admin_overview');
        notify('Admin Control & Transparency Hub unlocked');
      } else if (role === 'astrologer') {
        setUser({
          id: 'astro_user_1',
          name: 'Acharya Vedansh',
          email: 'acharya.vedansh@gmail.com',
          phone: '+91 70115 09225',
          role: 'astrologer',
          astrologerId: 'astro_1',
          kycStatus: 'approved',
          freeTrialUsed: true,
          syncedDevices: ['Partner Web Desk', 'Partner Android App'],
        });
        setActiveTab('partner_dashboard');
        notify('Switched to Astrologer Partner Portal');
      } else {
        setUser({
          id: 'user_demo_1',
          name: 'Aarav Verma',
          email: 'aarav@astrowithyou.com',
          phone: '+91 98110 22334',
          role: 'user',
          kycStatus: 'none',
          freeTrialUsed: false,
          syncedDevices: ['Web Browser', 'Android App v11.7'],
        });
        setActiveTab('home');
        notify('Signed in as User — synced with Android Wallet');
      }
      setIsAuthenticated(true);
      setAuthModalOpen(false);
    },
    [notify]
  );

  const rechargeWallet = useCallback(
    (amountInr, bonusInr = 0) => {
      const total = amountInr + bonusInr;
      if (APP_CONFIG.demoMode) {
        setWalletBalance((b) => b + total);
        setTransactions((prev) => [
          {
            id: `tx_${Date.now()}`,
            title: `Razorpay Web Recharge ₹${amountInr}${bonusInr ? ` (+₹${bonusInr} bonus)` : ''}`,
            amount: total,
            type: 'credit',
            date: 'Just now',
            channel: 'Web -> Android Sync',
          },
          ...prev,
        ]);
        setAuditLogs((prev) => [
          {
            id: `aud_${Date.now()}`,
            actor: 'Razorpay Web Checkout',
            action: 'WALLET_CREDIT_ATOMIC',
            target: `${user.name} (+₹${total})`,
            time: 'Just now',
            platform: 'Unified Web+Android Ledger',
          },
          ...prev,
        ]);
        notify(`₹${total} added to Unified Wallet (instantly available on Android too!)`);
      } else {
        openRazorpayWebCheckout({
          amountInr,
          user,
          onSuccess: (res) => {
            setWalletBalance(res.newBalance ?? walletBalance + total);
            notify(`Payment verified! ₹${total} credited to your unified wallet.`);
          },
          onFailure: (msg) => notify(msg, 'danger'),
        });
      }
    },
    [notify, user, walletBalance]
  );

  const startConsultation = useCallback(
    (astrologer, mode = 'chat') => {
      const rate =
        mode === 'video' ? astrologer.videoRatePerMin : mode === 'call' ? astrologer.callRatePerMin : astrologer.ratePerMin;
      const canUseFreeTrial = !user.freeTrialUsed && mode === 'chat';
      if (!canUseFreeTrial && walletBalance < rate) {
        notify(`Minimum ₹${rate} needed in Unified Wallet to start ${mode}. Please recharge.`, 'danger');
        setActiveTab('wallet');
        return;
      }
      setActiveSession({
        id: `sess_${Date.now()}`,
        astrologer,
        mode,
        ratePerMin: rate,
        freeTrial: canUseFreeTrial,
        startedAt: Date.now(),
      });
    },
    [notify, user.freeTrialUsed, walletBalance]
  );

  const finishConsultation = useCallback(
    ({ session, durationSec, billedInr, messages }) => {
      if (billedInr > 0) {
        setWalletBalance((b) => Math.max(0, b - billedInr));
        setTransactions((prev) => [
          {
            id: `tx_${Date.now()}`,
            title: `${session.mode.toUpperCase()} — ${session.astrologer.name} (${Math.max(1, Math.ceil(durationSec / 60))} min)`,
            amount: -billedInr,
            type: 'debit',
            date: 'Just now',
            channel: 'Web Studio',
          },
          ...prev,
        ]);
      }
      if (session.freeTrial) {
        setUser((u) => ({ ...u, freeTrialUsed: true }));
      }
      setChatHistory((prev) => [
        {
          id: session.id,
          astrologerId: session.astrologer.id,
          astrologerName: session.astrologer.name,
          userName: user.name,
          mode: session.mode,
          durationSec,
          costInr: billedInr,
          date: 'Just now',
          platform: 'Web -> Android Synced',
          messages,
        },
        ...prev,
      ]);
      // Unlock Assistant Chat thread if paid
      if (billedInr > 0) {
        setAssistantThreads((prev) => {
          const exists = prev.find((t) => t.astrologerId === session.astrologer.id);
          if (exists) {
            return prev.map((t) =>
              t.astrologerId === session.astrologer.id
                ? { ...t, userMessagesUsed: 0, expiresInDays: 7, status: 'open' }
                : t
            );
          }
          return [
            {
              id: `thr_${Date.now()}`,
              astrologerId: session.astrologer.id,
              astrologerName: session.astrologer.name,
              userName: user.name,
              userMessagesUsed: 0,
              userMessagesCap: 5,
              astroFollowUpsUsed: 0,
              expiresInDays: 7,
              replyDeadlineHoursLeft: 48,
              status: 'open',
              muted: false,
              messages: [
                {
                  id: `m_${Date.now()}`,
                  senderRole: 'astrologer',
                  text: `Thank you for consulting with me! You have 5 complimentary Assistant Chat follow-ups open for 7 days.`,
                  time: 'Just now',
                },
              ],
            },
            ...prev,
          ];
        });
      }
      setActiveSession(null);
      notify(`Consultation saved & synced (${billedInr > 0 ? `₹${billedInr} billed • Assistant Chat unlocked` : 'Free 3-min trial used'}).`);
    },
    [notify, user.name]
  );

  const sendAssistantReply = useCallback(
    (threadId, text, senderRole) => {
      const check = inspectMessageSafety(text);
      if (!check.allowed) {
        if (check.type === 'crisis') {
          setCrisisModal(true);
        } else {
          notify(check.reason, 'danger');
          setAuditLogs((prev) => [
            {
              id: `aud_${Date.now()}`,
              actor: 'Anti-Bypass Web Guard',
              action: 'BLOCKED_CONTACT_SHARE',
              target: `Assistant Thread ${threadId} (${check.reason})`,
              time: 'Just now',
              platform: 'Web Security Shield',
            },
            ...prev,
          ]);
        }
        return false;
      }

      setAssistantThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          if (senderRole === 'user' && t.userMessagesUsed >= t.userMessagesCap) {
            notify('5-message cap reached. Book a fresh paid session to reopen 5 more follow-ups.', 'danger');
            return t;
          }
          return {
            ...t,
            userMessagesUsed: senderRole === 'user' ? t.userMessagesUsed + 1 : t.userMessagesUsed,
            replyDeadlineHoursLeft: 48,
            messages: [
              ...t.messages,
              { id: `am_${Date.now()}`, senderRole, text: text.trim(), time: 'Just now' },
            ],
          };
        })
      );
      return true;
    },
    [notify]
  );

  const createOutboundInvite = useCallback(
    ({ userName, mode, note }) => {
      const astro = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];
      const rate = mode === 'video' ? astro.videoRatePerMin : mode === 'call' ? astro.callRatePerMin : astro.ratePerMin;
      const inv = {
        id: `inv_${Date.now()}`,
        astrologerId: astro.id,
        astrologerName: astro.name,
        userName,
        mode,
        ratePerMin: rate,
        note: note || 'Ready for your personalized paid consultation.',
        status: 'pending',
        createdAt: 'Just now',
        expiresInMins: 30,
      };
      setOutboundInvites((prev) => [inv, ...prev]);
      notify(`Paid session invite sent to ${userName} (pushes to Web & Android)`);
    },
    [astrologers, notify, user.astrologerId]
  );

  const respondOutboundInvite = useCallback(
    (inviteId, decision) => {
      const target = outboundInvites.find((i) => i.id === inviteId);
      setOutboundInvites((prev) => prev.map((i) => (i.id === inviteId ? { ...i, status: decision } : i)));
      if (decision === 'accepted' && target) {
        const astro = astrologers.find((a) => a.id === target.astrologerId) || astrologers[0];
        startConsultation(astro, target.mode);
      } else {
        notify(`Invite ${decision}.`);
      }
    },
    [astrologers, notify, outboundInvites, startConsultation]
  );

  const placeAstromallOrder = useCallback(
    (product) => {
      if (walletBalance < product.priceInr) {
        notify(`Insufficient wallet balance (need ₹${product.priceInr}). Recharge first.`, 'danger');
        setActiveTab('wallet');
        return;
      }
      setWalletBalance((b) => b - product.priceInr);
      setTransactions((prev) => [
        {
          id: `tx_${Date.now()}`,
          title: `AstroMall — ${product.name}`,
          amount: -product.priceInr,
          type: 'debit',
          date: 'Just now',
          channel: 'Web Store',
        },
        ...prev,
      ]);
      setAstromallOrders((prev) => [
        {
          id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          product: product.name,
          amount: product.priceInr,
          status: 'Confirmed — Temple Energization Queued',
          date: 'Today',
        },
        ...prev,
      ]);
      notify(`${product.name} ordered! Tracking synced on Web & Android.`);
    },
    [notify, walletBalance]
  );

  const sendLiveGift = useCallback(
    (roomId, gift) => {
      if (walletBalance < gift.priceInr) {
        notify(`Need ₹${gift.priceInr} in wallet to send ${gift.name}.`, 'danger');
        return;
      }
      setWalletBalance((b) => b - gift.priceInr);
      setLiveRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? {
                ...r,
                comments: [
                  ...r.comments,
                  { id: `lg_${Date.now()}`, sender: user.name, text: `Sent ${gift.emoji} ${gift.name} (₹${gift.priceInr})`, isGift: true },
                ],
              }
            : r
        )
      );
      notify(`Sent ${gift.emoji} ${gift.name} to Live Darbar!`);
    },
    [notify, user.name, walletBalance]
  );

  const sendLiveComment = useCallback(
    (roomId, text) => {
      const check = inspectMessageSafety(text);
      if (!check.allowed) {
        if (check.type === 'crisis') setCrisisModal(true);
        else notify(check.reason, 'danger');
        return false;
      }
      setLiveRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? { ...r, comments: [...r.comments, { id: `lc_${Date.now()}`, sender: user.name, text: text.trim() }] }
            : r
        )
      );
      return true;
    },
    [notify, user.name]
  );

  const togglePartnerChannel = useCallback(
    (astroId, field) => {
      setAstrologers((prev) =>
        prev.map((a) => (a.id === astroId ? { ...a, [field]: !a[field], [`${field.replace('Enabled', '')}LastChanged`]: 'Just now' } : a))
      );
      notify('Availability synced in real time to Web & Android users');
    },
    [notify]
  );

  const reviewKyc = useCallback(
    (kycId, decision) => {
      setKycQueue((prev) => prev.map((k) => (k.id === kycId ? { ...k, status: decision } : k)));
      setAuditLogs((prev) => [
        {
          id: `aud_${Date.now()}`,
          actor: user.email,
          action: `KYC_${decision.toUpperCase()}`,
          target: kycId,
          time: 'Just now',
          platform: 'Admin Web Console',
        },
        ...prev,
      ]);
      notify(`KYC application ${kycId} marked ${decision}.`);
    },
    [notify, user.email]
  );

  const submitKycApplication = useCallback(
    (payload) => {
      const item = {
        id: `kyc_${Math.floor(200 + Math.random() * 800)}`,
        applicantName: payload.name,
        email: payload.email,
        city: payload.city,
        experienceYears: Number(payload.experienceYears) || 5,
        specialties: payload.specialties,
        idProofType: payload.idProofType,
        videoKycRecorded: payload.videoKycRecorded,
        status: 'pending',
        submittedAt: 'Just now',
      };
      setKycQueue((prev) => [item, ...prev]);
      setUser((u) => ({ ...u, kycStatus: 'pending' }));
      notify('KYC & Video KYC submitted for Admin approval!');
    },
    [notify]
  );

  const value = {
    user,
    setUser,
    isAuthenticated,
    setIsAuthenticated,
    activeTab,
    setActiveTab,
    walletBalance,
    transactions,
    astrologers,
    liveRooms,
    assistantThreads,
    outboundInvites,
    astromallOrders,
    chatHistory,
    kycQueue,
    auditLogs,
    proxyLinks,
    setProxyLinks,
    activeSession,
    setActiveSession,
    authModalOpen,
    setAuthModalOpen,
    toast,
    crisisModal,
    setCrisisModal,
    syncStatus,
    notify,
    switchRoleDemo,
    rechargeWallet,
    startConsultation,
    finishConsultation,
    sendAssistantReply,
    createOutboundInvite,
    respondOutboundInvite,
    placeAstromallOrder,
    sendLiveGift,
    sendLiveComment,
    togglePartnerChannel,
    reviewKyc,
    submitKycApplication,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
