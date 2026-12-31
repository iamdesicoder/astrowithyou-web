import React, { useState } from 'react';
import {
  X, Star, Heart, UserPlus, UserCheck, MessageCircle, Phone, Video,
  Gift, ShieldAlert, Ban, Play, Pin, MessageSquareHeart,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { VIRTUAL_GIFTS } from '../data/mockData';

export default function UserAstrologerProfileModal() {
  const {
    profileAstroId, setProfileAstroId, astrologers, resolveRealAstrologer,
    getEffectiveChannelRate, getEffectiveAstrologerStatus,
    followingIds, setFollowingIds, favoriteAstroIds, setFavoriteAstroIds,
    blockedAstroIds, setBlockedAstroIds, reviews, setReviews,
    assistantThreads, startConsultation, sendVirtualGift, setActiveTab,
    user, safetyReports, setSafetyReports, logAdminAction, notify,
  } = useAppState();

  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [showVideoIntro, setShowVideoIntro] = useState(false);

  const astro = astrologers.find((a) => a.id === profileAstroId);
  if (!astro) return null;

  const realAstro = resolveRealAstrologer(astro);
  const status = getEffectiveAstrologerStatus(astro);
  const chatRate = getEffectiveChannelRate(astro, 'chat');
  const callRate = getEffectiveChannelRate(astro, 'call');
  const videoRate = getEffectiveChannelRate(astro, 'video');

  const isFollowing = followingIds.includes(astro.id);
  const isFavorite = favoriteAstroIds.includes(astro.id);
  const isBlocked = blockedAstroIds.includes(astro.id);

  const astroReviews = reviews
    .filter((r) => !r.hidden && (r.displayedAstrologerId === astro.id || r.astrologerId === realAstro.id))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const unlockedThread = assistantThreads.find((t) => t.displayedAstrologerId === astro.id);

  const toggleFollow = () => {
    setFollowingIds((prev) => (isFollowing ? prev.filter((id) => id !== astro.id) : [...prev, astro.id]));
    notify(isFollowing ? `Unfollowed ${astro.name}` : `Now following ${astro.name}!`);
  };

  const toggleFavorite = () => {
    setFavoriteAstroIds((prev) => (isFavorite ? prev.filter((id) => id !== astro.id) : [...prev, astro.id]));
    notify(isFavorite ? `Removed ${astro.name} from Favorites` : `Added ${astro.name} to Favorites!`);
  };

  const toggleBlock = () => {
    setBlockedAstroIds((prev) => (isBlocked ? prev.filter((id) => id !== astro.id) : [...prev, astro.id]));
    logAdminAction('User', user.name, 'Safety', isBlocked ? 'UNBLOCKED_ASTROLOGER' : 'BLOCKED_ASTROLOGER', astro.name, realAstro.id);
    notify(isBlocked ? `Unblocked ${astro.name}` : `Blocked ${astro.name}. You won't receive invites from them.`);
  };

  const handleReport = () => {
    setSafetyReports((prev) => [
      {
        id: `sr_${Date.now()}`,
        reporterName: user.name,
        targetName: astro.name,
        category: 'Profile / Conduct Report',
        details: `Reported from Astrologer Profile screen (${astro.id}).`,
        status: 'OPEN',
        date: 'Just now',
      },
      ...prev,
    ]);
    logAdminAction('User', user.name, 'Safety', 'SAFETY_REPORT_FILED', `Reported ${astro.name}`, realAstro.id);
    notify(`Safety report submitted for ${astro.name}. Admin Trust & Safety notified.`);
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    setReviews((prev) => [
      {
        id: `rev_${Date.now()}`,
        astrologerId: realAstro.id,
        displayedAstrologerId: astro.id,
        userName: user.name,
        rating: reviewRating,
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
    setReviewText('');
    logAdminAction('User', user.name, 'Review', 'USER_REVIEW_POSTED', `${reviewRating}★ for ${astro.name}`, realAstro.id);
    notify('Review posted! Visible immediately to Partner & Users.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-3xl max-h-[92vh] rounded-3xl glass-card border border-[#E5B23E]/35 flex flex-col overflow-hidden shadow-2xl">
        {/* Top Banner */}
        <div className="p-5 bg-[#090F1E] border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0 shadow-lg" style={{ backgroundColor: astro.accent }}>
              {astro.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white">{astro.name}</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E5B23E]/15 text-[#F4C44E] text-xs font-bold">
                  <Star className="w-3 h-3 fill-[#F4C44E]" /> {astro.rating}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${status === 'online' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                  {status === 'busy_invite' ? 'Busy (Invite Pending)' : status}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {astro.specialties.join(' • ')} | {astro.experienceYears} yrs • {astro.languages.join(', ')}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {astro.astrologyInstitute} • {astro.totalOrders.toLocaleString()} consultations completed
              </div>
            </div>
          </div>
          <button onClick={() => setProfileAstroId(null)} className="p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Action Strip: Follow, Favorite, Video Intro, Block, Report */}
          <div className="flex flex-wrap gap-2">
            <button onClick={toggleFollow} className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${isFollowing ? 'gold-gradient text-slate-950' : 'bg-slate-800 text-slate-200'}`}>
              {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <button onClick={toggleFavorite} className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${isFavorite ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300' : 'bg-slate-800 text-slate-200'}`}>
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-400' : ''}`} />
              {isFavorite ? 'Favorited' : 'Favorite'}
            </button>
            <button onClick={() => setShowVideoIntro((v) => !v)} className="px-3.5 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/35 text-indigo-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Play className="w-3.5 h-3.5" /> 30s Video Intro
            </button>
            {unlockedThread && (
              <button
                onClick={() => { setProfileAstroId(null); setActiveTab('assistant'); }}
                className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquareHeart className="w-3.5 h-3.5" /> Free Assistant Chat
              </button>
            )}
            <button onClick={toggleBlock} className="ml-auto px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
              <Ban className="w-3.5 h-3.5 text-rose-400" /> {isBlocked ? 'Unblock' : 'Block'}
            </button>
            <button onClick={handleReport} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Report
            </button>
          </div>

          {showVideoIntro && (
            <div className="p-4 rounded-2xl bg-[#090F1E] border border-indigo-400/40 text-xs text-slate-200 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-indigo-300">▶ Playing: {astro.videoIntroTitle || '30-Second Partner Introduction'}</div>
                <div className="text-slate-400 mt-1">"Namaste! I specialize in {astro.specialties.join(', ')} with {astro.experienceYears} years of practice."</div>
              </div>
              <button onClick={() => setShowVideoIntro(false)} className="px-3 py-1 rounded-lg bg-slate-800 cursor-pointer">Close</button>
            </div>
          )}

          {/* Bio & Gallery */}
          <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2">
            <div className="text-xs uppercase tracking-wider text-[#F4C44E] font-bold">About {astro.name}</div>
            <p className="text-sm text-slate-300 leading-relaxed">{astro.bio}</p>
            {astro.galleryPhotos?.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                {astro.galleryPhotos.map((g) => (
                  <div key={g.id} className="p-3 rounded-xl text-[11px] font-semibold text-white border border-white/10" style={{ backgroundColor: g.color || '#1E293B' }}>
                    {g.caption}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Consult CTAs with Struck-Through Offer Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { mode: 'chat', label: 'Chat Now', icon: MessageCircle, rate: chatRate, enabled: astro.chatEnabled },
              { mode: 'call', label: 'Audio Call', icon: Phone, rate: callRate, enabled: astro.callEnabled },
              { mode: 'video', label: 'Video Call', icon: Video, rate: videoRate, enabled: astro.videoCallEnabled },
            ].map((ch) => {
              const Icon = ch.icon;
              return (
                <button
                  key={ch.mode}
                  disabled={!ch.enabled}
                  onClick={() => {
                    setProfileAstroId(null);
                    startConsultation(astro, ch.mode);
                  }}
                  className="p-3.5 rounded-2xl gold-gradient text-slate-950 font-bold text-xs flex flex-col items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5"><Icon className="w-4 h-4" /> {ch.label}</div>
                  <div>
                    {ch.rate.discountPercent > 0 && (
                      <span className="line-through opacity-70 mr-1.5">₹{ch.rate.base}</span>
                    )}
                    <span>₹{ch.rate.effective}/min</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Send Virtual Gift */}
          <div className="p-4 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-[#F4C44E] flex items-center gap-1.5">
              <Gift className="w-4 h-4" /> Send Sacred Virtual Gift
            </div>
            <div className="flex flex-wrap gap-2">
              {VIRTUAL_GIFTS.map((g) => (
                <button
                  key={g.id}
                  onClick={() => sendVirtualGift(astro, g)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{g.emoji}</span> <span>{g.name}</span> <span className="text-[#F4C44E] font-bold">₹{g.priceInr}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reviews + Write Review */}
          <div className="space-y-3">
            <div className="text-sm font-bold text-[#F4C44E]">Verified Client Reviews ({astroReviews.length})</div>
            <form onSubmit={submitReview} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-2.5">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setReviewRating(n)} className="cursor-pointer">
                    <Star className={`w-4 h-4 ${n <= reviewRating ? 'fill-[#F4C44E] text-[#F4C44E]' : 'text-slate-600'}`} />
                  </button>
                ))}
                <span className="text-xs text-slate-400 ml-2">Write a review</span>
              </div>
              <div className="flex gap-2">
                <input
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your consultation experience..."
                  className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs outline-none"
                />
                <button type="submit" className="px-4 py-2 rounded-xl gold-gradient text-slate-950 font-bold text-xs cursor-pointer">
                  Post
                </button>
              </div>
            </form>

            {astroReviews.map((r) => (
              <div key={r.id} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    {r.userName}
                    {r.pinned && <span className="px-1.5 py-0.5 rounded bg-[#E5B23E]/15 text-[#F4C44E] text-[10px] flex items-center gap-0.5"><Pin className="w-2.5 h-2.5" /> Pinned</span>}
                  </div>
                  <span className="text-[#F4C44E] font-bold">{'★'.repeat(r.rating)} • {r.date}</span>
                </div>
                <p className="text-xs text-slate-300">{r.comment}</p>
                {r.reply && (
                  <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-emerald-300">
                    <strong>{astro.name} replied:</strong> {r.reply}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
