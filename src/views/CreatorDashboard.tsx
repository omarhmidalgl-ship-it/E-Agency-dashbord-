import React, { useState, useRef } from 'react';
import {
  TrendingUp,
  ThumbsUp,
  MessageSquare,
  Eye,
  Sparkles,
  CheckCircle2,
  Camera,
} from 'lucide-react';
import type { User, CreatorProfile, ContentDraft } from '../db/mockData';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface CreatorDashboardProps {
  currentUser: User;
  creators: CreatorProfile[];
  drafts: ContentDraft[];
  updateCreatorProfile: (profile: CreatorProfile) => void;
  addDraft: (draft: Omit<ContentDraft, 'id'>) => void;
}

export const CreatorDashboard: React.FC<CreatorDashboardProps> = ({
  currentUser,
  creators,
  drafts,
  updateCreatorProfile,
  addDraft,
}) => {
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<ContentDraft['platform']>('instagram');
  const [type, setType] = useState<ContentDraft['type']>('reel');
  const [caption, setCaption] = useState('');

  // Find creator profile matching the current user
  const profile = creators.find((c) => c.userId === currentUser.id);

  // Profile fields state
  const [bio, setBio] = useState(profile?.bio || '');
  const [portfolio, setPortfolio] = useState(profile?.portfolioUrl || '');
  const [instaHandle, setInstaHandle] = useState(profile?.platforms.instagram || '');
  const [tiktokHandle, setTiktokHandle] = useState(profile?.platforms.tiktok || '');
  const [ytHandle, setYtHandle] = useState(profile?.platforms.youtube || '');
  const [avatarPreview, setAvatarPreview] = useState<string>(profile?.avatarUrl || currentUser.avatar || '');
  const [profileSaved, setProfileSaved] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  if (!profile) {
    return (
      <div className="glass-panel p-12 rounded-2xl text-center">
        <h4 className="text-white font-semibold">No profile linked</h4>
        <p className="text-slate-400 text-xs mt-1">Please ask your system admin to assign your user to a creator profile.</p>
      </div>
    );
  }

  // Filter drafts for this creator
  const creatorDrafts = drafts.filter((d) => d.creatorId === profile.id);

  const handleSubmitDraft = (e: React.FormEvent) => {
    e.preventDefault();
    addDraft({
      creatorId: profile.id,
      title,
      platform,
      type,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      fileUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-applying-makeup-makeup-artist-concept-40243-large.mp4', // Mock URL
      caption,
    });
    // Reset
    setTitle('');
    setCaption('');
    setShowSubmitModal(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarPreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCreatorProfile({
      ...profile,
      bio,
      portfolioUrl: portfolio,
      avatarUrl: avatarPreview,
      platforms: {
        instagram: instaHandle,
        tiktok: tiktokHandle,
        youtube: ytHandle,
      },
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const getStatusBadgeColor = (status: ContentDraft['status']) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      case 'submitted':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'reviewing':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'published':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  // AI Recommendations Engine simulation
  const getAIRecommendations = () => {
    const category = profile.category.toLowerCase();
    if (category.includes('tech')) {
      return {
        bestTime: 'Tuesdays & Thursdays, 3:00 PM - 6:00 PM EST',
        hashtags: '#techreview #gamingsetup #gadgetunboxing #pcrebuild',
        consistencyScore: 92,
        strategy: 'Focus on long-form YouTube comparisons followed by 3 vertical Shorts summarizing key points. Keyboard sound tests perform exceptionally well right now.'
      };
    } else if (category.includes('beauty') || category.includes('fashion')) {
      return {
        bestTime: 'Wednesdays & Sundays, 5:00 PM - 8:00 PM EST',
        hashtags: '#skincareroutine #glowoil #makeuptutorial #grwm #ootd',
        consistencyScore: 88,
        strategy: 'Post "Get Ready With Me" (GRWM) format reels showing cosmetic packaging details. Include a high-contrast skin transitions in the first 2 seconds.'
      };
    } else if (category.includes('fitness')) {
      return {
        bestTime: 'Mondays & Saturdays, 7:00 AM - 9:00 AM EST',
        hashtags: '#workoutroutine #mealprep #homeworkout #fitnessjourney',
        consistencyScore: 95,
        strategy: 'Highlight macro-friendly meal prep tutorials under 30 seconds. Early morning workouts capitalize on start-of-week motivation spikes.'
      };
    } else {
      return {
        bestTime: 'Daily, 12:00 PM - 2:00 PM EST',
        hashtags: '#influencerstyle #contentcreators #lifestylevlogs',
        consistencyScore: 80,
        strategy: 'Incorporate lifestyle snippets into your daily stories. Focus on audience Q&A templates to boost comments and engagement ratios.'
      };
    }
  };

  const aiAdvice = getAIRecommendations();

  return (
    <div className="space-y-8 animate-fade-in">

      {/* ── Profile Hero ── */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        {/* Banner gradient */}
        <div className="h-24 bg-gradient-to-r from-violet-900/60 via-violet-800/40 to-rose-900/40 relative">
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)',
              backgroundSize: '30px 30px'
            }}
          />
        </div>

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10">
            {/* Clickable avatar */}
            <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              <img
                src={avatarPreview || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=8b5cf6&color=fff&size=200`}
                alt={profile.name}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-[#0b0f19] shadow-2xl shadow-violet-500/20 group-hover:opacity-75 transition-all"
              />
              {/* Camera overlay */}
              <div className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all bg-black/60">
                <Camera className="w-6 h-6 text-white mb-1" />
                <span className="text-[9px] text-white font-bold uppercase tracking-wider">Change</span>
              </div>
            </div>
            {/* Hidden file input */}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />

            {/* Change photo button */}
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-violet-500/20"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Change Photo</span>
            </button>
          </div>

          {/* Name / info row */}
          <div className="mt-3 space-y-1">
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-black text-white">{profile.name}</h2>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/25 text-violet-300 uppercase tracking-wider">
                {profile.category}
              </span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                profile.status === 'active'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : profile.status === 'new'
                  ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                  : 'bg-slate-500/10 border-slate-500/20 text-slate-400'
              }`}>
                {profile.status}
              </span>
            </div>
            <p className="text-sm text-slate-400">@{profile.username} · Joined {new Date(profile.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
            {profile.bio && <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">{profile.bio}</p>}
          </div>
        </div>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-violet-500">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Views</p>
            <h3 className="text-2xl font-bold text-white mt-1">{(profile.metrics.totalViews).toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-violet-500/10 rounded-xl">
            <Eye className="w-5 h-5 text-violet-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-rose-500">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Likes</p>
            <h3 className="text-2xl font-bold text-white mt-1">{(profile.metrics.totalLikes).toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl">
            <ThumbsUp className="w-5 h-5 text-rose-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-cyan-500">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Comments</p>
            <h3 className="text-2xl font-bold text-white mt-1">{(profile.metrics.totalComments).toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-xl">
            <MessageSquare className="w-5 h-5 text-cyan-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-emerald-500">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Engagement Rate</p>
            <h3 className="text-2xl font-bold text-white mt-1">{profile.metrics.engagementRate}%</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Performance Graph */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <h4 className="text-base font-bold text-white mb-6">Channel Performance History</h4>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={profile.metrics.monthlyHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                <Area type="monotone" dataKey="views" name="Monthly Views" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorViews)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Suggested Advisor */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-violet-500/20 shadow-lg shadow-violet-500/5 bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950/20">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <h4 className="text-sm font-bold text-white">AI Suggestion Advisor</h4>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block mb-1">Best Posting Window</span>
                <p className="text-slate-200 font-medium bg-slate-950 px-3 py-2 rounded border border-slate-900">{aiAdvice.bestTime}</p>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-1">Hashtag Recommendation</span>
                <p className="text-violet-300 font-mono bg-slate-950 px-3 py-2 rounded border border-slate-900">{aiAdvice.hashtags}</p>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-1">Consistency Rating</span>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex-1 bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-violet-500 h-full" style={{ width: `${aiAdvice.consistencyScore}%` }} />
                  </div>
                  <strong className="text-slate-200 font-bold">{aiAdvice.consistencyScore}%</strong>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-1">Weekly Strategy Guidance</span>
                <p className="text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded border border-slate-900/40">
                  {aiAdvice.strategy}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Content drafts submissions list */}
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-900 pb-4">
            <div>
              <h4 className="text-base font-bold text-white">Content Submission Hub</h4>
              <p className="text-xs text-slate-400">Submit video drafts and monitor review workflow states</p>
            </div>
            <button
              onClick={() => setShowSubmitModal(true)}
              className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center space-x-1"
            >
              <span>+ Submit Draft</span>
            </button>
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {creatorDrafts.map((draft) => (
              <div key={draft.id} className="p-4 bg-slate-950/50 border border-slate-900 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-sm font-bold text-slate-200">{draft.title}</strong>
                  <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded border uppercase ${getStatusBadgeColor(draft.status)}`}>
                    {draft.status}
                  </span>
                </div>

                <div className="flex space-x-2 text-[10px] text-slate-400 font-bold uppercase">
                  <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">{draft.platform}</span>
                  <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">{draft.type}</span>
                </div>

                <p className="text-xs text-slate-400 italic">
                  "{draft.caption}"
                </p>

                {draft.operatorFeedback && (
                  <div className="p-3 bg-violet-950/15 border border-violet-900/20 rounded-lg text-xs">
                    <span className="text-violet-400 font-semibold block mb-0.5">Manager Feedback:</span>
                    <p className="text-violet-300 leading-relaxed">{draft.operatorFeedback}</p>
                  </div>
                )}
              </div>
            ))}

            {creatorDrafts.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">No content drafts submitted yet. Click Submit Draft.</div>
            )}
          </div>
        </div>

        {/* Profile & Portfolio Editing form */}
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <div>
            <h4 className="text-base font-bold text-white">Portfolio Settings</h4>
            <p className="text-xs text-slate-400">Update your public biography page and linked social handles</p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>

              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Public Biography / Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Portfolio Web Link
              </label>
              <input
                type="text"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={instaHandle}
                  onChange={(e) => setInstaHandle(e.target.value)}
                  placeholder="Username"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  TikTok Handle
                </label>
                <input
                  type="text"
                  value={tiktokHandle}
                  onChange={(e) => setTiktokHandle(e.target.value)}
                  placeholder="Username"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  YouTube Channel
                </label>
                <input
                  type="text"
                  value={ytHandle}
                  onChange={(e) => setYtHandle(e.target.value)}
                  placeholder="Channel ID"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-all cursor-pointer"
            >
              {profileSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-200">Saved!</span>
                </>
              ) : (
                <span>Save Profile Details</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Content submission draft modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-md w-full rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Submit New Content Draft</h3>
              <button onClick={() => setShowSubmitModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmitDraft} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Draft Title / Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Aura Glow Oil Reel Draft 1"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Social Platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as ContentDraft['platform'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Content Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ContentDraft['type'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200"
                  >
                    <option value="reel">Reel / Short Video</option>
                    <option value="video">Long-Form Video</option>
                    <option value="image">Static Image</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Caption / Description
                </label>
                <textarea
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write the caption and include relevant hashtags..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                  rows={3}
                />
              </div>

              <div className="p-3 bg-violet-500/5 border border-violet-500/10 rounded-lg text-[10px] text-slate-400 flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
                <p>
                  Clicking save compiles the details, logs it in the system database under "Submitted" status, and notifies your assigned operator to moderate the review.
                </p>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
