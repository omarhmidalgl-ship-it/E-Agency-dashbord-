import React, { useState } from 'react';
import { Users, UserCheck, Target, DollarSign, CheckCircle, TrendingUp, Activity } from 'lucide-react';
import type { User, CreatorProfile, Campaign } from '../db/mockData';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

interface AdminDashboardProps {
  users: User[];
  creators: CreatorProfile[];
  campaigns: Campaign[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  updateCreatorProfile: (profile: CreatorProfile) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  users,
  creators,
  campaigns,
  addUser,
  updateUser,
  deleteUser,
  updateCreatorProfile,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<User['role']>('creator');
  const [assignCreatorId, setAssignCreatorId] = useState('');
  const [assignOperatorId, setAssignOperatorId] = useState('');

  // Metrics calculations
  const totalCreators = creators.length;
  const activeCreators = creators.filter((c) => c.status === 'active').length;
  const inactiveCreators = creators.filter((c) => c.status === 'inactive').length;
  const newCreators = creators.filter((c) => c.status === 'new').length;
  
  const operators = users.filter((u) => u.role === 'operator');
  const totalOperators = operators.length;
  
  const activeCampaignsCount = campaigns.filter((c) => c.status === 'active').length;
  
  const totalBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);

  // Generate aggregate chart data (views & followers over time)
  const chartData = [
    { name: 'Jan', views: 1450000, followers: 475000 },
    { name: 'Feb', views: 1870000, followers: 512000 },
    { name: 'Mar', views: 2320000, followers: 566000 },
    { name: 'Apr', views: 2600000, followers: 617000 },
    { name: 'May', views: 2820000, followers: 671000 },
    { name: 'Jun', views: 3312000, followers: 760000 },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUser({ ...editingUser, name, username, email, role });
      setEditingUser(null);
    } else {
      addUser({
        name,
        username,
        email,
        role,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      });
    }
    resetForm();
    setShowAddModal(false);
  };

  const resetForm = () => {
    setName('');
    setUsername('');
    setEmail('');
    setRole('creator');
    setEditingUser(null);
  };

  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setRole(user.role);
    setShowAddModal(true);
  };

  const handleAssignOperator = (e: React.FormEvent) => {
    e.preventDefault();
    const creator = creators.find((c) => c.id === assignCreatorId);
    if (creator) {
      updateCreatorProfile({
        ...creator,
        operatorId: assignOperatorId,
      });
      alert(`Operator successfully assigned to ${creator.name}!`);
      setAssignCreatorId('');
      setAssignOperatorId('');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-violet-500 stat-card">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Creators Managed</p>
            <h3 className="text-2xl font-bold text-white mt-1 metric-value">{totalCreators}</h3>
            <p className="text-[10px] text-slate-400 mt-2">
              <span className="text-emerald-400 font-bold">{activeCreators} Active</span> · <span className="text-rose-400 font-bold">{inactiveCreators} Inactive</span> · <span className="text-yellow-400 font-bold">{newCreators} New</span>
            </p>
          </div>
          <div className="p-3 bg-violet-500/10 rounded-xl">
            <Users className="w-6 h-6 text-violet-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-cyan-500 stat-card">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Agency Staff</p>
            <h3 className="text-2xl font-bold text-white mt-1 metric-value">{totalOperators} Operators</h3>
            <p className="text-[10px] text-emerald-400 font-semibold mt-2">100% Assigned Ratio</p>
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-xl">
            <UserCheck className="w-6 h-6 text-cyan-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-emerald-500 stat-card">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Campaigns</p>
            <h3 className="text-2xl font-bold text-white mt-1 metric-value">{activeCampaignsCount}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Across multiple brands</p>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Target className="w-6 h-6 text-emerald-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-rose-500 stat-card">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Brand Budgets</p>
            <h3 className="text-2xl font-bold text-white mt-1 metric-value">${totalBudget.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Aggregated active portfolio</p>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl">
            <DollarSign className="w-6 h-6 text-rose-400" />
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart - Agency Reach */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <div className="flex items-center space-x-2 mb-6">
            <Activity className="w-4 h-4 text-violet-400" />
            <h4 className="text-base font-bold text-white">Monthly Agency Reach & Growth</h4>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px' }} />
                <Area type="monotone" dataKey="views" name="Aggregate Views" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                <Area type="monotone" dataKey="followers" name="Network Followers" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorFollowers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Creator Status Pie Chart */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h4 className="text-base font-bold text-white">Creator Status Split</h4>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Active', value: activeCreators },
                    { name: 'New', value: newCreators },
                    { name: 'Inactive', value: inactiveCreators },
                  ].filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {[0, 1, 2].map((index) => (
                    <Cell key={`cell-${index}`} fill={['#10b981', '#f59e0b', '#f43f5e'][index]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-emerald-500/5 border border-emerald-500/15 rounded-lg">
              <p className="text-[10px] text-slate-400">Active</p>
              <p className="text-sm font-bold text-emerald-400">{activeCreators}</p>
            </div>
            <div className="p-2 bg-yellow-500/5 border border-yellow-500/15 rounded-lg">
              <p className="text-[10px] text-slate-400">New</p>
              <p className="text-sm font-bold text-yellow-400">{newCreators}</p>
            </div>
            <div className="p-2 bg-rose-500/5 border border-rose-500/15 rounded-lg">
              <p className="text-[10px] text-slate-400">Inactive</p>
              <p className="text-sm font-bold text-rose-400">{inactiveCreators}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Management Directory */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-base font-bold text-white">Registered Creators</h4>
              <p className="text-xs text-slate-400">All creators registered through the platform</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold">
                  <th className="py-3 px-4">Creator</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {creators.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                      No creators registered yet.
                    </td>
                  </tr>
                )}
                {creators.map((creator) => (
                  <tr key={creator.id} className="hover:bg-slate-900/10">
                    <td className="py-3.5 px-4 flex items-center space-x-3">
                      <img
                        src={creator.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(creator.name)}&background=8b5cf6&color=fff&size=80`}
                        alt={creator.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold text-slate-200">{creator.name}</p>
                        <p className="text-xs text-slate-400">@{creator.username}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono text-xs">{creator.email}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-300">{creator.category}</td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase border ${
                        creator.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : creator.status === 'new'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}>
                        {creator.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">
                      {creator.joinedDate ? new Date(creator.joinedDate).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Assignments Form */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-base font-bold text-white mb-2">Assign Operator</h4>
            <p className="text-xs text-slate-400 mb-6">Link a creator with a manager operator</p>

            <form onSubmit={handleAssignOperator} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Select Creator
                </label>
                <select
                  required
                  value={assignCreatorId}
                  onChange={(e) => setAssignCreatorId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-300 focus:outline-none focus:border-violet-500"
                >
                  <option value="">-- Choose Creator --</option>
                  {creators.map((creator) => {
                    const activeOp = operators.find((o) => o.id === creator.operatorId);
                    return (
                      <option key={creator.id} value={creator.id}>
                        {creator.name} ({activeOp ? `Assigned to: ${activeOp.name}` : 'Unassigned'})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Select Operator
                </label>
                <select
                  required
                  value={assignOperatorId}
                  onChange={(e) => setAssignOperatorId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-300 focus:outline-none focus:border-violet-500"
                >
                  <option value="">-- Choose Operator --</option>
                  {operators.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold py-2.5 rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer mt-4"
              >
                <span>Save Assignment</span>
              </button>
            </form>
          </div>

          <div className="mt-8 p-4 rounded-lg bg-violet-500/5 border border-violet-500/10 text-xs text-slate-400 flex items-start space-x-2.5">
            <CheckCircle className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Note:</strong> Creators will instantly see their dashboard update, and operators will view the creator inside their active list after assignment is saved.
            </p>
          </div>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-md w-full rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingUser ? 'Edit User details' : 'Add New Agency User'}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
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
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. johndoe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. john@eplus.agency"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  System Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as User['role'])}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  <option value="creator">Creator (Influencer)</option>
                  <option value="operator">Operator (Manager)</option>
                  <option value="marketing">Marketing (Recruiting)</option>
                  <option value="admin">Super Admin (Owner)</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
