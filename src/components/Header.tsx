import { useState } from 'react';
import { Bell, Search, SwitchCamera, CheckCircle, Flame, Target, MessageSquare, ShieldAlert, LogOut } from 'lucide-react';
import type { User, Notification } from '../db/mockData';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  currentUser: User;
  users: User[];
  onUserSwitch: (userId: string) => void;
  onLogout?: () => void;
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  users,
  onUserSwitch,
  onLogout,
  notifications,
  onMarkRead,
  onMarkAllRead,
  searchQuery,
  setSearchQuery,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const isCreator = currentUser.role === 'creator';
  const { lang, setLang, t } = useLanguage();

  const unreadNotifications = notifications.filter((n) => !n.read);

  const getNotifIcon = (type: Notification['type']) => {
    switch (type) {
      case 'creator':
        return <Flame className="w-4 h-4 text-orange-400" />;
      case 'campaign':
        return <Target className="w-4 h-4 text-cyan-400" />;
      case 'content':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'recruitment':
        return <MessageSquare className="w-4 h-4 text-indigo-400" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-violet-400" />;
    }
  };

  const getRoleLabel = (role: User['role']) => {
    switch (role) {
      case 'admin':
        return 'Super Admin';
      case 'operator':
        return 'Operator';
      case 'marketing':
        return 'Recruiter';
      case 'creator':
        return 'Creator';
      default:
        return role;
    }
  };

  const getRoleBadgeColor = (role: User['role']) => {
    switch (role) {
      case 'admin':
        return 'bg-violet-500/20 text-violet-300 border-violet-500/30';
      case 'operator':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'marketing':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'creator':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  return (
    <header className="h-18 glass-panel border-b border-[var(--color-card-border)] flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Search Input */}
      <div className="relative w-80">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-4 w-4 text-slate-400" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('header.search')}
          className="w-full bg-slate-950/60 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-6">
        {/* Role Quick Switcher — hidden for creators */}
        {!isCreator && (
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 bg-slate-900 border border-slate-800 hover:border-violet-500/50 hover:bg-slate-800/80 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 transition-all cursor-pointer"
            >
              <SwitchCamera className="w-3.5 h-3.5 text-violet-400" />
              <span>{t('header.switchRole')}</span>
            </button>

            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-72 glass-panel rounded-xl shadow-2xl p-2 border border-slate-800 z-50">
                <div className="px-3 py-2 border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  {t('header.simulateUser')}
                </div>
                <div className="max-h-80 overflow-y-auto mt-1 space-y-0.5">
                  {users.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        onUserSwitch(user.id);
                        setShowUserDropdown(false);
                      }}
                      className={`w-full flex items-center px-3 py-2 rounded-lg hover:bg-violet-950/40 text-left transition-all cursor-pointer ${
                        currentUser.id === user.id ? 'bg-violet-950/20 border border-violet-900/40' : 'border border-transparent'
                      }`}
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-700 mr-3"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-200 truncate">{user.name}</p>
                        <p className="text-xs text-slate-400 truncate">@{user.username}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getRoleBadgeColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Language Switcher */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <button
            onClick={() => setLang('en')}
            className={`px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              lang === 'en'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLang('ar')}
            className={`px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              lang === 'ar'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ع
          </button>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-all cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-96 glass-panel rounded-xl shadow-2xl border border-slate-800 z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                <span className="font-semibold text-sm text-slate-200">
                  {t('header.notifications')} ({unreadNotifications.length} {lang === 'ar' ? 'جديد' : 'new'})
                </span>
                {unreadNotifications.length > 0 && (
                  <button
                    onClick={() => { onMarkAllRead(); }}
                    className="text-xs text-violet-400 hover:text-violet-300 font-medium cursor-pointer"
                  >
                    {t('header.markAllRead')}
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/50">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-500">{t('header.noNotifications')}</div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 hover:bg-slate-900/30 transition-all flex items-start space-x-3 cursor-pointer ${
                        !notif.read ? 'bg-violet-950/5' : ''
                      }`}
                      onClick={() => onMarkRead(notif.id)}
                    >
                      <div className="mt-0.5 p-1 rounded bg-slate-900 border border-slate-800 flex-shrink-0">
                        {getNotifIcon(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-300 leading-relaxed">{notif.text}</p>
                        <p className="text-[10px] text-slate-500 mt-1">
                          {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                          {new Date(notif.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full flex-shrink-0 mt-2"></span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info Bar */}
        <div className="flex items-center space-x-3 border-l border-slate-800 pl-6">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-9 h-9 rounded-full object-cover border-2 border-violet-500/40"
          />
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-slate-200">{currentUser.name}</p>
            <div className="flex items-center space-x-1.5">
              <span className={`text-[10px] font-medium px-2 py-0.2 rounded border ${getRoleBadgeColor(currentUser.role)}`}>
                {getRoleLabel(currentUser.role)}
              </span>
            </div>
          </div>

          {/* Logout button — all roles */}
          {onLogout && (
            <button
              onClick={onLogout}
              title="Sign Out"
              className="ml-2 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/40 text-rose-400 hover:text-rose-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:block">{t('header.signOut')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
