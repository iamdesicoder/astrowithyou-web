import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PhoneOff, Send, ShieldAlert, Sparkles, Mic, MicOff, Video, VideoOff, Clock, Star } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { inspectMessageSafety } from '../services/safetyGuard';
import KundliChartSvg from './KundliChartSvg';

export default function ChatCallModal() {
  const { activeSession, walletBalance, finishConsultation, notify, setCrisisModal } = useAppState();
  const [elapsedSec, setElapsedSec] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [muted, setMuted] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [showKundli, setShowKundli] = useState(false);
  const [ratingPrompt, setRatingPrompt] = useState(false);
  const [rating, setRating] = useState(5);
  const videoRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!activeSession) return;
    setElapsedSec(0);
    setRatingPrompt(false);
    setMessages([
      {
        id: 'sys_1',
        sender: 'system',
        text: activeSession.freeTrial
          ? 'Connected! Your 3-minute FREE first consultation timer has started. Anti-Bypass Contact Guard is active.'
          : `Connected at ₹${activeSession.ratePerMin}/min. Atomic per-minute billing is synced with your Android & Web wallet.`,
      },
      {
        id: 'ast_1',
        sender: 'astrologer',
        text: `Namaste! I am ${activeSession.astrologer.name}. Please share your question or birth details so I can examine your chart.`,
      },
    ]);

    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    let localStream;
    if (activeSession.mode === 'video' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          localStream = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(() => {});
    }

    return () => {
      clearInterval(timer);
      localStream?.getTracks().forEach((t) => t.stop());
    };
  }, [activeSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!activeSession) return null;

  const freeRemaining = activeSession.freeTrial ? Math.max(0, 180 - elapsedSec) : 0;
  const billableSec = activeSession.freeTrial ? Math.max(0, elapsedSec - 180) : elapsedSec;
  const billedInr = billableSec > 0 ? Math.ceil(billableSec / 60) * activeSession.ratePerMin : 0;

  const sendMsg = (e) => {
    e.preventDefault();
    const check = inspectMessageSafety(input);
    if (!check.allowed) {
      if (check.type === 'crisis') {
        setCrisisModal(true);
      } else {
        notify(check.reason, 'danger');
      }
      return;
    }
    const userText = input.trim();
    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, sender: 'user', text: userText }]);
    setInput('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'astrologer',
          text: `Looking closely at your Lagna and Jupiter transit regarding "${userText.slice(0, 48)}${userText.length > 48 ? '...' : ''}" — the upcoming 90-day window strongly favors steady decisions and clear communication.`,
        },
      ]);
    }, 900);
  };

  const handleEndSession = () => {
    if (!ratingPrompt) {
      setRatingPrompt(true);
      return;
    }
    finishConsultation({
      session: activeSession,
      durationSec: elapsedSec,
      billedInr,
      messages,
    });
  };

  const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
      >
        <motion.div
          initial={{ scale: 0.96, y: 18 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-5xl h-[92vh] sm:h-[86vh] rounded-3xl glass-card overflow-hidden flex flex-col border border-[#E5B23E]/30 shadow-2xl"
        >
          {/* Top Bar */}
          <div className="px-4 py-3 bg-[#090F1E]/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-inner"
                style={{ backgroundColor: activeSession.astrologer.accent }}
              >
                {activeSession.astrologer.avatarInitials}
              </div>
              <div>
                <div className="font-semibold text-sm sm:text-base flex items-center gap-2">
                  {activeSession.astrologer.name}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300">
                    Live {activeSession.mode}
                  </span>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <span>₹{activeSession.ratePerMin}/min</span>
                  <span>•</span>
                  <span>Wallet: ₹{Math.max(0, walletBalance - billedInr)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-[#E5B23E]/30 text-xs font-mono flex items-center gap-1.5 text-[#F4C44E]">
                <Clock className="w-3.5 h-3.5" />
                {activeSession.freeTrial && freeRemaining > 0
                  ? `FREE ${fmt(freeRemaining)}`
                  : `${fmt(elapsedSec)} • ₹${billedInr}`}
              </div>
              <button
                onClick={() => setShowKundli((v) => !v)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F4C44E]" /> {showKundli ? 'Hide Chart' : 'Live Kundli'}
              </button>
              <button
                onClick={handleEndSession}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneOff className="w-3.5 h-3.5" /> End
              </button>
            </div>
          </div>

          {/* Main Studio Body */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Chat / Video Column */}
            <div className="flex-1 flex flex-col min-w-0">
              {(activeSession.mode === 'video' || activeSession.mode === 'call') && (
                <div className="p-3 bg-[#070B16] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {activeSession.mode === 'video' ? (
                      <div className="w-28 h-20 rounded-xl overflow-hidden bg-slate-900 border border-[#E5B23E]/30">
                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center animate-pulse">
                        <Mic className="w-5 h-5 text-indigo-300" />
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-semibold text-[#F4C44E]">
                        Encrypted {activeSession.mode === 'video' ? 'HD Video' : 'Crystal Audio'} Stream Active
                      </div>
                      <div className="text-[11px] text-slate-400">Powered by unified Agora / WebRTC room</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setMuted((m) => !m)}
                      className={`p-2 rounded-xl border text-xs cursor-pointer ${muted ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-slate-800 border-slate-700 text-slate-200'}`}
                    >
                      {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                    {activeSession.mode === 'video' && (
                      <button
                        onClick={() => setCamOn((c) => !c)}
                        className={`p-2 rounded-xl border text-xs cursor-pointer ${!camOn ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-slate-800 border-slate-700 text-slate-200'}`}
                      >
                        {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === 'user' ? 'justify-end' : m.sender === 'system' ? 'justify-center' : 'justify-start'}`}
                  >
                    {m.sender === 'system' ? (
                      <div className="px-3 py-1.5 rounded-full bg-[#E5B23E]/10 border border-[#E5B23E]/25 text-[11px] text-[#FAD97E] text-center flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>{m.text}</span>
                      </div>
                    ) : (
                      <div
                        className={`max-w-[82%] sm:max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          m.sender === 'user'
                            ? 'gold-gradient text-slate-950 font-medium rounded-br-sm'
                            : 'bg-slate-800/90 text-slate-100 border border-slate-700/70 rounded-bl-sm'
                        }`}
                      >
                        {m.text}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Composer or Rating Prompt */}
              {ratingPrompt ? (
                <div className="p-4 bg-[#090F1E] border-t border-[#E5B23E]/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#F4C44E]">Rate your consultation with {activeSession.astrologer.name}</div>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} onClick={() => setRating(n)} className="p-1 cursor-pointer">
                          <Star className={`w-5 h-5 ${n <= rating ? 'fill-[#F4C44E] text-[#F4C44E]' : 'text-slate-600'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setRatingPrompt(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
                    >
                      Resume
                    </button>
                    <button
                      onClick={handleEndSession}
                      className="px-5 py-2 rounded-xl gold-gradient text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Submit & Sync Receipt (₹{billedInr})
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={sendMsg} className="p-3 bg-[#090F1E] border-t border-slate-800 flex items-center gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type message (Anti-Bypass Guard blocks phones, UPI & links)..."
                    className="flex-1 bg-slate-900 border border-slate-700/80 focus:border-[#E5B23E] rounded-xl px-3.5 py-2.5 text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              )}
            </div>

            {/* Optional Side Kundli Drawer */}
            {showKundli && (
              <div className="hidden sm:flex w-80 border-l border-slate-800 bg-[#080D1B] p-4 flex-col overflow-y-auto">
                <KundliChartSvg title="Client Birth Chart" />
                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="text-[#F4C44E] font-semibold">Current Mahadasha</div>
                    <div>Jupiter — Saturn (Ends Nov 2027)</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="text-[#F4C44E] font-semibold">Lagna & Rashi</div>
                    <div>Mesha Lagna • Karka Rashi (Pushya)</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
