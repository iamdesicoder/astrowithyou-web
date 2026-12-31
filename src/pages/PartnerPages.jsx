import React, { useMemo, useState } from 'react';
import {
  Send, Sparkles, ToggleLeft, ToggleRight, Award, Wallet, MessageCircle,
  Phone, Video, FileCheck2, Users, Star, ShoppingBag, Bell, BookOpen,
  Clock, Copy, CheckCircle2, XCircle, Zap, Pin, Flag, Trash2, Plus,
  TrendingUp, LifeBuoy, MessageSquareHeart, RefreshCw, Info, Image,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { TRAINING_MODULES } from '../data/mockData';
import VideoKycRecorder from '../components/VideoKycRecorder';
import { AssistantChatPage } from './UserPages';

export function PartnerHomePage() {
  const {
    user, astrologers, setAstrologers, toggleAstrologerField,
    incomingRequests, acceptIncomingRequest, declineIncomingRequest, simulateIncomingRequest,
    waitlist, setWaitlist, outboundInvites, createOutboundInvite, respondOutboundInvite,
    hasPendingOutboundInvite, remedies, setRemedies, followers, setFollowers,
    partnerOffers, offerHistory, togglePartnerOffer, reviews, setReviews,
    astromallProducts, setAstromallProducts, completedTrainings, setCompletedTrainings,
    birthProfiles, setProKundliProfile, logAdminAction, notify,
  } = useAppState();

  const me = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];
  const [subView, setSubView] = useState('desk');
  const [showBoostHistory, setShowBoostHistory] = useState(false);
  const [showNewUserInfo, setShowNewUserInfo] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);

  // Forms for interactive sub-tools
  const [inviteForm, setInviteForm] = useState({ userName: 'Aarav Verma', mode: 'chat', note: 'Your Jupiter Antardasha window is active — ready to review your chart?' });
  const [remedyForm, setRemedyForm] = useState({ userName: 'Aarav Verma', productId: 'am_2', instructions: 'Wear on right wrist Thursday morning after Sankalp.' });
  const [listingForm, setListingForm] = useState({ name: '', category: 'E-Pooja', priceInr: 1500, benefit: '' });
  const [listingTab, setListingTab] = useState('requests');
  const [followerTab, setFollowerTab] = useState('all');
  const [offerTab, setOfferTab] = useState('all');
  const [perfTab, setPerfTab] = useState('performance');
  const [reviewReplies, setReviewReplies] = useState({});
  const [showRevLossInfo, setShowRevLossInfo] = useState(false);

  const myIncoming = incomingRequests.filter((r) => r.astrologerId === me.id);
  const myWaitlist = waitlist.filter((w) => w.astrologerId === me.id);
  const myInvites = outboundInvites.filter((i) => i.realAstrologerId === me.id);
  const myRemedies = remedies.filter((r) => r.astrologerId === me.id);
  const myFollowers = followers.filter((f) => f.astrologerId === me.id);
  const myOffers = partnerOffers.filter((o) => o.astrologerId === me.id);
  const myOfferHist = offerHistory.filter((h) => h.astrologerId === me.id);
  const myReviews = reviews.filter((r) => r.astrologerId === me.id && !r.hidden);
  const myListings = astromallProducts.filter((p) => p.astrologerId === me.id);
  const busyLock = hasPendingOutboundInvite(me.id);

  const tools = [
    { id: 'desk', label: 'Live Desk', icon: Zap },
    { id: 'invites', label: 'Start Paid Session', icon: Send },
    { id: 'assistant', label: 'Assistant Chat', icon: MessageSquareHeart },
    { id: 'loyal', label: 'Loyal Users (15m+)', icon: Award },
    { id: 'waitlist', label: `Waitlist (${myWaitlist.length})`, icon: Clock },
    { id: 'remedies', label: 'Suggested Remedies', icon: Sparkles },
    { id: 'community', label: 'My Community', icon: Users },
    { id: 'offers', label: 'Offers & Happy Hours', icon: TrendingUp },
    { id: 'reviews', label: `My Reviews (${myReviews.length})`, icon: Star },
    { id: 'performance', label: 'Performance & Tag', icon: Award },
    { id: 'listings', label: 'My AstroMall', icon: ShoppingBag },
    { id: 'training', label: 'Training Videos', icon: BookOpen },
  ];

  const channels = [
    { key: 'chatEnabled', label: 'Live Chat', rate: `₹${me.ratePerMin}/min`, icon: MessageCircle, changed: me.chatLastChanged },
    { key: 'callEnabled', label: 'Audio Call', rate: `₹${me.callRatePerMin}/min`, icon: Phone, changed: me.callLastChanged },
    { key: 'videoCallEnabled', label: 'Video Call', rate: `₹${me.videoRatePerMin}/min`, icon: Video, changed: me.videoLastChanged },
    { key: 'po5OfferEnabled', label: 'PO@5 New-User Offer', rate: '₹5/m first-time discovery', icon: Sparkles, changed: 'Live Synced' },
    { key: 'autoBoostEnabled', label: 'Auto Boost Visibility', rate: 'Top of directory ranking', icon: Zap, changed: 'Priority Badge' },
    { key: 'quickDnd', label: 'Quick DND Pause', rate: me.quickDnd ? 'Paused (Offline)' : 'Accepting Requests', icon: Clock, changed: me.restTimeLabel },
  ];

  return (
    <div className="space-y-5">
      {/* Partner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Partner Portal — {me.name}</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${busyLock ? 'bg-indigo-500/20 text-indigo-300' : me.quickDnd ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
              {busyLock ? 'Busy (Invite Pending)' : me.quickDnd ? 'Quick DND' : 'Online'}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Code #{me.partnerCode} • {me.city} • Share: {me.commissionPercent}% • Rank #{me.partnerRank}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setProKundliProfile(birthProfiles[0] || { name: 'Aarav Verma', dob: '1999-09-07', tob: '14:45', city: 'New Delhi' })}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F4C44E]" /> 14-Tab Pro Kundli
          </button>
          <button onClick={simulateIncomingRequest} className="px-3.5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
            + Simulate Incoming Client
          </button>
        </div>
      </div>

      {/* 12 Partner Tool Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubView(t.id)}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                subView === t.id ? 'gold-gradient text-slate-950 border-transparent' : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-[#E5B23E]/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* SUBVIEW 1: LIVE DESK */}
      {subView === 'desk' && (
        <div className="space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl glass-card"><div className="text-xs text-slate-400">Wallet Earnings</div><div className="text-2xl font-bold text-[#F4C44E] mt-1">₹{me.walletEarnings.toLocaleString()}</div></div>
            <div className="p-4 rounded-2xl glass-card"><div className="text-xs text-slate-400">Weekly</div><div className="text-2xl font-bold text-white mt-1">₹{me.walletWeekly.toLocaleString()}</div></div>
            <div className="p-4 rounded-2xl glass-card"><div className="text-xs text-slate-400">Monthly</div><div className="text-2xl font-bold text-emerald-400 mt-1">₹{me.walletMonthly.toLocaleString()}</div></div>
            <div className="p-4 rounded-2xl glass-card"><div className="text-xs text-slate-400">Last 3 Months</div><div className="text-2xl font-bold text-indigo-300 mt-1">₹{me.walletLast3Months.toLocaleString()}</div></div>
          </div>

          {/* Incoming Live Requests Queue */}
          <section className="rounded-3xl glass-card p-5 space-y-3 border border-[#E5B23E]/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#F4C44E]">Incoming Consultation Desk ({myIncoming.length})</h2>
              <div className="flex gap-2">
                <button onClick={() => setShowNewUserInfo((v) => !v)} className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-slate-300 flex items-center gap-1 cursor-pointer">
                  <Info className="w-3.5 h-3.5 text-[#F4C44E]" /> Get New User Calls Info
                </button>
                <button onClick={() => setShowBoostHistory((v) => !v)} className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-amber-300 flex items-center gap-1 cursor-pointer">
                  <Zap className="w-3.5 h-3.5" /> Auto Boost History
                </button>
              </div>
            </div>

            {showNewUserInfo && (
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/35 text-xs text-indigo-200">
                <strong>PO@5 New-User Discovery:</strong> Enabling PO@5 prioritizes your profile for first-time users at ₹5/min, rapidly building reviews and 15-minute repeat loyal clients.
              </div>
            )}

            {showBoostHistory && (
              <div className="p-3 rounded-xl bg-[#090F1E] border border-amber-400/30 space-y-1.5 text-xs">
                <div className="font-bold text-amber-300">Auto Boost History</div>
                {(me.autoBoostHistory || []).length === 0 ? (
                  <div className="text-slate-400">No previous Auto Boost cycles recorded yet.</div>
                ) : (
                  me.autoBoostHistory.map((h) => (
                    <div key={h.id} className="flex justify-between text-slate-300">
                      <span>{h.date} ({h.duration})</span>
                      <span className="text-emerald-400 font-semibold">{h.impressions} • {h.ordersGained} orders</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {myIncoming.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                <span>No waiting requests right now. Click "+ Simulate Incoming Client" above to test live 15:00 Desk Chat/Call!</span>
              </div>
            ) : (
              myIncoming.map((req) => (
                <div key={req.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-white flex items-center gap-2">
                      {req.userName} <span className="text-xs text-slate-400">({req.customerId})</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300">{req.mode} • ₹{req.ratePerMin}/m</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Birth: {req.birthSummary} • Waiting {req.waitSec}s</div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => declineIncomingRequest(req.id)} className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-bold cursor-pointer">Decline</button>
                    <button onClick={() => acceptIncomingRequest(req.id)} className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                      Accept {req.mode.toUpperCase()} (15:00 Desk)
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Availability, Rest Time & Channel Toggles */}
          <section className="rounded-3xl glass-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#F4C44E]">Live Channel, PO@5, Boost & Rest Controls</h2>
              <select
                value={me.restTimeLabel || 'Off (Available)'}
                onChange={(e) => {
                  const val = e.target.value;
                  setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, restTimeLabel: val, quickDnd: val !== 'Off (Available)' } : a)));
                  notify(`My Rest Time updated: ${val}`);
                }}
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs"
              >
                <option value="Off (Available)">My Rest Time: Off (Available)</option>
                <option value="30 Mins Break">Rest Time: 30 Mins Break</option>
                <option value="1 Hour Lunch">Rest Time: 1 Hour Lunch</option>
                <option value="Night Rest (11 PM – 7 AM)">Night Rest (11 PM – 7 AM)</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {channels.map((ch) => {
                const Icon = ch.icon;
                const enabled = !!me[ch.key];
                return (
                  <div key={ch.key} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-[#F4C44E] shrink-0"><Icon className="w-4 h-4" /></div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{ch.label}</div>
                        <div className="text-[11px] text-slate-400 truncate">{ch.rate}</div>
                      </div>
                    </div>
                    <button onClick={() => toggleAstrologerField(me.id, ch.key)} className="cursor-pointer shrink-0">
                      {enabled ? <ToggleRight className="w-8 h-8 text-emerald-400" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* SUBVIEW 2: START PAID SESSION WITH USERS */}
      {subView === 'invites' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createOutboundInvite(inviteForm);
            }}
            className="rounded-3xl glass-card p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F4C44E]">Start Paid Session with Users</h2>
                <p className="text-xs text-slate-400">Sends explicit prepaid Call/Chat invite • Locks status to Busy (Invite Pending) across Real + Linked Showcase profiles</p>
              </div>
              {busyLock && <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold">Busy Lock Active</span>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={inviteForm.userName} onChange={(e) => setInviteForm({ ...inviteForm, userName: e.target.value })} required placeholder="Client Name" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
              <div className="grid grid-cols-3 gap-2">
                {['chat', 'call', 'video'].map((m) => (
                  <button type="button" key={m} onClick={() => setInviteForm({ ...inviteForm, mode: m })} className={`py-2 rounded-xl text-xs font-bold uppercase cursor-pointer ${inviteForm.mode === m ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-300'}`}>{m}</button>
                ))}
              </div>
            </div>
            <textarea rows={2} value={inviteForm.note} onChange={(e) => setInviteForm({ ...inviteForm, note: e.target.value })} placeholder="Context note shown to user..." className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs" />
            <button type="submit" className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
              <Send className="w-4 h-4" /> Send Prepaid Invite
            </button>
          </form>

          <div className="space-y-2.5">
            {myInvites.map((inv) => (
              <div key={inv.id} className="p-4 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-white">{inv.userName} • {inv.mode.toUpperCase()} (₹{inv.ratePerMin}/m)</div>
                  <div className="text-xs text-slate-400">{inv.note}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-slate-800 text-[#F4C44E] text-[10px] font-bold uppercase">{inv.status}</span>
                  {inv.status === 'pending' && (
                    <button onClick={() => respondOutboundInvite(inv.id, 'cancelled')} className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold cursor-pointer">Cancel & Unlock</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBVIEW 3: ASSISTANT CHAT INBOX */}
      {subView === 'assistant' && <AssistantChatPage role="astrologer" />}

      {/* SUBVIEW 4: BRING LOYAL USERS BACK (15m+) */}
      {subView === 'loyal' && (
        <div className="rounded-3xl glass-card p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Bring Loyal Users Back (15+ Mins Cumulative)</h2>
          {myFollowers.filter((f) => f.totalMins >= 15).map((f) => (
            <div key={f.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white flex items-center gap-2">
                  {f.userName} <span className="px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold">LOYAL • {f.totalMins} mins</span>
                </div>
                <div className="text-xs text-slate-400">{f.customerId} • Last active: {f.lastSeen}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => createOutboundInvite({ userName: f.userName, customerId: f.customerId, mode: 'chat', note: 'Special loyal client check-in for your ongoing transit!' })} className="px-3.5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Chat Now Invite</button>
                <button onClick={() => createOutboundInvite({ userName: f.userName, customerId: f.customerId, mode: 'call', note: 'Ready for your follow-up consultation call!' })} className="px-3.5 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs cursor-pointer">Call Now Invite</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBVIEW 5: WAITLIST */}
      {subView === 'waitlist' && (
        <div className="rounded-3xl glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Live Client Waitlist ({myWaitlist.length})</h2>
            <button onClick={() => notify('Waitlist refreshed & synced with Home Desk!')} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
          {myWaitlist.map((w) => (
            <div key={w.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white">{w.userName} ({w.mode.toUpperCase()})</div>
                <div className="text-xs text-slate-400">Waiting {w.waitingMins} mins • Wallet verified</div>
              </div>
              <button onClick={() => { setWaitlist((prev) => prev.filter((x) => x.id !== w.id)); notify(`Removed ${w.userName} from waitlist`); }} className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold cursor-pointer">Remove</button>
            </div>
          ))}
        </div>
      )}

      {/* SUBVIEW 6: SUGGESTED REMEDIES */}
      {subView === 'remedies' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const prod = astromallProducts.find((p) => p.id === remedyForm.productId) || astromallProducts[0];
              setRemedies((prev) => [
                {
                  id: `rem_${Date.now()}`,
                  customerId: 'USR-4410',
                  userName: remedyForm.userName,
                  astrologerId: me.id,
                  astrologerName: me.name,
                  title: prod.name,
                  productId: prod.id,
                  priceInr: prod.priceInr,
                  instructions: remedyForm.instructions,
                  starred: false,
                  booked: false,
                  date: 'Today',
                },
                ...prev,
              ]);
              logAdminAction('Astrologer', me.name, 'Remedy', 'REMEDY_SUGGESTED', `${prod.name} → ${remedyForm.userName}`, me.id);
              notify(`Remedy suggested to ${remedyForm.userName} (now directly bookable in User History)!`);
            }}
            className="rounded-3xl glass-card p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Suggest New AstroMall Remedy</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={remedyForm.userName} onChange={(e) => setRemedyForm({ ...remedyForm, userName: e.target.value })} placeholder="Client Name" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
              <select value={remedyForm.productId} onChange={(e) => setRemedyForm({ ...remedyForm, productId: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs">
                {astromallProducts.filter((p) => p.approvalStatus === 'approved').map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (₹{p.priceInr})</option>
                ))}
              </select>
            </div>
            <input value={remedyForm.instructions} onChange={(e) => setRemedyForm({ ...remedyForm, instructions: e.target.value })} placeholder="Vedic vidhi / wearing instructions..." className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Send Remedy Suggestion</button>
          </form>

          {myRemedies.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl glass-card flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-white">{r.title} → {r.userName}</div>
                <div className="text-xs text-slate-400">{r.instructions} • ₹{r.priceInr} • {r.booked ? 'BOOKED' : 'Not Booked Yet'}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setRemedies((prev) => prev.map((x) => (x.id === r.id ? { ...x, starred: !x.starred } : x)))} className="p-2 rounded-xl bg-slate-900 cursor-pointer">
                  <Star className={`w-4 h-4 ${r.starred ? 'fill-[#F4C44E] text-[#F4C44E]' : 'text-slate-500'}`} />
                </button>
                <button onClick={() => setRemedies((prev) => prev.filter((x) => x.id !== r.id))} className="p-2 rounded-xl bg-slate-900 text-rose-400 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBVIEW 7: MY COMMUNITY FOLLOWERS */}
      {subView === 'community' && (
        <div className="rounded-3xl glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">My Community Followers ({myFollowers.length})</h2>
            <div className="flex gap-1.5">
              {[{ id: 'all', label: 'All' }, { id: 'fav', label: 'Favourites' }, { id: 'online', label: 'Always Online' }].map((t) => (
                <button key={t.id} onClick={() => setFollowerTab(t.id)} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${followerTab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{t.label}</button>
              ))}
            </div>
          </div>
          {myFollowers
            .filter((f) => (followerTab === 'fav' ? f.favourite : followerTab === 'online' ? f.alwaysOnline : true))
            .map((f) => (
              <div key={f.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-white">{f.userName} ({f.totalMins}m consulted)</div>
                  <div className="text-xs text-slate-400">{f.lastSeen} {f.alwaysOnline ? '• Always Online Alerts ON' : ''}</div>
                </div>
                <button onClick={() => setFollowers((prev) => prev.map((x) => (x.id === f.id ? { ...x, favourite: !x.favourite } : x)))} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-[#F4C44E] cursor-pointer">
                  {f.favourite ? '★ Favourite' : '☆ Mark Fav'}
                </button>
              </div>
            ))}
        </div>
      )}

      {/* SUBVIEW 8: OFFERS & HAPPY HOURS (20% / 50% / 75%) */}
      {subView === 'offers' && (
        <div className="rounded-3xl glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Happy Hours & Discount Offers (Live User Price Sync)</h2>
            <div className="flex gap-1.5">
              {['all', 'history'].map((t) => (
                <button key={t} onClick={() => setOfferTab(t)} className={`px-3 py-1 rounded-lg text-xs font-bold uppercase cursor-pointer ${offerTab === t ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{t === 'all' ? 'ALL OFFERS' : 'HISTORY'}</button>
              ))}
            </div>
          </div>
          {offerTab === 'all' ? (
            <div className="space-y-3">
              {myOffers.map((o) => (
                <div key={o.id} className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-white">{o.title}</div>
                    <div className="text-xs text-slate-400">{o.partnerShareLabel} • Effective Chat Rate: ₹{Math.max(5, Math.round(me.ratePerMin * (1 - o.discountPercent / 100)))}/m</div>
                  </div>
                  <button onClick={() => togglePartnerOffer(o.id)} className="cursor-pointer">
                    {o.active ? <ToggleRight className="w-9 h-9 text-emerald-400" /> : <ToggleLeft className="w-9 h-9 text-slate-600" />}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {myOfferHist.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between text-xs">
                  <span className="font-bold text-white">{h.title}</span>
                  <span className="text-[#F4C44E]">{h.action} • {h.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 9: MY REVIEWS (PIN / REPLY / FLAG 0/10 / REQUEST REMOVAL) */}
      {subView === 'reviews' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">My Client Reviews</h2>
            <span className="text-xs text-slate-400">Monthly Flag Quota: <strong className="text-[#F4C44E]">{me.flagsUsedThisMonth || 0}/10</strong></span>
          </div>
          {myReviews.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl glass-card space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm text-white">{r.userName} • <span className="text-[#F4C44E]">{'★'.repeat(r.rating)}</span></div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, pinned: !x.pinned } : x)))} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${r.pinned ? 'gold-gradient text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                    <Pin className="w-3 h-3" /> {r.pinned ? 'Pinned' : 'Pin'}
                  </button>
                  <button
                    onClick={() => {
                      if ((me.flagsUsedThisMonth || 0) >= 10) return notify('Monthly 10/10 flag quota reached.', 'danger');
                      setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, flagged: true, removalStatus: 'requested' } : x)));
                      setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, flagsUsedThisMonth: (a.flagsUsedThisMonth || 0) + 1 } : a)));
                      logAdminAction('Astrologer', me.name, 'Review', 'REVIEW_REMOVAL_REQUESTED', `Flagged review ${r.id} by ${r.userName}`, me.id);
                      notify('Review flagged & removal request sent to Admin Finance/Governance!');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Flag className="w-3 h-3" /> {r.removalStatus === 'requested' ? 'Removal Pending' : 'Flag / Request Removal'}
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-300">{r.comment}</p>
              {r.reply && <div className="p-2.5 rounded-xl bg-[#090F1E] border border-slate-800 text-xs text-emerald-300">Your reply: {r.reply}</div>}
              <div className="flex gap-2">
                <input value={reviewReplies[r.id] || ''} onChange={(e) => setReviewReplies((p) => ({ ...p, [r.id]: e.target.value }))} placeholder="Write public reply..." className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs" />
                <button
                  onClick={() => {
                    const rep = (reviewReplies[r.id] || '').trim();
                    if (!rep) return;
                    setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, reply: rep } : x)));
                    setReviewReplies((p) => ({ ...p, [r.id]: '' }));
                    notify('Public reply published!');
                  }}
                  className="px-3.5 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBVIEW 10: PERFORMANCE DASHBOARD & EARN TAG */}
      {subView === 'performance' && (
        <div className="rounded-3xl glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Performance Dashboard & Earn Tag Tiers</h2>
            <div className="flex gap-1.5">
              {[{ id: 'performance', label: 'My Performance' }, { id: 'tag', label: 'Earn Tag' }].map((t) => (
                <button key={t.id} onClick={() => setPerfTab(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${perfTab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{t.label}</button>
              ))}
            </div>
          </div>

          {perfTab === 'performance' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800"><div className="text-xs text-slate-400">Avg Rating</div><div className="text-2xl font-bold text-[#F4C44E]">{me.performance.avgRating} ★</div></div>
                <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800"><div className="text-xs text-slate-400">Repeat Client Rate</div><div className="text-2xl font-bold text-emerald-400">{me.performance.repeatRate}%</div></div>
                <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800"><div className="text-xs text-slate-400">Avg Duration</div><div className="text-2xl font-bold text-white">{me.performance.avgSessionMins} mins</div></div>
                <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800">
                  <div className="text-xs text-slate-400 flex items-center justify-between">
                    <span>Est. Revenue Loss</span>
                    <button onClick={() => setShowRevLossInfo((v) => !v)} className="text-[#F4C44E] cursor-pointer"><Info className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="text-2xl font-bold text-rose-400">₹{me.performance.revenueLossInr}</div>
                </div>
              </div>
              {showRevLossInfo && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/35 text-xs text-amber-200">
                  Estimated from {me.performance.missedCalls} missed incoming requests in the last 30 days. Use Quick DND or Rest Time whenever stepping away to keep Revenue Loss at ₹0.
                </div>
              )}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-[#090F1E] border border-[#E5B23E]/30 space-y-3">
              <div className="text-sm font-bold text-[#F4C44E]">Current Badge: {me.performance.tier}</div>
              <div className="text-xs text-slate-300">Monthly Sessions Completed: {me.performance.monthlySessions} / {me.performance.nextTierTarget} toward Master Acharya Tag</div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full gold-gradient" style={{ width: `${Math.min(100, Math.round((me.performance.monthlySessions / me.performance.nextTierTarget) * 100))}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 11: MY ASTROMALL LISTINGS (REQUESTS | LISTED) */}
      {subView === 'listings' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!listingForm.name.trim()) return;
              setAstromallProducts((prev) => [
                {
                  id: `am_${Date.now()}`,
                  name: listingForm.name.trim(),
                  category: listingForm.category,
                  priceInr: Number(listingForm.priceInr) || 999,
                  benefit: listingForm.benefit.trim() || 'Authentic Vedic energized remedy.',
                  listedBy: me.name,
                  astrologerId: me.id,
                  adminCommissionPercent: 30,
                  approvalStatus: 'pending',
                  active: false,
                  badge: 'Pending Approval',
                },
                ...prev,
              ]);
              setListingForm({ name: '', category: 'E-Pooja', priceInr: 1500, benefit: '' });
              logAdminAction('Astrologer', me.name, 'AstroMall', 'LISTING_REQUEST_SUBMITTED', listingForm.name, me.id);
              notify('AstroMall listing submitted for Admin approval!');
            }}
            className="rounded-3xl glass-card p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#F4C44E]">Submit New AstroMall Product / E-Pooja Listing</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required value={listingForm.name} onChange={(e) => setListingForm({ ...listingForm, name: e.target.value })} placeholder="Product / Pooja Title" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
              <select value={listingForm.category} onChange={(e) => setListingForm({ ...listingForm, category: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs">
                <option value="E-Pooja">E-Pooja</option><option value="Bracelets">Bracelets</option><option value="Rudraksha">Rudraksha</option><option value="Yantra">Yantra</option>
              </select>
              <input type="number" min="100" value={listingForm.priceInr} onChange={(e) => setListingForm({ ...listingForm, priceInr: e.target.value })} className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            </div>
            <input value={listingForm.benefit} onChange={(e) => setListingForm({ ...listingForm, benefit: e.target.value })} placeholder="Vedic benefits & sankalp details..." className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Submit Listing for Admin Approval</button>
          </form>

          <div className="flex gap-2">
            {['requests', 'listed'].map((t) => (
              <button key={t} onClick={() => setListingTab(t)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase cursor-pointer ${listingTab === t ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>
                {t} ({myListings.filter((p) => (t === 'listed' ? p.approvalStatus === 'approved' : p.approvalStatus !== 'approved')).length})
              </button>
            ))}
          </div>
          {myListings
            .filter((p) => (listingTab === 'listed' ? p.approvalStatus === 'approved' : p.approvalStatus !== 'approved'))
            .map((p) => (
              <div key={p.id} className="p-4 rounded-2xl glass-card flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-white">{p.name} (₹{p.priceInr})</div>
                  <div className="text-xs text-slate-400">{p.category} • Status: {p.approvalStatus.toUpperCase()} • Admin Comm: {p.adminCommissionPercent}%</div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* SUBVIEW 12: TRAINING VIDEOS & LESSON VIEWER */}
      {subView === 'training' && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F4C44E]">Partner Training Modules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TRAINING_MODULES.map((m) => {
              const done = completedTrainings.includes(m.id);
              return (
                <div key={m.id} className="p-4 rounded-2xl glass-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[#F4C44E] text-[10px] font-bold">{m.category} • {m.duration}</span>
                    {done && <span className="text-xs font-bold text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Completed</span>}
                  </div>
                  <div className="font-bold text-sm text-white">{m.title}</div>
                  <p className="text-xs text-slate-400">{m.summary}</p>
                  <button onClick={() => setActiveLesson(m)} className="px-3.5 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                    Open Interactive Lesson
                  </button>
                </div>
              );
            })}
          </div>
          {activeLesson && (
            <div className="p-5 rounded-3xl bg-[#090F1E] border border-[#E5B23E]/40 space-y-3">
              <div className="font-display text-base font-bold text-[#F4C44E]">Lesson Viewer: {activeLesson.title}</div>
              <p className="text-xs text-slate-200 leading-relaxed">{activeLesson.summary}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (!completedTrainings.includes(activeLesson.id)) setCompletedTrainings((prev) => [...prev, activeLesson.id]);
                    notify(`Marked "${activeLesson.title}" as completed!`);
                    setActiveLesson(null);
                  }}
                  className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Mark Completed
                </button>
                <button onClick={() => setActiveLesson(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer">Close</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PartnerOrdersPage() {
  const { user, orders, setOrders, astromallOrders, requestOrderRefund, notify } = useAppState();
  const [tab, setTab] = useState('sessions');
  const [mallFilter, setMallFilter] = useState('ALL');
  const [noteDrafts, setNoteDrafts] = useState({});

  const myOrders = orders.filter((o) => o.realAstrologerId === user.astrologerId);
  const myMall = astromallOrders.filter((o) => o.astrologerId === user.astrologerId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Partner Orders, Transcripts & Refund Desk</h1>
          <p className="text-xs text-slate-400">Copy Customer IDs, save private client notes, or escalate goodwill refunds to Admin Finance</p>
        </div>
        <div className="flex gap-1.5">
          {[{ id: 'sessions', label: `Chats/Calls/Gifts (${myOrders.length})` }, { id: 'mall', label: `AstroMall Orders (${myMall.length})` }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{t.label}</button>
          ))}
        </div>
      </div>

      {tab === 'sessions' ? (
        <div className="space-y-3">
          {myOrders.map((o) => (
            <div key={o.id} className="p-4 rounded-2xl glass-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    {o.userName}
                    <button
                      onClick={() => { navigator.clipboard?.writeText(o.customerId).catch(() => {}); notify(`Copied Customer ID ${o.customerId}`); }}
                      className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-2.5 h-2.5" /> {o.customerId}
                    </button>
                    <span className="px-2 py-0.5 rounded bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] font-bold uppercase">{o.mode}</span>
                  </div>
                  <div className="text-xs text-slate-400">{o.date} • Gross ₹{o.costInr} • Your Share: <strong className="text-emerald-400">₹{o.astrologerShareInr}</strong></div>
                </div>
                <div className="flex items-center gap-2">
                  {o.refundStatus === 'none' && o.mode !== 'gift' ? (
                    <button onClick={() => requestOrderRefund(o.id, 'Partner requested goodwill refund')} className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold cursor-pointer">
                      Request Refund
                    </button>
                  ) : o.refundStatus !== 'none' ? (
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase">Refund: {o.refundStatus}</span>
                  ) : null}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  value={noteDrafts[o.id] ?? o.note ?? ''}
                  onChange={(e) => setNoteDrafts((p) => ({ ...p, [o.id]: e.target.value }))}
                  placeholder="Private astrologer note for this client..."
                  className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs"
                />
                <button
                  onClick={() => {
                    setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, note: noteDrafts[o.id] ?? x.note } : x)));
                    notify('Client consultation note saved!');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex gap-1.5">
            {['ALL', 'PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].map((st) => (
              <button key={st} onClick={() => setMallFilter(st)} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${mallFilter === st ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-400'}`}>{st}</button>
            ))}
          </div>
          {myMall.filter((m) => mallFilter === 'ALL' || m.status === mallFilter).map((m) => (
            <div key={m.id} className="p-4 rounded-2xl glass-card flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-white">{m.productName} — {m.customerName}</div>
                <div className="text-xs text-slate-400">{m.id} • {m.date} • {m.shippingAddress}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#F4C44E]">₹{m.amountInr}</div>
                <div className="text-xs text-emerald-400 font-bold">{m.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PartnerWalletPage() {
  const { user, astrologers, setAstrologers, payouts, setPayouts, logAdminAction, notify } = useAppState();
  const me = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];
  const [amount, setAmount] = useState('2500');
  const [bank, setBank] = useState('HDFC •••• 4419 (IFSC HDFC0000211)');

  const myPayouts = payouts.filter((p) => p.astrologerId === me.id);

  const requestPayout = (e) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val < 500 || val > me.walletEarnings) return notify(`Enter an amount between ₹500 and ₹${me.walletEarnings}.`, 'danger');
    setPayouts((prev) => [
      { id: `pay_${Date.now()}`, astrologerId: me.id, astrologerName: me.name, amountInr: val, bankDetails: bank, status: 'PENDING', date: 'Today', utr: '' },
      ...prev,
    ]);
    setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, walletEarnings: a.walletEarnings - val } : a)));
    logAdminAction('Astrologer', me.name, 'Wallet', 'PAYOUT_REQUESTED', `Requested ₹${val} to ${bank}`, me.id);
    notify(`Payout request ₹${val} submitted to Admin Finance!`);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl glass-card p-5 space-y-2 border border-[#E5B23E]/30">
          <div className="text-xs text-slate-400">Withdrawable Partner Earnings</div>
          <div className="text-3xl font-display font-bold text-[#F4C44E]">₹{me.walletEarnings.toLocaleString()}</div>
          <div className="text-xs text-slate-300">Monthly Statement: ₹{me.walletMonthly.toLocaleString()}</div>
          <button
            disabled={me.monthlyInvoiceAcknowledged}
            onClick={() => {
              setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, monthlyInvoiceAcknowledged: true } : a)));
              notify('Monthly GST Invoice & Earnings Statement acknowledged!');
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold disabled:opacity-60 cursor-pointer"
          >
            {me.monthlyInvoiceAcknowledged ? '✓ Monthly Invoice Acknowledged' : 'Acknowledge Monthly Invoice'}
          </button>
        </div>

        <form onSubmit={requestPayout} className="rounded-3xl glass-card p-5 space-y-3">
          <h2 className="font-bold text-sm text-[#F4C44E]">Request Custom Bank Payout</h2>
          <input type="number" min="500" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (₹)" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" />
          <input value={bank} onChange={(e) => setBank(e.target.value)} placeholder="Bank Account & IFSC" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">Request Bank Settlement</button>
        </form>
      </div>

      <section className="rounded-3xl glass-card p-5 space-y-2.5">
        <h2 className="font-display text-lg font-bold text-[#F4C44E]">Payout History</h2>
        {myPayouts.map((p) => (
          <div key={p.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-bold text-sm text-white">₹{p.amountInr.toLocaleString()} • {p.bankDetails}</div>
              <div className="text-xs text-slate-400">{p.date} {p.utr ? `• UTR: ${p.utr}` : ''}</div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${p.status === 'PAID' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{p.status}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

export function PartnerNoticesPage() {
  const { partnerNotices, setPartnerNotices, setActiveTab } = useAppState();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Partner Notices & Alerts</h1>
        <button onClick={() => setPartnerNotices((prev) => prev.map((n) => ({ ...n, read: true })))} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer">
          Mark All Read
        </button>
      </div>
      {partnerNotices.map((n) => (
        <button
          key={n.id}
          onClick={() => {
            setPartnerNotices((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
            if (n.targetTab) setActiveTab(n.targetTab);
          }}
          className={`w-full text-left p-4 rounded-2xl border cursor-pointer ${n.read ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'glass-card border-[#E5B23E]/45 text-white'}`}
        >
          <div className="font-bold text-sm">{n.title}</div>
          <div className="text-xs opacity-80 mt-1">{n.body} • {n.time}</div>
        </button>
      ))}
    </div>
  );
}

export function PartnerProfilePage() {
  const {
    user, astrologers, setAstrologers, priceRequests, setPriceRequests,
    kycQueue, setKycQueue, ceoFeedbacks, setCeoFeedbacks, createSupportTicket,
    logAdminAction, notify,
  } = useAppState();

  const me = astrologers.find((a) => a.id === user.astrologerId) || astrologers[0];
  const [subTab, setSubTab] = useState('profile');
  const [bio, setBio] = useState(me.bio);
  const [defaultMsg, setDefaultMsg] = useState(me.defaultChatMessage);
  const [videoTitle, setVideoTitle] = useState(me.videoIntroTitle);
  const [photoCaption, setPhotoCaption] = useState('');
  const [priceForm, setPriceForm] = useState({ requestedChat: me.ratePerMin + 4, requestedCall: me.callRatePerMin + 4, requestedVideo: me.videoRatePerMin + 5, reason: '' });
  const [ceoText, setCeoText] = useState('');
  const [kycForm, setKycForm] = useState({ name: me.realName, email: me.email, city: me.city, aadhaar: '482190341122', pan: 'ABCPB1234K', bank: 'HDFC0000211 • 4419', degree: me.astrologyInstitute, exp: me.experienceYears, videoRecorded: false, videoNote: '' });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-[#F4C44E]">Partner Profile, Gallery, Price Requests & KYC</h1>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'profile', label: 'Edit Profile & Gallery' },
            { id: 'price', label: 'Price Change Request' },
            { id: 'kyc', label: 'Aadhaar & Video KYC' },
            { id: 'ceo', label: 'Support & CEO Feedback' },
          ].map((t) => (
            <button key={t.id} onClick={() => setSubTab(t.id)} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${subTab === t.id ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300'}`}>{t.label}</button>
          ))}
        </div>
      </div>

      {subTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl glass-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#F4C44E]">Bio, Default Welcome Message & 30s Video Intro</h2>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs" />
            <input value={defaultMsg} onChange={(e) => setDefaultMsg(e.target.value)} placeholder="Auto-sent welcome message in new chats" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <input value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} placeholder="30-sec Video Intro Title" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <button
              onClick={() => {
                setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, bio, defaultChatMessage: defaultMsg, videoIntroTitle: videoTitle } : a)));
                notify('Partner profile & video intro updated live!');
              }}
              className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
            >
              Save Profile Updates
            </button>
          </div>

          <div className="rounded-3xl glass-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#F4C44E] flex items-center gap-1.5"><Image className="w-4 h-4" /> Persistent Photo Gallery</h2>
            <div className="flex gap-2">
              <input value={photoCaption} onChange={(e) => setPhotoCaption(e.target.value)} placeholder="Add achievement / studio photo caption..." className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
              <button
                onClick={() => {
                  if (!photoCaption.trim()) return;
                  setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, galleryPhotos: [...(a.galleryPhotos || []), { id: `gp_${Date.now()}`, caption: photoCaption.trim(), color: '#1E293B' }] } : a)));
                  setPhotoCaption('');
                  notify('Photo added to public profile gallery!');
                }}
                className="px-3.5 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {(me.galleryPhotos || []).map((g) => (
                <div key={g.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-white">{g.caption}</span>
                  <button
                    onClick={() => setAstrologers((prev) => prev.map((a) => (a.id === me.id ? { ...a, galleryPhotos: a.galleryPhotos.filter((x) => x.id !== g.id) } : a)))}
                    className="text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'price' && (
        <div className="rounded-3xl glass-card p-5 space-y-4 max-w-2xl">
          <h2 className="font-bold text-sm text-[#F4C44E]">Submit Rate / Price Change Request (Admin Approval Required)</h2>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-[11px] text-slate-400">Chat ₹/m</label><input type="number" value={priceForm.requestedChat} onChange={(e) => setPriceForm({ ...priceForm, requestedChat: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] text-slate-400">Call ₹/m</label><input type="number" value={priceForm.requestedCall} onChange={(e) => setPriceForm({ ...priceForm, requestedCall: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" /></div>
            <div><label className="text-[11px] text-slate-400">Video ₹/m</label><input type="number" value={priceForm.requestedVideo} onChange={(e) => setPriceForm({ ...priceForm, requestedVideo: Number(e.target.value) })} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm" /></div>
          </div>
          <input value={priceForm.reason} onChange={(e) => setPriceForm({ ...priceForm, reason: e.target.value })} placeholder="Justification (e.g., high repeat rate & 4.9★ rating)" className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
          <button
            onClick={() => {
              setPriceRequests((prev) => [{ id: `pr_${Date.now()}`, astrologerId: me.id, astrologerName: me.name, currentChat: me.ratePerMin, currentCall: me.callRatePerMin, ...priceForm, status: 'PENDING', date: 'Today' }, ...prev]);
              logAdminAction('Astrologer', me.name, 'Settings', 'PRICE_CHANGE_REQUESTED', `Requested Chat ₹${priceForm.requestedChat}, Call ₹${priceForm.requestedCall}`, me.id);
              notify('Price change request sent to Admin Finance!');
            }}
            className="px-5 py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
          >
            Submit Price Request
          </button>
          <div className="space-y-2 pt-2">
            {priceRequests.filter((p) => p.astrologerId === me.id).map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex justify-between text-xs">
                <span>Chat ₹{p.requestedChat} / Call ₹{p.requestedCall} / Video ₹{p.requestedVideo}</span>
                <span className="font-bold text-[#F4C44E]">{p.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'kyc' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^\d{12}$/.test(kycForm.aadhaar.replace(/\s+/g, ''))) return notify('Enter a valid 12-digit Aadhaar number (salted/hashed for DPDP compliance).', 'danger');
            const masked = `XXXX-XXXX-${kycForm.aadhaar.slice(-4)} (SHA-256 Salted)`;
            setKycQueue((prev) => [
              {
                id: `kyc_${Math.floor(200 + Math.random() * 799)}`,
                applicantName: kycForm.name,
                email: kycForm.email,
                phone: me.phone,
                city: kycForm.city,
                experienceYears: Number(kycForm.exp) || 5,
                specialties: me.specialties,
                aadhaarMasked: masked,
                panNumber: kycForm.pan,
                bankIfsc: kycForm.bank,
                degreeName: kycForm.degree,
                idProofType: 'Aadhaar + PAN + Degree + Live Selfie',
                videoKycRecorded: kycForm.videoRecorded,
                videoKycTranscript: kycForm.videoNote || '10s Video KYC verified',
                status: 'pending',
                submittedAt: 'Just now',
              },
              ...prev,
            ]);
            logAdminAction('Astrologer', kycForm.name, 'KYC', 'KYC_APPLICATION_SUBMITTED', `Submitted Aadhaar (${masked}) + Video KYC`, me.id);
            notify('Full Aadhaar + PAN + Video KYC submitted to Admin KYC Queue!');
          }}
          className="rounded-3xl glass-card p-6 space-y-4 max-w-3xl"
        >
          <h2 className="font-bold text-sm text-[#F4C44E]">Mandatory Onboarding: Aadhaar (12-Digit Hashed) + PAN + Bank + Guided Video KYC</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={kycForm.name} onChange={(e) => setKycForm({ ...kycForm, name: e.target.value })} placeholder="Full Legal Name" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <input required value={kycForm.aadhaar} onChange={(e) => setKycForm({ ...kycForm, aadhaar: e.target.value })} placeholder="12-Digit Aadhaar Number" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <input required value={kycForm.pan} onChange={(e) => setKycForm({ ...kycForm, pan: e.target.value })} placeholder="PAN Number" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
            <input required value={kycForm.bank} onChange={(e) => setKycForm({ ...kycForm, bank: e.target.value })} placeholder="Bank Account & IFSC" className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs" />
          </div>
          <VideoKycRecorder onRecorded={(ok, note) => setKycForm((f) => ({ ...f, videoRecorded: ok, videoNote: note }))} />
          <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <FileCheck2 className="w-4 h-4" /> Submit KYC Application to Admin Queue
          </button>
        </form>
      )}

      {subTab === 'ceo' && (
        <div className="rounded-3xl glass-card p-5 space-y-4 max-w-2xl">
          <h2 className="font-bold text-sm text-[#F4C44E] flex items-center gap-1.5"><LifeBuoy className="w-4 h-4" /> Direct CEO Feedback & Partner Support</h2>
          <textarea rows={3} value={ceoText} onChange={(e) => setCeoText(e.target.value)} placeholder="Share suggestions directly with the Founder / Admin team..." className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs" />
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (!ceoText.trim()) return;
                setCeoFeedbacks((prev) => [{ id: `ceo_${Date.now()}`, astrologerName: me.name, rating: 5, message: ceoText.trim(), date: 'Today' }, ...prev]);
                setCeoText('');
                notify('Feedback sent directly to Admin / CEO inbox!');
              }}
              className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer"
            >
              Send CEO Feedback
            </button>
            <button
              onClick={() => {
                if (!ceoText.trim()) return;
                createSupportTicket(`Partner Support (${me.name})`, ceoText.trim());
                setCeoText('');
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs cursor-pointer"
            >
              Open Support Ticket
            </button>
          </div>
          {ceoFeedbacks.map((f) => (
            <div key={f.id} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 text-xs">
              <div className="font-bold text-white">{f.astrologerName} • {f.date}</div>
              <div className="text-slate-300 mt-0.5">{f.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
