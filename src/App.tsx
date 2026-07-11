import { useState, useEffect } from 'react';
import { useDb } from './contexts/DatabaseContext';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AdminDashboard } from './views/AdminDashboard';
import { OperatorDashboard } from './views/OperatorDashboard';
import { MarketingDashboard } from './views/MarketingDashboard';
import { CreatorDashboard } from './views/CreatorDashboard';
import { CampaignsList } from './views/CampaignsList';
import { ReportsView } from './views/ReportsView';
import { MessagingView } from './views/MessagingView';
import { CreatorAuthPage } from './views/auth/CreatorAuthPage';
import { AuthCallback } from './views/auth/AuthCallback';
import { signOut } from './lib/supabase';
import { Settings, Shield, User, ExternalLink } from 'lucide-react';


function App() {
  const db = useDb();
  const { user, loading: authLoading, isDemo } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Detect /auth/callback route for OAuth redirect handling
  const isAuthCallback = window.location.pathname === '/auth/callback';

  // When changing users, reset the activeTab to overview
  useEffect(() => {
    setActiveTab('overview');
  }, [db.currentUser?.id]);

  // ── OAuth Callback Screen ─────────────────────────────────
  if (isAuthCallback) {
    return <AuthCallback onSuccess={() => window.location.replace('/')} />;
  }

  // ── Auth Gate (only when Supabase is configured) ──────────
  // If Supabase env vars are present AND user is not logged in → show auth page
  if (!isDemo && !authLoading && !user) {
    return <CreatorAuthPage />;
  }

  // ── Loading splash ────────────────────────────────────────
  if (!db.initialized || (!isDemo && authLoading)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0b0f19] text-white">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold tracking-wide text-slate-400">{t('common.initializing')}</p>
        </div>
      </div>
    );
  }


  // Render sub views
  const renderContent = () => {
    const role = db.currentUser.role;

    // Global Settings View (Shared among all roles)
    if (activeTab === 'settings') {
      return (
        <div className="glass-panel p-8 rounded-2xl space-y-6 animate-fade-in">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <Settings className="w-5 h-5 text-violet-400" />
              <span>{t('settings.title')}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">{t('settings.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-900 pt-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-350 flex items-center space-x-1.5">
                <User className="w-4 h-4 text-cyan-400" />
                <span>Personal Settings</span>
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Signed In As</label>
                  <input
                    type="text"
                    disabled
                    value={db.currentUser.name}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Email</label>
                  <input
                    type="text"
                    disabled
                    value={db.currentUser.email}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-400"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-350 flex items-center space-x-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Security & Permissions</span>
              </h3>
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-900 text-xs text-slate-400 space-y-2.5">
                <p>
                  <strong>Role Privileges:</strong> Your account is registered under{' '}
                  <span className="text-violet-400 font-semibold uppercase">{db.currentUser.role}</span> permissions.
                </p>
                <p className="leading-relaxed">
                  Authentication is handled via <strong className="text-emerald-400">Supabase Auth</strong> with Google OAuth, TikTok OAuth, and email/password support. Row-Level Security (RLS) active.
                </p>
              </div>
            </div>
          </div>

          {/* Creator Portal Share Section */}
          <div className="border-t border-slate-900 pt-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
              <ExternalLink className="w-4 h-4 text-violet-400" />
              <span>Creator Registration Portal</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Share the link below with creators so they can register with Google, TikTok, or email.
              Once registered, they appear in your creator management system automatically.
            </p>
            <div className="flex items-center space-x-3">
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-violet-400 font-mono">
                {window.location.origin}/auth
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/auth`);
                  alert('Registration link copied to clipboard!');
                }}
                className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Copy Link
              </button>
              <a
                href="/auth"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-violet-500 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Preview</span>
              </a>
            </div>
            <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/15 text-xs text-slate-400 space-y-1.5">
              <p className="font-bold text-violet-400">📋 Setup Checklist</p>
              <ul className="space-y-1 text-slate-500">
                <li className={`flex items-center space-x-2 ${import.meta.env.VITE_SUPABASE_URL ? 'text-emerald-400' : ''}`}>
                  <span>{import.meta.env.VITE_SUPABASE_URL ? '✅' : '⬜'}</span>
                  <span>{t('settings.supabaseConnected')}</span>
                </li>
                <li className={`flex items-center space-x-2 ${import.meta.env.VITE_SUPABASE_URL ? 'text-emerald-400' : ''}`}>
                  <span>{import.meta.env.VITE_SUPABASE_URL ? '✅' : '⬜'}</span>
                  <span>{t('settings.googleOAuth')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span>⬜</span>
                  <span>{t('settings.tiktokOAuth')}</span>
                </li>
                <li className={`flex items-center space-x-2 ${import.meta.env.VITE_SUPABASE_URL ? 'text-emerald-400' : ''}`}>
                  <span>{import.meta.env.VITE_SUPABASE_URL ? '✅' : '⬜'}</span>
                  <span>{t('settings.creatorTable')}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    // Messages tab — available to all roles
    if (activeTab === 'messages') {
      return (
        <MessagingView
          currentUser={db.currentUser}
          users={db.users}
          creators={db.creators}
        />
      );
    }

    // Role-specific routing logic
    switch (role) {
      case 'admin':
        if (activeTab === 'overview' || activeTab === 'creators' || activeTab === 'operators') {
          return (
            <AdminDashboard
              users={db.users}
              creators={db.creators}
              campaigns={db.campaigns}
              addUser={db.addUser}
              updateUser={db.updateUser}
              deleteUser={db.deleteUser}
              updateCreatorProfile={db.updateCreatorProfile}
            />
          );
        }
        if (activeTab === 'campaigns') {
          return (
            <CampaignsList
              campaigns={db.campaigns}
              creators={db.creators}
              addCampaign={db.addCampaign}
              deleteCampaign={db.deleteCampaign}
              canManage={true}
            />
          );
        }
        if (activeTab === 'reports') {
          return (
            <ReportsView
              creators={db.creators}
              campaigns={db.campaigns}
              users={db.users}
            />
          );
        }
        break;

      case 'operator':
        if (activeTab === 'overview' || activeTab === 'my-creators') {
          return (
            <OperatorDashboard
              currentUser={db.currentUser}
              creators={db.creators}
              drafts={db.drafts}
              campaigns={db.campaigns}
              addCreatorNote={db.addCreatorNote}
              updateDraft={db.updateDraft}
              activeSubTab="overview"
            />
          );
        }
        if (activeTab === 'content-review') {
          return (
            <OperatorDashboard
              currentUser={db.currentUser}
              creators={db.creators}
              drafts={db.drafts}
              campaigns={db.campaigns}
              addCreatorNote={db.addCreatorNote}
              updateDraft={db.updateDraft}
              activeSubTab="content-review"
            />
          );
        }
        if (activeTab === 'campaigns') {
          return (
            <CampaignsList
              campaigns={db.campaigns}
              creators={db.creators}
              addCampaign={db.addCampaign}
              deleteCampaign={db.deleteCampaign}
              canManage={false}
            />
          );
        }
        break;

      case 'marketing':
        if (activeTab === 'overview' || activeTab === 'applicants') {
          return (
            <MarketingDashboard
              applicants={db.applicants}
              users={db.users}
              updateApplicantStatus={db.updateApplicantStatus}
              addApplicant={db.addApplicant}
            />
          );
        }
        break;

      case 'creator':
        if (activeTab === 'overview' || activeTab === 'profile' || activeTab === 'content') {
          return (
            <CreatorDashboard
              currentUser={db.currentUser}
              creators={db.creators}
              drafts={db.drafts}
              updateCreatorProfile={db.updateCreatorProfile}
              addDraft={db.addDraft}
            />
          );
        }
        if (activeTab === 'campaigns') {
          const profile = db.creators.find((c) => c.userId === db.currentUser.id);
          const creatorCampaigns = db.campaigns.filter((cmp) =>
            profile ? cmp.assignedCreatorIds.includes(profile.id) : false
          );
          return (
            <CampaignsList
              campaigns={creatorCampaigns}
              creators={db.creators}
              addCampaign={db.addCampaign}
              deleteCampaign={db.deleteCampaign}
              canManage={false}
            />
          );
        }
        break;

      default:
        return (
          <div className="text-center py-10">
            <p>Access Denied or Unknown Role</p>
          </div>
        );
    }

    return (
      <div className="text-center py-12 glass-panel rounded-2xl">
        <h3 className="text-white font-semibold">{t('common.underDev')}</h3>
        <p className="text-slate-400 text-xs mt-1">{t('common.underDevDesc')}</p>
      </div>
    );
  };

  return (
    <div className="flex bg-[#0b0f19] min-h-screen text-slate-100 font-sans print:bg-white print:text-black">
      {/* Sidebar Navigation */}
      <div className="print:hidden">
        <Sidebar
          currentRole={db.currentUser?.role}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <div className="print:hidden">
          <Header
            currentUser={db.currentUser}
            users={db.users}
            onUserSwitch={db.switchUser}
            onLogout={async () => {
              await signOut();
              window.location.replace('/auth');
            }}
            notifications={db.notifications}
            onMarkRead={db.markNotificationRead}
            onMarkAllRead={db.markAllNotificationsRead}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        </div>

        {/* View Contents Panel */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto print:p-0 print:max-w-none">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
