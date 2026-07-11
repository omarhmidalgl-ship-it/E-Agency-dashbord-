import React, { useState } from 'react';
import { UserPlus, CheckCircle, XCircle, Calendar, User } from 'lucide-react';
import type { Applicant, User as UserType } from '../db/mockData';

interface MarketingDashboardProps {
  applicants: Applicant[];
  users: UserType[];
  updateApplicantStatus: (id: string, status: Applicant['status'], operatorId?: string) => void;
  addApplicant: (applicant: Omit<Applicant, 'id'>) => void;
}

export const MarketingDashboard: React.FC<MarketingDashboardProps> = ({
  applicants,
  users,
  updateApplicantStatus,
  addApplicant,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Beauty & Fashion');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [bio, setBio] = useState('');

  // Operator selection for approval modal
  const [activeApprovalId, setActiveApprovalId] = useState<string | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState('');

  const operators = users.filter((u) => u.role === 'operator');

  // Stats
  const totalApps = applicants.length;
  const appliedCount = applicants.filter((a) => a.status === 'applied').length;
  const interviewCount = applicants.filter((a) => a.status === 'interview').length;
  const approvedCount = applicants.filter((a) => a.status === 'approved').length;
  const rejectedCount = applicants.filter((a) => a.status === 'rejected').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (platforms.length === 0) {
      alert('Please select at least one social media platform.');
      return;
    }
    addApplicant({
      name,
      username,
      email,
      category,
      platforms,
      status: 'applied',
      appliedDate: new Date().toISOString().split('T')[0],
      bio,
    });
    // Reset
    setName('');
    setUsername('');
    setEmail('');
    setCategory('Beauty & Fashion');
    setPlatforms([]);
    setBio('');
    setShowAddForm(false);
  };

  const handlePlatformToggle = (platform: string) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const openApprovalModal = (applicantId: string) => {
    setActiveApprovalId(applicantId);
    if (operators.length > 0) {
      setSelectedOperatorId(operators[0].id);
    }
  };

  const confirmApproval = () => {
    if (activeApprovalId && selectedOperatorId) {
      updateApplicantStatus(activeApprovalId, 'approved', selectedOperatorId);
      setActiveApprovalId(null);
      setSelectedOperatorId('');
    }
  };

  const getStatusBadgeColor = (status: Applicant['status']) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'interview':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-violet-500 text-center">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Applicant Entries</p>
          <h3 className="text-2xl font-bold text-white mt-1">{totalApps}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-blue-500 text-center">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Applied (New)</p>
          <h3 className="text-2xl font-bold text-blue-400 mt-1">{appliedCount}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-amber-500 text-center">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Interviews Scheduled</p>
          <h3 className="text-2xl font-bold text-amber-400 mt-1">{interviewCount}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-emerald-500 text-center">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Approved Creators</p>
          <h3 className="text-2xl font-bold text-emerald-400 mt-1">{approvedCount}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-rose-500 text-center">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Rejected Entries</p>
          <h3 className="text-2xl font-bold text-rose-400 mt-1">{rejectedCount}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recruitment Pipeline Table */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Recruitment Pipeline Tracking</h3>
              <p className="text-xs text-slate-400">Review prospective creator applications and move them through review steps</p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center space-x-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>New Entry</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Platforms</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {applicants.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-900/10">
                    <td className="py-3.5 px-4 flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">{app.name}</p>
                        <p className="text-xs text-slate-400">@{app.username}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300">{app.category}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex space-x-1">
                        {app.platforms.map((plat) => (
                          <span
                            key={plat}
                            className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold text-slate-400"
                          >
                            {plat}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase ${getStatusBadgeColor(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {app.status === 'applied' && (
                        <div className="inline-flex space-x-2">
                          <button
                            onClick={() => updateApplicantStatus(app.id, 'interview')}
                            className="bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs px-2 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Interview</span>
                          </button>
                          <button
                            onClick={() => updateApplicantStatus(app.id, 'rejected')}
                            className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs px-2 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                      {app.status === 'interview' && (
                        <div className="inline-flex space-x-2">
                          <button
                            onClick={() => openApprovalModal(app.id)}
                            className="bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 text-xs px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => updateApplicantStatus(app.id, 'rejected')}
                            className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs px-2 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                      {(app.status === 'approved' || app.status === 'rejected') && (
                        <span className="text-xs text-slate-500 italic">No actions pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Applicant Details & Onboarding Form */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-base font-bold text-white mb-2">Creator Bio Vault</h4>
            <p className="text-xs text-slate-400 mb-6">Review applicant biographies & profiles</p>
            <div className="space-y-4">
              {applicants.map((a) => (
                <div key={a.id} className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs text-slate-200">{a.name}</strong>
                    <span className="text-[10px] font-semibold text-slate-500 font-mono">Applied {a.appliedDate}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                    "{a.bio || 'No bio notes attached.'}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Approval Operator Selector Modal */}
      {activeApprovalId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-sm w-full rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Approve & Assign Operator</h3>
              <button onClick={() => setActiveApprovalId(null)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                To complete onboarding, assign a manager (operator) to look after the new creator profile.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Select Manager Operator
                </label>
                <select
                  value={selectedOperatorId}
                  onChange={(e) => setSelectedOperatorId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  {operators.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveApprovalId(null)}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmApproval}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Approve Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Entry Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-md w-full rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Record Recruited Applicant</h3>
              <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Selena Gomez"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Username handle
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. selenagomez"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. selena@gomez.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Niche Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                >
                  <option value="Beauty & Fashion">Beauty & Fashion</option>
                  <option value="Tech & Gadgets">Tech & Gadgets</option>
                  <option value="Fitness & Health">Fitness & Health</option>
                  <option value="Food & Culinary">Food & Culinary</option>
                  <option value="Gaming & Esport">Gaming & Esport</option>
                  <option value="Entertainment & Music">Entertainment & Music</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Platforms Active
                </label>
                <div className="flex space-x-3">
                  {['instagram', 'tiktok', 'youtube'].map((p) => (
                    <label key={p} className="flex items-center space-x-1.5 text-xs text-slate-300 font-semibold uppercase cursor-pointer">
                      <input
                        type="checkbox"
                        checked={platforms.includes(p)}
                        onChange={() => handlePlatformToggle(p)}
                        className="rounded bg-slate-950 border-slate-850 focus:ring-violet-500"
                      />
                      <span>{p}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Bio / Background Notes
                </label>
                <textarea
                  required
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a brief statement about follower counts, pitch, and review highlights..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                  rows={3}
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
