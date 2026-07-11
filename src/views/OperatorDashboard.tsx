import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  Send,
  User,
  MessageSquare,
  ArrowRight,
  Grid,
  FileVideo
} from 'lucide-react';
import type { User as UserType, CreatorProfile, ContentDraft, Campaign } from '../db/mockData';

// Custom inline SVG icons for social platforms to avoid Lucide exports compiler discrepancies
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" className="text-pink-400">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

interface OperatorDashboardProps {
  currentUser: UserType;
  creators: CreatorProfile[];
  drafts: ContentDraft[];
  campaigns: Campaign[];
  addCreatorNote: (creatorId: string, author: string, text: string) => void;
  updateDraft: (draft: ContentDraft) => void;
  activeSubTab?: string;
}

export const OperatorDashboard: React.FC<OperatorDashboardProps> = ({
  currentUser,
  creators,
  drafts,
  addCreatorNote,
  updateDraft,
  activeSubTab = 'overview',
}) => {
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [feedbackTexts, setFeedbackTexts] = useState<{ [key: string]: string }>({});

  // Filter creators assigned to this operator
  const assignedCreators = creators.filter((c) => c.operatorId === currentUser.id);

  // Filters state
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchName, setSearchName] = useState<string>('');

  const activeCreators = assignedCreators.filter((c) => c.status === 'active');
  const newCreators = assignedCreators.filter((c) => c.status === 'new');

  // Filter drafts for creators assigned to this operator
  const assignedCreatorIds = assignedCreators.map((c) => c.id);
  const pendingReviewDrafts = drafts.filter(
    (d) => assignedCreatorIds.includes(d.creatorId) && d.status === 'reviewing'
  );

  // Apply filters to list
  const filteredCreators = assignedCreators.filter((c) => {
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchesSearch = c.name.toLowerCase().includes(searchName.toLowerCase()) || c.username.toLowerCase().includes(searchName.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const selectedCreator = creators.find((c) => c.id === selectedCreatorId);

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCreatorId && noteText.trim()) {
      addCreatorNote(selectedCreatorId, currentUser.name, noteText.trim());
      setNoteText('');
    }
  };

  const handleApproveDraft = (draft: ContentDraft) => {
    updateDraft({
      ...draft,
      status: 'approved',
      operatorFeedback: feedbackTexts[draft.id] || 'Approved for publishing.',
    });
  };

  const handleRejectDraft = (draft: ContentDraft) => {
    updateDraft({
      ...draft,
      status: 'rejected',
      operatorFeedback: feedbackTexts[draft.id] || 'Please review and make modifications.',
    });
  };

  const handleFeedbackChange = (draftId: string, val: string) => {
    setFeedbackTexts((prev) => ({ ...prev, [draftId]: val }));
  };

  const getPlatformIcon = (platformName: string) => {
    switch (platformName) {
      case 'instagram':
        return <InstagramIcon />;
      case 'youtube':
        return <YoutubeIcon />;
      default:
        return <Grid className="w-4 h-4 text-sky-400" />;
    }
  };

  // View logic based on subTab
  if (activeSubTab === 'content-review') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-white">Content Moderation & Review</h2>
          <p className="text-xs text-slate-400">Review pending video, image, and text drafts submitted by your creators</p>
        </div>

        {pendingReviewDrafts.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="text-white font-semibold">All caught up!</h4>
            <p className="text-slate-400 text-xs">No pending content drafts require your approval currently.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {pendingReviewDrafts.map((draft) => {
              const creator = creators.find((c) => c.id === draft.creatorId);
              return (
                <div key={draft.id} className="glass-panel rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between">
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img src={creator?.userId ? (creators.find(c => c.id === draft.creatorId)?.userId ? 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80' : '') : ''} alt="" className="w-8 h-8 rounded-full object-cover bg-slate-800" />
                        <div>
                          <h4 className="text-sm font-bold text-white">{creator?.name}</h4>
                          <p className="text-[10px] text-slate-400">Submitted {new Date(draft.submittedAt || '').toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 text-[10px] border border-yellow-500/20 uppercase font-semibold">
                        <Clock className="w-3 h-3" />
                        <span>Under Review</span>
                      </span>
                    </div>

                    <div>
                      <h5 className="text-sm font-bold text-slate-200">{draft.title}</h5>
                      <div className="flex items-center space-x-2 mt-1.5 text-[10px] text-slate-400 font-semibold uppercase">
                        <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 flex items-center space-x-1">
                          {getPlatformIcon(draft.platform)}
                          <span>{draft.platform}</span>
                        </span>
                        <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">{draft.type}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 bg-slate-950/40 p-3 rounded-lg border border-slate-900 leading-relaxed italic">
                      "{draft.caption}"
                    </p>

                    {draft.fileUrl && (
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                        {/* Mock video showcase container */}
                        <div className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center p-4 text-center">
                          <FileVideo className="w-8 h-8 text-violet-500 mb-2 animate-bounce" />
                          <p className="text-xs text-slate-300 font-semibold">Content Draft Attached</p>
                          <a
                            href={draft.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-violet-400 hover:underline mt-1"
                          >
                            Click to play demo stream
                          </a>
                        </div>
                      </div>
                    )}

                    {draft.operatorFeedback && (
                      <div className="p-3 bg-violet-950/10 rounded-lg border border-violet-900/20 text-xs text-violet-300">
                        <strong>Previous Feedback:</strong> {draft.operatorFeedback}
                      </div>
                    )}
                  </div>

                  <div className="p-6 bg-slate-950/40 border-t border-slate-900 space-y-4">
                    <textarea
                      placeholder="Add review feedback, modifications required, or approval comments..."
                      value={feedbackTexts[draft.id] || ''}
                      onChange={(e) => handleFeedbackChange(draft.id, e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      rows={2}
                    />
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleRejectDraft(draft)}
                        className="flex-1 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold py-2 rounded-xl flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Request Changes</span>
                      </button>
                      <button
                        onClick={() => handleApproveDraft(draft)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 rounded-xl flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Approve Draft</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Active subtab is list/overview
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-violet-500">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">My Total Creators</p>
          <h3 className="text-2xl font-bold text-white mt-1">{assignedCreators.length}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-emerald-500">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Creators</p>
          <h3 className="text-2xl font-bold text-white mt-1">{activeCreators.length}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-yellow-500">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">New Onboardings</p>
          <h3 className="text-2xl font-bold text-white mt-1">{newCreators.length}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-cyan-500">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Approvals</p>
          <h3 className="text-2xl font-bold text-white mt-1">{pendingReviewDrafts.length} drafts</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Creator List */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">My Managed Creators</h3>
              <p className="text-xs text-slate-400">Search and monitor performance details</p>
            </div>
            {/* Filter controls */}
            <div className="flex items-center space-x-2.5">
              <input
                type="text"
                placeholder="Search..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg text-xs py-1.5 px-3 text-slate-200 focus:outline-none focus:border-violet-500"
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg text-xs py-1.5 px-2 text-slate-300"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="new">New</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCreators.map((creator) => (
              <div
                key={creator.id}
                onClick={() => setSelectedCreatorId(creator.id)}
                className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between hover:bg-slate-900/40 ${
                  selectedCreatorId === creator.id
                    ? 'bg-violet-950/15 border-violet-500/60 shadow-lg shadow-violet-500/5'
                    : 'bg-slate-950/20 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                        creator.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : creator.status === 'inactive'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      }`}
                    >
                      {creator.status.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold font-mono">
                      Joined {new Date(creator.joinedDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 mt-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden flex-shrink-0">
                      {/* Avatar preview */}
                      <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80" alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{creator.name}</h4>
                      <p className="text-xs text-slate-400 font-medium">@{creator.username}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                    {creator.bio}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-900/60 flex items-center justify-between text-[11px] text-slate-500 font-bold uppercase">
                  <span>{creator.category}</span>
                  <span className="text-violet-400 flex items-center space-x-0.5">
                    <span>Manage</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {filteredCreators.length === 0 && (
            <div className="text-center py-10 text-xs text-slate-500">No creators matched the filters.</div>
          )}
        </div>

        {/* Creator Info & Notes Panel */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between min-h-[500px]">
          {selectedCreator ? (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-4 border-b border-slate-900 pb-5">
                  <div className="w-12 h-12 rounded-full bg-slate-800 overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80" alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{selectedCreator.name}</h3>
                    <p className="text-xs text-slate-400">@{selectedCreator.username}</p>
                  </div>
                </div>

                {/* Creator Stats */}
                <div className="grid grid-cols-2 gap-4 mt-5">
                  <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-xl text-center">
                    <span className="text-[10px] text-slate-400 font-semibold block">Total Reach</span>
                    <strong className="text-sm font-bold text-white mt-1 block">{(selectedCreator.metrics.totalViews / 1000000).toFixed(1)}M Views</strong>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-xl text-center">
                    <span className="text-[10px] text-slate-400 font-semibold block">Engagement</span>
                    <strong className="text-sm font-bold text-cyan-400 mt-1 block">{selectedCreator.metrics.engagementRate}% Rate</strong>
                  </div>
                </div>

                {/* Notes log / feedback timeline */}
                <div className="mt-6">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                    <span>Internal notes timeline</span>
                  </h4>
                  <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                    {selectedCreator.notes.map((note) => (
                      <div key={note.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-900 text-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-1">
                          <strong className="text-slate-400">{note.author}</strong>
                          <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{note.text}</p>
                      </div>
                    ))}
                    {selectedCreator.notes.length === 0 && (
                      <div className="text-[11px] text-slate-500 italic">No notes logged yet. Use form below to submit.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddNoteSubmit} className="mt-6 border-t border-slate-900 pt-5 space-y-3">
                <textarea
                  required
                  placeholder={`Leave a note about ${selectedCreator.name}...`}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
                  rows={2}
                />
                <button
                  type="submit"
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold py-2 rounded-xl flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Note</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
              <User className="w-12 h-12 text-slate-600" />
              <div>
                <h4 className="text-white font-semibold text-sm">Select a Creator</h4>
                <p className="text-slate-500 text-xs mt-1">Click any card on the list to view their stats, notes timeline, and add feedback reviews.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
