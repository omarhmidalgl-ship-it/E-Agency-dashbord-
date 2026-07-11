import { useState } from 'react';
import { FileText, Printer, TrendingUp, BarChart3, PieChart, Download } from 'lucide-react';
import type { CreatorProfile, Campaign, User } from '../db/mockData';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

interface ReportsViewProps {
  creators: CreatorProfile[];
  campaigns: Campaign[];
  users: User[];
}

const CREATOR_STATUS_COLORS = ['#10b981', '#f59e0b', '#f43f5e'];
const CAMPAIGN_STATUS_COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f43f5e'];
const PLATFORM_COLORS = ['#e1306c', '#010101', '#ff0050', '#1877f2'];

export const ReportsView: React.FC<ReportsViewProps> = ({ creators, campaigns, users }) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'creators' | 'campaigns' | 'operators'>('overview');

  const operators = users.filter((u) => u.role === 'operator');

  const handlePrint = () => {
    window.print();
  };

  const getOperatorCreatorCount = (operatorId: string) => {
    return creators.filter((c) => c.operatorId === operatorId).length;
  };

  const getOperatorCampaignBudget = (operatorId: string) => {
    const operatorCreatorIds = creators.filter((c) => c.operatorId === operatorId).map((c) => c.id);
    return campaigns
      .filter((cmp) => cmp.status === 'active' && cmp.assignedCreatorIds.some((id) => operatorCreatorIds.includes(id)))
      .reduce((acc, cmp) => acc + cmp.budget, 0);
  };

  // ===== CHART DATA =====

  // Creator status breakdown (pie)
  const creatorStatusData = [
    { name: 'Active', value: creators.filter((c) => c.status === 'active').length },
    { name: 'New', value: creators.filter((c) => c.status === 'new').length },
    { name: 'Inactive', value: creators.filter((c) => c.status === 'inactive').length },
  ].filter((d) => d.value > 0);

  // Campaign status breakdown (pie)
  const campaignStatusData = [
    { name: 'Planning', value: campaigns.filter((c) => c.status === 'planning').length },
    { name: 'Active', value: campaigns.filter((c) => c.status === 'active').length },
    { name: 'Completed', value: campaigns.filter((c) => c.status === 'completed').length },
    { name: 'Cancelled', value: campaigns.filter((c) => c.status === 'cancelled').length },
  ].filter((d) => d.value > 0);

  // Top creators by total views (bar)
  const topCreatorsBarData = creators
    .sort((a, b) => b.metrics.totalViews - a.metrics.totalViews)
    .slice(0, 6)
    .map((c) => ({
      name: c.username.length > 12 ? c.username.slice(0, 12) + '…' : c.username,
      views: Math.round(c.metrics.totalViews / 1000),
      engagement: c.metrics.engagementRate,
    }));

  // Monthly campaign budgets trend (area)
  const monthlyBudgetData = [
    { month: 'Jan', budget: 42000, spent: 35000 },
    { month: 'Feb', budget: 56000, spent: 48000 },
    { month: 'Mar', budget: 71000, spent: 62000 },
    { month: 'Apr', budget: 65000, spent: 57000 },
    { month: 'May', budget: 88000, spent: 74000 },
    { month: 'Jun', budget: campaigns.reduce((acc, c) => acc + (c.status === 'active' ? c.budget : 0), 0), spent: 0 },
  ];

  // Platform distribution
  const platformCounts: Record<string, number> = {};
  creators.forEach((c) => {
    Object.keys(c.platforms).forEach((p) => {
      if (c.platforms[p as keyof typeof c.platforms]) {
        platformCounts[p] = (platformCounts[p] || 0) + 1;
      }
    });
  });
  const platformData = Object.entries(platformCounts).map(([name, value]) => ({ name, value }));

  // Operator performance (bar)
  const operatorPerfData = operators.map((op) => ({
    name: op.name.split(' ')[0],
    creators: getOperatorCreatorCount(op.id),
    budget: Math.round(getOperatorCampaignBudget(op.id) / 1000),
  }));

  // Summary stats
  const totalViews = creators.reduce((acc, c) => acc + c.metrics.totalViews, 0);
  const avgEngagement = creators.length > 0
    ? (creators.reduce((acc, c) => acc + c.metrics.engagementRate, 0) / creators.length).toFixed(2)
    : '0';
  const totalBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);
  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;

  const sections = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'creators', label: 'Creators', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'campaigns', label: 'Campaigns', icon: <PieChart className="w-4 h-4" /> },
    { id: 'operators', label: 'Operators', icon: <FileText className="w-4 h-4" /> },
  ] as const;

  const CustomTooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '8px',
    fontSize: '11px',
    color: '#e2e8f0',
  };

  return (
    <div className="space-y-6 animate-fade-in print:bg-white print:text-black">
      {/* Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-white">Agency Intelligence Reports</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time analytics, performance logs, and operator audits
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 hover:border-violet-500 hover:text-white px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-slate-300"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          <button className="flex items-center space-x-1.5 bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer">
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Print-only Header */}
      <div className="hidden print:block mb-8">
        <h1 className="text-2xl font-bold text-center text-black">E+ Agency Performance & Analytics Report</h1>
        <p className="text-xs text-slate-500 text-center mt-1">Generated on: {new Date().toLocaleString()}</p>
        <hr className="border-slate-300 my-6" />
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex space-x-1 p-1 bg-slate-950/60 border border-slate-800 rounded-xl w-fit print:hidden">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSection === s.id
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            {s.icon}
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {/* ===== OVERVIEW SECTION ===== */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Total Views (All Creators)', value: (totalViews / 1_000_000).toFixed(2) + 'M', color: 'border-violet-500', bg: 'bg-violet-500/10', textColor: 'text-violet-400' },
              { label: 'Avg. Engagement Rate', value: avgEngagement + '%', color: 'border-cyan-500', bg: 'bg-cyan-500/10', textColor: 'text-cyan-400' },
              { label: 'Total Campaign Budget', value: '$' + (totalBudget / 1000).toFixed(0) + 'K', color: 'border-emerald-500', bg: 'bg-emerald-500/10', textColor: 'text-emerald-400' },
              { label: 'Active Campaigns', value: activeCampaigns.toString(), color: 'border-rose-500', bg: 'bg-rose-500/10', textColor: 'text-rose-400' },
            ].map((kpi) => (
              <div key={kpi.label} className={`glass-panel p-5 rounded-2xl border-l-4 stat-card ${kpi.color}`}>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{kpi.label}</p>
                <h3 className={`text-2xl font-bold metric-value mt-2 ${kpi.textColor}`}>{kpi.value}</h3>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Monthly Budget Trend */}
            <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
              <h4 className="text-sm font-bold text-white mb-5">Monthly Campaign Budget vs. Spend Trend</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyBudgetData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v / 1000}K`} />
                    <Tooltip
                      contentStyle={CustomTooltipStyle}
                      formatter={(v: number) => [`$${v.toLocaleString()}`, undefined]}
                    />
                    <Area type="monotone" dataKey="budget" name="Budget" stroke="#8b5cf6" fill="url(#colorBudget)" strokeWidth={2} />
                    <Area type="monotone" dataKey="spent" name="Spent" stroke="#06b6d4" fill="url(#colorSpent)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Creator Status Pie */}
            <div className="glass-panel p-6 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-5">Creator Status Distribution</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={creatorStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {creatorStatusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CREATOR_STATUS_COLORS[index % CREATOR_STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Platform Distribution + Campaign Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-5">Creator Platform Distribution</h4>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie data={platformData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {platformData.map((_, index) => (
                        <Cell key={`cell-p-${index}`} fill={PLATFORM_COLORS[index % PLATFORM_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-5">Campaign Status Breakdown</h4>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={campaignStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {campaignStatusData.map((_, index) => (
                        <Cell key={`cell-c-${index}`} fill={CAMPAIGN_STATUS_COLORS[index % CAMPAIGN_STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== CREATORS SECTION ===== */}
      {activeSection === 'creators' && (
        <div className="space-y-6">
          {/* Top Creators Bar Chart */}
          <div className="glass-panel p-6 rounded-2xl">
            <h4 className="text-sm font-bold text-white mb-5">Top Creators by Views (thousands)</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCreatorsBarData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}K`} />
                  <Tooltip contentStyle={CustomTooltipStyle} formatter={(v: number, name: string) => [name === 'views' ? `${v}K views` : `${v}%`, name]} />
                  <Bar dataKey="views" name="Views (K)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="engagement" name="Engagement %" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Creator Performance Table */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 print:border-none print:shadow-none print:bg-transparent">
            <div className="flex items-center space-x-2 mb-5">
              <FileText className="w-5 h-5 text-violet-400 print:text-black" />
              <h3 className="text-base font-bold text-white print:text-black">Influencer Performance Metrics</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 print:border-slate-350 text-slate-400 print:text-black font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Creator</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Followers (Network)</th>
                    <th className="py-3 px-4 text-right">Views Reach</th>
                    <th className="py-3 px-4 text-right">Engagement</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 print:divide-slate-300 text-slate-300 print:text-black">
                  {creators.map((c) => {
                    const lastHistory = c.metrics.monthlyHistory[c.metrics.monthlyHistory.length - 1];
                    return (
                      <tr key={c.id} className="table-row-hover">
                        <td className="py-3 px-4 font-semibold">{c.name} <span className="text-slate-500 font-normal">@{c.username}</span></td>
                        <td className="py-3 px-4">{c.category}</td>
                        <td className="py-3 px-4 text-right font-mono">
                          {lastHistory ? lastHistory.followers.toLocaleString() : 'N/A'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">{c.metrics.totalViews.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-bold text-cyan-400 print:text-black font-mono">
                          {c.metrics.engagementRate}%
                        </td>
                        <td className="py-3 px-4 uppercase font-bold text-[9px]">
                          <span className={
                            c.status === 'active' ? 'px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            c.status === 'new' ? 'px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                            'px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-500 border border-slate-500/20'
                          }>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===== CAMPAIGNS SECTION ===== */}
      {activeSection === 'campaigns' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Campaign Budget by Status bar */}
            <div className="glass-panel p-6 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-5">Campaign Budget by Status</h4>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={['planning', 'active', 'completed', 'cancelled'].map((status) => ({
                      name: status.charAt(0).toUpperCase() + status.slice(1),
                      budget: campaigns.filter((c) => c.status === status).reduce((acc, c) => acc + c.budget, 0),
                    }))}
                    margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v / 1000}K`} />
                    <Tooltip contentStyle={CustomTooltipStyle} formatter={(v: number) => [`$${v.toLocaleString()}`, 'Budget']} />
                    <Bar dataKey="budget" name="Budget" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
                      {['#8b5cf6', '#10b981', '#06b6d4', '#f43f5e'].map((color, index) => (
                        <Cell key={index} fill={color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Campaigns Status Pie */}
            <div className="glass-panel p-6 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-5">Campaign Count by Status</h4>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={campaignStatusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {campaignStatusData.map((_, index) => (
                        <Cell key={`cell-cs-${index}`} fill={CAMPAIGN_STATUS_COLORS[index % CAMPAIGN_STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Campaigns Table */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <h4 className="text-sm font-bold text-white mb-5">All Campaigns Registry</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Campaign</th>
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4 text-right">Budget</th>
                    <th className="py-3 px-4 text-right">Creators</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {campaigns.map((c) => (
                    <tr key={c.id} className="table-row-hover">
                      <td className="py-3 px-4 font-semibold">{c.name}</td>
                      <td className="py-3 px-4 text-slate-400">{c.brand}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">${c.budget.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono">{c.assignedCreatorIds.length}</td>
                      <td className="py-3 px-4 text-slate-400">{c.dueDate || '—'}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                          c.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          c.status === 'planning' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          c.status === 'completed' ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
                          'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===== OPERATORS SECTION ===== */}
      {activeSection === 'operators' && (
        <div className="space-y-6">
          {/* Operator Performance Bar */}
          {operatorPerfData.length > 0 && (
            <div className="glass-panel p-6 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-5">Operator Performance Overview</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={operatorPerfData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Bar dataKey="creators" name="Creators Assigned" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="budget" name="Active Budget ($K)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Operator Audit Table */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 print:border-none print:shadow-none print:bg-transparent">
            <div className="flex items-center space-x-2 mb-5">
              <TrendingUp className="w-5 h-5 text-cyan-400 print:text-black" />
              <h3 className="text-base font-bold text-white print:text-black">Operator Management Audit</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 print:border-slate-350 text-slate-400 print:text-black font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Operator Name</th>
                    <th className="py-3 px-4">System ID</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4 text-right">Creators Assigned</th>
                    <th className="py-3 px-4 text-right">Active Budget ($)</th>
                    <th className="py-3 px-4">Performance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 print:divide-slate-300 text-slate-300 print:text-black">
                  {operators.map((op) => {
                    const count = getOperatorCreatorCount(op.id);
                    const budget = getOperatorCampaignBudget(op.id);
                    const perf = count >= 3 ? 'Excellent' : count >= 1 ? 'Good' : 'Unassigned';
                    const perfColor = count >= 3 ? 'text-emerald-400' : count >= 1 ? 'text-cyan-400' : 'text-slate-500';
                    return (
                      <tr key={op.id} className="table-row-hover">
                        <td className="py-3 px-4 font-semibold flex items-center space-x-2">
                          <img src={op.avatar} alt={op.name} className="w-7 h-7 rounded-full object-cover" />
                          <span>{op.name}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500">{op.id}</td>
                        <td className="py-3 px-4 text-slate-400">{op.email}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold">{count}</td>
                        <td className="py-3 px-4 text-right font-mono">${budget.toLocaleString()}</td>
                        <td className={`py-3 px-4 font-bold ${perfColor}`}>{perf}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
