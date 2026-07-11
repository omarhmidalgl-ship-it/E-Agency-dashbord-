import { useState } from 'react';
import { DollarSign, Calendar, Plus, Trash2 } from 'lucide-react';
import type { Campaign, CreatorProfile } from '../db/mockData';

interface CampaignsListProps {
  campaigns: Campaign[];
  creators: CreatorProfile[];
  addCampaign: (campaign: Omit<Campaign, 'id'>) => void;
  deleteCampaign: (id: string) => void;
  canManage: boolean;
}

export const CampaignsList: React.FC<CampaignsListProps> = ({
  campaigns,
  creators,
  addCampaign,
  deleteCampaign,
  canManage,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const [budget, setBudget] = useState(5000);
  const [assignedCreators, setAssignedCreators] = useState<string[]>([]);
  const [deliverables, setDeliverables] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<Campaign['status']>('planning');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCampaign({
      brand,
      name,
      budget,
      assignedCreatorIds: assignedCreators,
      deliverables,
      dueDate,
      status,
    });
    // Reset
    setBrand('');
    setName('');
    setBudget(5000);
    setAssignedCreators([]);
    setDeliverables('');
    setDueDate('');
    setStatus('planning');
    setShowAddModal(false);
  };

  const handleCreatorToggle = (creatorId: string) => {
    setAssignedCreators((prev) =>
      prev.includes(creatorId) ? prev.filter((id) => id !== creatorId) : [...prev, creatorId]
    );
  };

  const getStatusBadge = (status: Campaign['status']) => {
    switch (status) {
      case 'planning':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'active':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'completed':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      case 'cancelled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-900 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Agency Campaigns Overview</h2>
          <p className="text-xs text-slate-400">Track influencer brand campaigns, budgets, and scheduled deliverables</p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Campaigns', value: campaigns.length, color: 'text-white' },
          { label: 'Active', value: campaigns.filter(c => c.status === 'active').length, color: 'text-emerald-400' },
          { label: 'Planning', value: campaigns.filter(c => c.status === 'planning').length, color: 'text-blue-400' },
          { label: 'Total Budget', value: '$' + campaigns.reduce((a, c) => a + c.budget, 0).toLocaleString(), color: 'text-violet-400' },
        ].map((s) => (
          <div key={s.label} className="glass-panel p-4 rounded-xl border border-slate-800/50 stat-card">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{s.label}</p>
            <p className={`text-lg font-bold mt-1 metric-value ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {campaigns.map((camp) => {
          const statusProgress = camp.status === 'planning' ? 20 : camp.status === 'active' ? 60 : camp.status === 'completed' ? 100 : 5;
          const progressColor = camp.status === 'active' ? '#10b981' : camp.status === 'planning' ? '#3b82f6' : camp.status === 'completed' ? '#8b5cf6' : '#f43f5e';
          return (
          <div key={camp.id} className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-slate-800 stat-card">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${getStatusBadge(camp.status)}`}>
                  {camp.status}
                </span>
                <span className="text-[10px] text-slate-500 font-bold flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Due {camp.dueDate}</span>
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">{camp.brand}</h4>
                <h3 className="text-base font-bold text-white mt-0.5">{camp.name}</h3>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                  <span className="font-semibold uppercase">Campaign Progress</span>
                  <span className="font-mono font-bold" style={{ color: progressColor }}>{statusProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${statusProgress}%`, backgroundColor: progressColor }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-950/40 border border-slate-900 p-3 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold uppercase">Campaign Budget</span>
                  <span className="text-sm font-bold text-emerald-400 flex items-center mt-0.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>{camp.budget.toLocaleString()}</span>
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold uppercase">Assigned Influencers</span>
                  <span className="text-xs font-bold text-white block mt-1">
                    {camp.assignedCreatorIds.length} creators
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 font-semibold block uppercase mb-1">Deliverables Requirement</span>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/20 p-2.5 rounded border border-slate-900/60 font-medium">
                  {camp.deliverables}
                </p>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 font-semibold block uppercase mb-2">Creators In Campaign</span>
                <div className="flex flex-wrap gap-2">
                  {camp.assignedCreatorIds.map((cid) => {
                    const profile = creators.find((c) => c.id === cid);
                    return (
                      <span
                        key={cid}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300 font-semibold"
                      >
                        @{profile ? profile.username : cid}
                      </span>
                    );
                  })}
                  {camp.assignedCreatorIds.length === 0 && (
                    <span className="text-xs text-slate-500 italic">No creators assigned yet.</span>
                  )}
                </div>
              </div>
            </div>

            {canManage && (
              <div className="border-t border-slate-900/60 mt-5 pt-3 flex justify-end">
                <button
                  onClick={() => deleteCampaign(camp.id)}
                  className="text-slate-500 hover:text-rose-400 text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Campaign</span>
                </button>
              </div>
            )}
          </div>
          );
        })}
      </div>

      {/* Create campaign Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-md w-full rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Create Brand Campaign</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Brand / Advertiser Name
                </label>
                <input
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. HyperX"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Campaign Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alloy Keyboard Launch"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Allocated Budget ($)
                  </label>
                  <input
                    type="number"
                    required
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Timeline Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Campaign['status'])}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200"
                >
                  <option value="planning">Planning / Pitching</option>
                  <option value="active">Active Campaign</option>
                  <option value="completed">Completed / Closed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Assign Creators
                </label>
                <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto bg-slate-950 border border-slate-850 p-2 rounded-lg">
                  {creators.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center space-x-1.5 bg-slate-900 border border-slate-850 px-2 py-0.5 rounded cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={assignedCreators.includes(c.id)}
                        onChange={() => handleCreatorToggle(c.id)}
                        className="rounded"
                      />
                      <span className="text-slate-300">@{c.username}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Specific Deliverables Requirements
                </label>
                <textarea
                  required
                  value={deliverables}
                  onChange={(e) => setDeliverables(e.target.value)}
                  placeholder="e.g. 1x Instagram Reel showcasing keycaps typing audio, 2x stories with purchase URL link..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                  rows={2.5}
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
