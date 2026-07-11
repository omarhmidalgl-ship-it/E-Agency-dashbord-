import {
  Users,
  Target,
  FileVideo,
  UserCheck,
  Settings,
  LayoutDashboard,
  UserPlus,
  FileBarChart2,
  FolderHeart,
  Sparkles,
  Crown,
  Zap,
  Megaphone,
  Star,
  MessageSquare,
} from 'lucide-react';
import type { User } from '../db/mockData';
import logoImg from '../assets/Logo.jpeg';
import { useLanguage } from '../contexts/LanguageContext';

interface SidebarProps {
  currentRole: User['role'];
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const RoleBadge: React.FC<{ role: User['role'] }> = ({ role }) => {
  const { t } = useLanguage();
  const config = {
    admin: { label: t('role.admin'), icon: <Crown className="w-3 h-3" />, class: 'bg-violet-500/15 text-violet-400 border-violet-500/30' },
    operator: { label: t('role.operator'), icon: <Zap className="w-3 h-3" />, class: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
    marketing: { label: t('role.marketing'), icon: <Megaphone className="w-3 h-3" />, class: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    creator: { label: t('role.creator'), icon: <Star className="w-3 h-3" />, class: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  };

  const c = config[role] || config.admin;
  return (
    <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${c.class}`}>
      {c.icon}
      <span>{c.label}</span>
    </span>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ currentRole, activeTab, setActiveTab }) => {
  const { t } = useLanguage();
  const getMenuItems = (): MenuItem[] => {
    switch (currentRole) {
      case 'admin':
        return [
          { id: 'overview', label: t('nav.dashboard'), icon: <LayoutDashboard className="w-5 h-5" /> },
          { id: 'creators', label: t('nav.allCreators'), icon: <Users className="w-5 h-5" /> },
          { id: 'campaigns', label: t('nav.campaigns'), icon: <Target className="w-5 h-5" /> },
          { id: 'operators', label: t('nav.operators'), icon: <UserCheck className="w-5 h-5" /> },
          { id: 'reports', label: t('nav.reports'), icon: <FileBarChart2 className="w-5 h-5" /> },
          { id: 'messages', label: t('nav.messages'), icon: <MessageSquare className="w-5 h-5" /> },
          { id: 'settings', label: t('nav.settings'), icon: <Settings className="w-5 h-5" /> },
        ];
      case 'operator':
        return [
          { id: 'overview', label: t('nav.myDashboard'), icon: <LayoutDashboard className="w-5 h-5" /> },
          { id: 'my-creators', label: t('nav.assignedCreators'), icon: <Users className="w-5 h-5" /> },
          { id: 'content-review', label: t('nav.contentReview'), icon: <FileVideo className="w-5 h-5" /> },
          { id: 'campaigns', label: t('nav.activeCampaigns'), icon: <Target className="w-5 h-5" /> },
          { id: 'messages', label: t('nav.messages'), icon: <MessageSquare className="w-5 h-5" /> },
          { id: 'settings', label: t('nav.settings'), icon: <Settings className="w-5 h-5" /> },
        ];
      case 'marketing':
        return [
          { id: 'overview', label: t('nav.recruitmentHub'), icon: <LayoutDashboard className="w-5 h-5" /> },
          { id: 'applicants', label: t('nav.pipeline'), icon: <UserPlus className="w-5 h-5" /> },
          { id: 'messages', label: t('nav.messages'), icon: <MessageSquare className="w-5 h-5" /> },
          { id: 'settings', label: t('nav.settings'), icon: <Settings className="w-5 h-5" /> },
        ];
      case 'creator':
        return [
          { id: 'overview', label: t('nav.myDashboard'), icon: <LayoutDashboard className="w-5 h-5" /> },
          { id: 'profile', label: t('nav.portfolio'), icon: <FolderHeart className="w-5 h-5" /> },
          { id: 'content', label: t('nav.contentHub'), icon: <FileVideo className="w-5 h-5" /> },
          { id: 'campaigns', label: t('nav.myCampaigns'), icon: <Target className="w-5 h-5" /> },
          { id: 'messages', label: t('nav.messages'), icon: <MessageSquare className="w-5 h-5" /> },
          { id: 'settings', label: t('nav.settings'), icon: <Settings className="w-5 h-5" /> },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside className="w-64 glass-panel border-r border-[var(--color-card-border)] flex flex-col h-screen sticky top-0 overflow-hidden">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-radial-violet pointer-events-none" />

      {/* Brand Logo */}
      <div className="relative h-18 flex items-center px-6 py-4 border-b border-[var(--color-card-border)]">
        <div className="flex items-center space-x-3">
          <img
            src={logoImg}
            alt="E+ Agency Logo"
            className="w-9 h-9 rounded-xl object-cover shadow-lg shadow-violet-500/30"
          />
          <div>
            <h1 className="text-base font-extrabold text-white tracking-wide m-0 leading-none">E+ Agency</h1>
            <span className="text-[9px] text-slate-500 font-semibold tracking-widest uppercase">{t('nav.dashboardVersion')}</span>
          </div>
        </div>
      </div>

      {/* Role Badge Area */}
      <div className="relative px-5 py-3 border-b border-[var(--color-card-border)]">
        <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mb-1.5">{t('nav.activeSession')}</p>
        <RoleBadge role={currentRole} />
      </div>

      {/* Navigation List */}
      <nav className="relative flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-3.5 py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer group ${
                isActive
                  ? 'bg-violet-600/15 text-violet-300 border border-violet-500/25 shadow-lg shadow-violet-500/5'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              {/* Active indicator bar */}
              {isActive && (
                <span className="absolute left-0 w-0.5 h-7 bg-violet-400 rounded-r-full" />
              )}

              <span
                className={`mr-3 transition-all duration-200 ${
                  isActive
                    ? 'text-violet-400 scale-110'
                    : 'text-slate-500 group-hover:text-slate-300 group-hover:scale-105'
                }`}
              >
                {item.icon}
              </span>
              <span className="flex-1 text-left text-[13px]">{item.label}</span>

              {/* Active dot */}
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="relative p-4 border-t border-[var(--color-card-border)] bg-slate-950/30">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
          <div className="flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-500 animate-pulse" />
            <span className="text-[11px]">{t('nav.aiPowered')}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-dot-active" />
            <span className="text-[11px]">{t('nav.online')}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
