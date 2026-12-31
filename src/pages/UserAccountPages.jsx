import React, { useState } from 'react';
import {
  ShieldCheck, Smartphone, History, Heart, Sparkles, Lock, ShieldAlert,
  Ban, LifeBuoy, Send, CheckCircle2, Info,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { INDIAN_STATES, ZODIAC_AVATARS, APP_CONFIG } from '../config/appConfig';
import { OFFICIAL_SERVICES } from '../data/mockData';

export function WalletPage() {
  const { paidBalance, bonusBalance, walletBalance, transactions, rechargeWallet, user, setUser } = useAppState();
  const [customAmt, setCustomAmt] = useState('');
  const [txFilter, setTxFilter] = useState('all');

  const packs = [
    { amount: 100, bonus: 0, tag: 'Starter' },
    { amount: 200, bonus: 20, tag: '+10% Bonus' },
    { amount: 500, bonus: 75, tag: 'Most Popular' },
    { amount: 1000, bonus: 200, tag: '+20% Bonus' },
    { amount: 2000, bonus: 500, tag: 'Best Value' },
  ];

  const filteredTx = transactions.filter((t) => txFilter === 'all' || t.type === txFilter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-3xl glass-card p-5 border border-[#E5B23E]/35">
          <div className="text-xs text-slate-400">Total Usable Balance</div>
          <div className="text-3xl font-display font-bold text-[#F4C44E] mt-1">₹{walletBalance}</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1"><Smartphone className="w-3.5 h-3.5" /> Synced Web + Android</div>
        </div>
        <div className="rounded-3xl glass-card p-5">
          <div className="text-xs text-slate-400">Paid Balance (Consults + AstroMall + Gifts)</div>
          <div className="text-2xl font-bold text-white mt-1">₹{paidBalance}</div>
          <div className="text-[11px] text-slate-400 mt-1">Never expires • 100% usable everywhere</div>
        </div>
        <div className="rounded-3xl glass-card p-5">
          <div className="text-xs text-slate-400">Promo Bonus Balance (Consultations Only)</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">₹{bonusBalance}</div>
          <div className="text-[11px] text-slate-400 mt-1">Zero-loophole split: up to 20% per paid session</div>
        </div>
      </div>

      {/* GST Place-of-Supply State Verification */}
      <div className="rounded-2xl glass-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <ShieldCheck className="w-4 h-4 text-[#F4C44E]" />
          <span><strong>GST Place-of-Supply State:</strong> Verified for 18% GST Invoice Compliance (CGST/SGST or IGST)</span>
        </div>
        <select
          value={user.billingState || 'Delhi'}
          onChange={(e) => setUser((u) => ({ ...u, billingState: e.target.value }))}
          className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold"
        >
          {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Recharge Packs + Custom Amount */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#F4C44E]">Instant Razorpay Recharge Packs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {packs.map((p) => (
            <button key={p.amount} onClick={() => rechargeWallet(p.amount, p.bonus)} className="p-4 rounded-2xl glass-card glass-card-hover text-left cursor-pointer">
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold mb-2">{p.tag}</span>
              <div className="text-2xl font-bold text-white">₹{p.amount}</div>
              <div className="text-[11px] text-emerald-400 mt-1">{p.bonus > 0 ? `+ ₹${p.bonus} Promo Bonus` : 'Standard Pack'}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Incl. GST Est: ₹{Math.round(p.amount * 1.18)}</div>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = parseInt(customAmt, 10);
            if (!val || val < 50) return;
            rechargeWallet(val, 0);
            setCustomAmt('');
          }}
          className="flex gap-2 max-w-md"
        >
          <input type="number" min="50" value={customAmt} onChange={(e) => setCustomAmt(e.target.value)} placeholder="Custom recharge amount (min ₹50)..." className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm outline-none" />
          <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Add Cash</button>
        </form>
      </section>

      {/* Ledger */}
      <section className="rounded-3xl glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Unified Transaction Ledger</h2>
          <div className="flex gap-1.5">
            {['all', 'credit', 'debit'].map((f) => (
              <button key={f} onClick={() => setTxFilter(f)} className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${txFilter === f ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-400'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {filteredTx.map((tx) => (
            <div key={tx.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">{tx.title}</div>
                <div className="text-xs text-slate-400">{tx.date} • {tx.channel}</div>
              </div>
              <div className={`text-sm font-bold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {tx.type === 'credit' ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function HistoryPage() {
  const { orders, setOrders, remedies, bookSuggestedRemedy, astromallOrders, astrologers, startConsultation } = useAppState();
  const [tab, setTab] = useState('sessions');
  const [openId, setOpenId] = useState(orders[0]?.id || '');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">My History & Suggested Remedies</h1>
          <p className="text-xs text-slate-400">Complete Chat/Call transcripts, directly bookable Remedies & AstroMall orders</p>
        </div>
        <div className="flex gap-1.5">
          {[
            { id: 'sessions', label: `Chats & Calls (${orders.length})` },
            { id: 'remedies', label: `Suggested Remedies (${remedies.length})` },
            { id: 'mall', label: `AstroMall (${astromallOrders.length})` },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'sessions' && (
        <div className="space-y-3">
          {orders.map((o) => {
            const isOpen = openId === o.id;
            return (
              <div key={o.id} className="rounded-2xl glass-card overflow-hidden">
                <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <button onClick={() => setOpenId(isOpen ? '' : o.id)} className="flex items-center gap-3 text-left cursor-pointer">
                    <div className="w-10 h-10 rounded-xl bg-[#E5B23E]/15 text-[#F4C44E] flex items-center justify-center"><History className="w-5 h-5" /></div>
                    <div>
                      <div className="font-bold text-sm text-white">{o.displayedAstrologerName}</div>
                      <div className="text-xs text-slate-400">{o.mode.toUpperCase()} • {Math.max(1, Math.ceil(o.durationSec / 60))} min • {o.date}</div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#F4C44E]">₹{o.costInr}</span>
                    {o.refundStatus !== 'none' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300">Refund: {o.refundStatus}</span>
                    )}
                    <button
                      onClick={() => setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, favorite: !x.favorite } : x)))}
                      className="p-1.5 rounded-lg bg-slate-900 cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${o.favorite ? 'fill-rose-400 text-rose-400' : 'text-slate-500'}`} />
                    </button>
                    <button
                      onClick={() => {
                        const a = astrologers.find((x) => x.id === o.displayedAstrologerId) || astrologers[0];
                        startConsultation(a, o.mode === 'gift' ? 'chat' : o.mode);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
                    >
                      Re-Consult
                    </button>
                  </div>
                </div>
                {isOpen && o.messages?.length > 0 && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-800 space-y-1.5 bg-[#080D1B]">
                    {o.messages.map((m) => (
                      <div key={m.id} className="text-xs text-slate-300">
                        <span className="font-bold text-[#F4C44E] capitalize">{m.sender}: </span>{m.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'remedies' && (
        <div className="space-y-3">
          {remedies.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white">{r.title}</div>
                <div className="text-xs text-slate-400">Suggested by {r.astrologerName} • {r.date}</div>
                <p className="text-xs text-slate-300 mt-1">{r.instructions}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold text-[#F4C44E]">₹{r.priceInr}</span>
                {r.booked ? (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> BOOKED
                  </span>
                ) : (
                  <button onClick={() => bookSuggestedRemedy(r.id)} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                    Book Remedy (Paid Wallet)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'mall' && (
        <div className="space-y-2.5">
          {astromallOrders.map((o) => (
            <div key={o.id} className="p-4 rounded-2xl glass-card flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white">{o.productName}</div>
                <div className="text-xs text-slate-400">{o.id} • {o.date} • {o.shippingAddress}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#F4C44E]">₹{o.amountInr}</div>
                <div className="text-xs text-emerald-400 font-bold">{o.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfilePage({ onSelectSpecialty }) {
  const {
    user, setUser, astrologers, followingIds, favoriteAstroIds, blockedAstroIds, setBlockedAstroIds,
    birthProfiles, setProKundliProfile, setProfileAstroId, setAuthModalOpen, setOnboardingOpen,
    supportTickets, createSupportTicket, replySupportTicket, consentRecords,
    safetyReports, setSafetyReports, deletionRequests, setDeletionRequests,
    setActiveTab, logAdminAction, notify,
  } = useAppState();

  const [section, setSection] = useState('account');
  const [ticketSubj, setTicketSubj] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [ticketReplies, setTicketReplies] = useState({});
  const [safetyText, setSafetyText] = useState('');

  const myAstros = astrologers.filter((a) => followingIds.includes(a.id) || favoriteAstroIds.includes(a.id));
  const blockedAstros = astrologers.filter((a) => blockedAstroIds.includes(a.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Account, Saved Kundlis, Support & DPDP Privacy</h1>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'account', label: 'Edit Profile' },
            { id: 'my_astros', label: `My Astrologers (${myAstros.length})` },
            { id: 'kundlis', label: `Saved Kundlis (${birthProfiles.length})` },
            { id: 'support', label: `Support (${supportTickets.length})` },
            { id: 'about', label: 'Services & About' },
            { id: 'dpdp', label: 'Privacy & DPDP' },
          ].map((s) => (
            <button key={s.id} onClick={() => setSection(s.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${section === s.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {section === 'account' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl glass-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#F4C44E]">Edit Profile Details</h2>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Display Name</label>
              <input value={user.name} onChange={(e) => setUser((u) => ({ ...u, name: e.target.value }))} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Phone Number</label>
              <input value={user.phone} onChange={(e) => setUser((u) => ({ ...u, phone: e.target.value }))} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Zodiac Avatar</label>
              <select value={user.zodiacAvatar} onChange={(e) => setUser((u) => ({ ...u, zodiacAvatar: e.target.value }))} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm">
                {ZODIAC_AVATARS.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Default Shipping Address</label>
              <textarea rows={2} value={user.shippingAddress} onChange={(e) => setUser((u) => ({ ...u, shippingAddress: e.target.value }))} className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs" />
            </div>
            <button onClick={() => notify('Profile changes saved & synced!')} className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
              Save Changes
            </button>
          </div>

          <div className="rounded-3xl glass-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#F4C44E]">Portal Switching & Onboarding</h2>
            <p className="text-xs text-slate-400">Preview User, Astrologer Partner, or Admin Control & Transparency panels seamlessly.</p>
            <button onClick={() => setAuthModalOpen(true)} className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
              <Lock className="w-4 h-4 text-[#F4C44E]" /> Switch Portal (User • Partner • Admin)
            </button>
            <button onClick={() => setOnboardingOpen(true)} className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
              <Sparkles className="w-4 h-4 text-emerald-400" /> Re-run 5-Step Birth Onboarding
            </button>
          </div>
        </div>
      )}

      {section === 'my_astros' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {myAstros.map((a) => (
            <button key={a.id} onClick={() => setProfileAstroId(a.id)} className="text-left p-4 rounded-2xl glass-card glass-card-hover flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white" style={{ backgroundColor: a.accent }}>{a.avatarInitials}</div>
                <div>
                  <div className="font-bold text-sm text-white">{a.name}</div>
                  <div className="text-xs text-slate-400">{a.specialties.join(' • ')} • ₹{a.ratePerMin}/min</div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#F4C44E]">Open Profile →</span>
            </button>
          ))}
        </div>
      )}

      {section === 'kundlis' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {birthProfiles.map((bp) => (
            <div key={bp.id} className="p-4 rounded-2xl glass-card flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white">{bp.name} ({bp.gender})</div>
                <div className="text-xs text-slate-400">{bp.dob} • {bp.tob} • {bp.city}</div>
              </div>
              <button onClick={() => setProKundliProfile(bp)} className="px-3.5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                14-Tab Pro Kundli
              </button>
            </div>
          ))}
        </div>
      )}

      {section === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!ticketSubj.trim() || !ticketMsg.trim()) return;
              createSupportTicket(ticketSubj, ticketMsg);
              setTicketSubj('');
              setTicketMsg('');
            }}
            className="lg:col-span-5 rounded-3xl glass-card p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-sm text-[#F4C44E] flex items-center gap-1.5"><LifeBuoy className="w-4 h-4" /> New Support Ticket</h2>
            <input required value={ticketSubj} onChange={(e) => setTicketSubj(e.target.value)} placeholder="Subject (e.g., Wallet or Order query)" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <textarea required rows={3} value={ticketMsg} onChange={(e) => setTicketMsg(e.target.value)} placeholder="Describe your issue..." className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs" />
            <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Submit Ticket</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {supportTickets.map((t) => (
              <div key={t.id} className="rounded-2xl glass-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-white">{t.id}: {t.subject}</div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.status === 'OPEN' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{t.status}</span>
                </div>
                <div className="space-y-1.5 bg-[#090F1E] p-3 rounded-xl border border-slate-800 max-h-40 overflow-y-auto">
                  {t.messages.map((m) => (
                    <div key={m.id} className="text-xs text-slate-300">
                      <span className="font-bold text-[#F4C44E]">{m.sender}: </span>{m.text}
                    </div>
                  ))}
                </div>
                {t.status === 'OPEN' && (
                  <div className="flex gap-2">
                    <input
                      value={ticketReplies[t.id] || ''}
                      onChange={(e) => setTicketReplies((p) => ({ ...p, [t.id]: e.target.value }))}
                      placeholder="Reply to Admin Support..."
                      className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs"
                    />
                    <button
                      onClick={() => {
                        replySupportTicket(t.id, ticketReplies[t.id] || '');
                        setTicketReplies((p) => ({ ...p, [t.id]: '' }));
                      }}
                      className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Send
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'about' && (
        <div className="rounded-3xl glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#F4C44E] font-display text-lg font-bold"><Info className="w-5 h-5" /> Services & About {APP_CONFIG.appName}</div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {APP_CONFIG.appName} connects seekers worldwide with Aadhaar + Video-KYC verified Vedic Astrologers, Tarot Readers, KP Scholars & Vastu Consultants with transparent per-minute billing, zero fear-selling, and India DPDP 2023 privacy protections.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OFFICIAL_SERVICES.map((s) => (
              <button
                key={s.id}
                onClick={() => { onSelectSpecialty(s.filter); setActiveTab('astrologers'); }}
                className="text-left p-4 rounded-2xl bg-[#090F1E] border border-slate-800 hover:border-[#E5B23E]/50 cursor-pointer"
              >
                <div className="font-bold text-sm text-[#F4C44E]">{s.symbol} {s.title}</div>
                <div className="text-xs text-slate-400 mt-1">{s.subtitle}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {section === 'dpdp' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl glass-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#F4C44E] flex items-center gap-1.5"><Ban className="w-4 h-4" /> Blocked Astrologers ({blockedAstros.length})</h2>
            {blockedAstros.length === 0 ? (
              <div className="text-xs text-slate-400">You have not blocked any astrologers.</div>
            ) : (
              blockedAstros.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{a.name}</span>
                  <button onClick={() => setBlockedAstroIds((prev) => prev.filter((id) => id !== a.id))} className="px-3 py-1 rounded-lg bg-slate-800 text-emerald-300 font-bold cursor-pointer">
                    Unblock
                  </button>
                </div>
              ))
            )}

            <h3 className="font-bold text-xs text-[#F4C44E] pt-3">DPDP Consent Audit Trail</h3>
            {consentRecords.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 text-xs">
                <div className="font-bold text-white">{c.type}</div>
                <div className="text-slate-400">{c.acceptedAt} • Policy {c.version}</div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl glass-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#F4C44E] flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> Trust, Safety & Account Deletion</h2>
            <textarea rows={3} value={safetyText} onChange={(e) => setSafetyText(e.target.value)} placeholder="Report misconduct, fear-selling, or privacy concerns..." className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs" />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (!safetyText.trim()) return notify('Enter report details first.', 'danger');
                  setSafetyReports((prev) => [{ id: `sr_${Date.now()}`, reporterName: user.name, targetName: 'Platform Safety', category: 'User Safety Report', details: safetyText.trim(), status: 'OPEN', date: 'Just now' }, ...prev]);
                  logAdminAction('User', user.name, 'Safety', 'SAFETY_REPORT_FILED', safetyText.trim());
                  setSafetyText('');
                  notify('Safety report logged in Admin Finance & Safety panel.');
                }}
                className="flex-1 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
              >
                Submit Safety Report
              </button>
              <button
                onClick={() => {
                  setDeletionRequests((prev) => [{ id: `del_${Date.now()}`, userName: user.name, email: user.email, reason: 'User DPDP erasure request', status: 'PENDING', date: 'Just now' }, ...prev]);
                  logAdminAction('User', user.name, 'Safety', 'DPDP_DELETION_REQUESTED', user.email);
                  notify('DPDP Account & Data Deletion queued in Admin panel.');
                }}
                className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs cursor-pointer"
              >
                Request Deletion ({deletionRequests.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
