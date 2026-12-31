import React, { useEffect, useRef, useState } from 'react';
import {
  PhoneOff, Send, ShieldAlert, Sparkles, Mic, MicOff, Video, VideoOff,
  Clock, Star, Minimize2, ShoppingBag, Award,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { APP_CONFIG } from '../config/appConfig';

export default function ChatCallModal() {
  const {
    activeSession, setActiveSession, walletBalance, astromallProducts,
    birthProfiles, setProKundliProfile, loyaltySecondsMap,
    acceptSessionRingNow, cancelRingingSession, sendActiveSessionMessage,
    recommendProductInSession, placeAstromallOrder, finishActiveConsultation,
  } = useAppState();

  const [input, setInput] = useState('');
  const [muted, setMuted] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [showMallDrawer, setShowMallDrawer] = useState(false);
  const [exitGuard, setExitGuard] = useState(false);
  const [ratingPrompt, setRatingPrompt] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const videoRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length]);

  useEffect(() => {
    if (!activeSession || activeSession.minimized || activeSession.mode !== 'video') return;
    let stream;
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      }).catch(() => {});
    }
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [activeSession?.id, activeSession?.minimized, activeSession?.mode]);

  if (!activeSession || activeSession.minimized) return null;

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const freeRem = activeSession.freeTrial ? Math.max(0, APP_CONFIG.freeTrialSeconds - activeSession.elapsedSec) : 0;
  const billableSec = activeSession.freeTrial ? Math.max(0, activeSession.elapsedSec - APP_CONFIG.freeTrialSeconds) : activeSession.elapsedSec;
  const billedInr = activeSession.isPartnerDesk
    ? Math.max(1, Math.ceil(activeSession.elapsedSec / 60)) * activeSession.ratePerMin
    : billableSec > 0
      ? Math.max(1, Math.ceil(billableSec / 60)) * activeSession.ratePerMin
      : 0;
  const partnerCountdown = activeSession.partnerSimLimitSec ? Math.max(0, activeSession.partnerSimLimitSec - activeSession.elapsedSec) : null;

  const loyalKey = `${activeSession.customerId}_${activeSession.realAstrologer.id}`;
  const totalLoyaltySec = (loyaltySecondsMap[loyalKey] || 0) + activeSession.elapsedSec;
  const isLoyal = totalLoyaltySec >= APP_CONFIG.loyalThresholdSeconds;

  const handleSend = (e) => {
    e.preventDefault();
    if (sendActiveSessionMessage(input)) setInput('');
  };

  const handleEndClick = () => {
    if (activeSession.elapsedSec < 60 && !exitGuard && !activeSession.freeTrial) {
      setExitGuard(true);
      return;
    }
    setExitGuard(false);
    setRatingPrompt(true);
  };

  // 60-Second Astrologer Join Ring Screen
  if (activeSession.ringing) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl glass-card p-6 border border-[#E5B23E]/40 text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full gold-gradient flex items-center justify-center text-slate-950 text-2xl font-bold animate-pulse">
            {activeSession.displayedAstrologer.avatarInitials}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4C44E]">
              Connecting to {activeSession.displayedAstrologer.name}...
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              60-second Astrologer Join Ring • Automatic 100% refund if astrologer does not join in <strong className="text-[#F4C44E]">{activeSession.ringSec}s</strong>
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-2">
            <button onClick={acceptSessionRingNow} className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm cursor-pointer">
              Simulate Astrologer Join Now
            </button>
            <button onClick={cancelRingingSession} className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-semibold text-xs cursor-pointer">
              Cancel & Auto-Refund Hold (₹0 Charged)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-5xl h-[92vh] sm:h-[88vh] rounded-3xl glass-card overflow-hidden flex flex-col border border-[#E5B23E]/35 shadow-2xl">
        {/* Top Studio Bar */}
        <div className="px-4 py-3 bg-[#090F1E] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white" style={{ backgroundColor: activeSession.displayedAstrologer.accent }}>
              {activeSession.displayedAstrologer.avatarInitials}
            </div>
            <div>
              <div className="font-bold text-sm flex flex-wrap items-center gap-2 text-white">
                {activeSession.isPartnerDesk ? `${activeSession.customerName} (Client)` : activeSession.displayedAstrologer.name}
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300">
                  Live {activeSession.mode}
                </span>
                {isLoyal && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5B23E]/20 text-[#F4C44E] flex items-center gap-1">
                    <Award className="w-3 h-3" /> Loyal Client (15m+)
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400">
                ₹{activeSession.ratePerMin}/min • {activeSession.isPartnerDesk ? `Partner Desk 15:00 Timer (${fmt(partnerCountdown)} left)` : `Wallet Est: ₹${Math.max(0, walletBalance - billedInr)}`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-[#E5B23E]/30 text-xs font-mono flex items-center gap-1.5 text-[#F4C44E]">
              <Clock className="w-3.5 h-3.5" />
              {activeSession.freeTrial && freeRem > 0 ? `FREE ${fmt(freeRem)}` : `${fmt(activeSession.elapsedSec)} • ₹${billedInr}`}
            </div>
            <button
              onClick={() => setProKundliProfile(birthProfiles[0] || { name: activeSession.customerName, dob: '1999-09-07', tob: '14:45', city: 'New Delhi' })}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F4C44E]" /> Pro Kundli
            </button>
            <button
              onClick={() => setShowMallDrawer((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" /> AstroMall
            </button>
            <button
              onClick={() => setActiveSession((s) => (s ? { ...s, minimized: true } : null))}
              title="Minimize to Floating Bar"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleEndClick}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <PhoneOff className="w-3.5 h-3.5" /> End
            </button>
          </div>
        </div>

        {/* 1-Minute Exit Guard Banner */}
        {exitGuard && (
          <div className="px-4 py-2.5 bg-amber-500/15 border-b border-amber-400/40 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
            <span><strong>1-Minute Minimum Exit Guard:</strong> Ending before 01:00 still bills the upfront 1st minute (₹{activeSession.ratePerMin}). Continue ending?</span>
            <div className="flex gap-2">
              <button onClick={() => setExitGuard(false)} className="px-3 py-1 rounded-lg bg-slate-800 text-white cursor-pointer">Stay in Session</button>
              <button onClick={() => { setExitGuard(false); setRatingPrompt(true); }} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Confirm End</button>
            </div>
          </div>
        )}

        {/* Studio Body */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          <div className="flex-1 flex flex-col min-w-0">
            {(activeSession.mode === 'video' || activeSession.mode === 'call') && (
              <div className="p-3 bg-[#070B16] border-b border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {activeSession.mode === 'video' ? (
                    <div className="w-28 h-20 rounded-xl overflow-hidden bg-slate-900 border border-[#E5B23E]/30">
                      <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center animate-pulse">
                      <Mic className="w-5 h-5 text-indigo-300" />
                    </div>
                  )}
                  <div className="text-xs">
                    <div className="font-bold text-[#F4C44E]">Encrypted {activeSession.mode === 'video' ? 'HD Video' : 'Voice'} Connected</div>
                    <div className="text-slate-400">FLAG_SECURE & Screenshot Protection active on Android • WebRTC Live</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setMuted((m) => !m)} className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer">
                    {muted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
                  </button>
                  {activeSession.mode === 'video' && (
                    <button onClick={() => setCamOn((c) => !c)} className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer">
                      {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4 text-rose-400" />}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeSession.messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : m.sender === 'system' ? 'justify-center' : 'justify-start'}`}>
                  {m.sender === 'system' ? (
                    <div className="px-3 py-1.5 rounded-full bg-[#E5B23E]/10 border border-[#E5B23E]/25 text-[11px] text-[#FAD97E] flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" /> <span>{m.text}</span>
                    </div>
                  ) : (
                    <div className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm space-y-2 ${m.sender === 'user' ? 'gold-gradient text-slate-950 font-medium' : 'bg-slate-800/95 text-slate-100 border border-slate-700'}`}>
                      <div>{m.text}</div>
                      {m.productCard && !activeSession.isPartnerDesk && (
                        <button
                          onClick={() => placeAstromallOrder(m.productCard)}
                          className="w-full py-1.5 px-3 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Buy Now in Chat — ₹{m.productCard.priceInr}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Rating Prompt or Composer */}
            {ratingPrompt ? (
              <div className="p-4 bg-[#090F1E] border-t border-[#E5B23E]/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-[#F4C44E]">
                    {activeSession.isPartnerDesk ? 'Complete Partner Consultation' : `Rate ${activeSession.displayedAstrologer.name}`}
                  </div>
                  {!activeSession.isPartnerDesk && (
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} onClick={() => setRating(n)} className="cursor-pointer">
                          <Star className={`w-5 h-5 ${n <= rating ? 'fill-[#F4C44E] text-[#F4C44E]' : 'text-slate-600'}`} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {!activeSession.isPartnerDesk && (
                  <input
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Optional written review..."
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs outline-none"
                  />
                )}
                <div className="flex justify-end gap-2">
                  <button onClick={() => setRatingPrompt(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer">
                    Resume
                  </button>
                  <button
                    onClick={() => {
                      finishActiveConsultation(rating, reviewText);
                      setRatingPrompt(false);
                      setReviewText('');
                    }}
                    className="px-5 py-2 rounded-xl gold-gradient text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Finish & Sync Receipt (₹{billedInr})
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSend} className="p-3 bg-[#090F1E] border-t border-slate-800 flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type message (Anti-Bypass Guard blocks phones, UPI & links)..."
                  className="flex-1 bg-slate-900 border border-slate-700 focus:border-[#E5B23E] rounded-xl px-3.5 py-2.5 text-sm outline-none"
                />
                <button type="submit" className="px-4 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm flex items-center gap-1.5 cursor-pointer">
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            )}
          </div>

          {/* In-Chat AstroMall Drawer */}
          {showMallDrawer && (
            <div className="w-72 border-l border-slate-800 bg-[#080D1B] p-3.5 overflow-y-auto space-y-2.5">
              <div className="text-xs font-bold text-[#F4C44E] uppercase">In-Chat AstroMall</div>
              {astromallProducts.filter((p) => p.active && p.approvalStatus === 'approved').map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-white">{p.name}</div>
                  <div className="text-[11px] text-[#F4C44E] font-bold">₹{p.priceInr}</div>
                  <button
                    onClick={() => (activeSession.isPartnerDesk ? recommendProductInSession(p) : placeAstromallOrder(p))}
                    className="w-full py-1.5 rounded-lg gold-gradient text-slate-950 font-bold text-[11px] cursor-pointer"
                  >
                    {activeSession.isPartnerDesk ? 'Recommend in Chat' : 'Order Now'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
