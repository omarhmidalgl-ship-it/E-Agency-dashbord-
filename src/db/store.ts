import { useState, useEffect } from 'react';
import * as initialData from './mockData';
import { supabase } from '../lib/supabase';

// Storage keys for demo fallback
const KEYS = {
  USERS: 'eplus_users',
  CREATORS: 'eplus_creators',
  CAMPAIGNS: 'eplus_campaigns',
  DRAFTS: 'eplus_drafts',
  APPLICANTS: 'eplus_applicants',
  NOTIFICATIONS: 'eplus_notifications',
  CURRENT_USER_ID: 'eplus_current_user_id',
};

// Initialize localStorage if not present (demo mode fallback)
const initLocalStorage = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(initialData.defaultUsers));
  }
  if (!localStorage.getItem(KEYS.CREATORS)) {
    localStorage.setItem(KEYS.CREATORS, JSON.stringify(initialData.defaultCreators));
  }
  if (!localStorage.getItem(KEYS.CAMPAIGNS)) {
    localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(initialData.defaultCampaigns));
  }
  if (!localStorage.getItem(KEYS.DRAFTS)) {
    localStorage.setItem(KEYS.DRAFTS, JSON.stringify(initialData.defaultContentDrafts));
  }
  if (!localStorage.getItem(KEYS.APPLICANTS)) {
    localStorage.setItem(KEYS.APPLICANTS, JSON.stringify(initialData.defaultApplicants));
  }
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(initialData.defaultNotifications));
  }
  if (!localStorage.getItem(KEYS.CURRENT_USER_ID)) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, 'u-admin-1');
  }
};

export const useDatabase = () => {
  const [initialized, setInitialized] = useState(false);
  const [users, setUsers] = useState<initialData.User[]>([]);
  const [creators, setCreators] = useState<initialData.CreatorProfile[]>([]);
  const [campaigns, setCampaigns] = useState<initialData.Campaign[]>([]);
  const [drafts, setDrafts] = useState<initialData.ContentDraft[]>([]);
  const [applicants, setApplicants] = useState<initialData.Applicant[]>([]);
  const [notifications, setNotifications] = useState<initialData.Notification[]>([]);
  
  // Real active user from Supabase or simulated local storage user
  const [currentUser, setCurrentUser] = useState<initialData.User>({
    id: 'u-admin-1',
    username: 'admin',
    name: 'E+ Admin',
    email: 'admin@eplus.agency',
    role: 'admin',
    avatar: 'https://ui-avatars.com/api/?name=E%2B+Admin&background=8b5cf6&color=fff&size=150',
  });

  const isDemo = !import.meta.env.VITE_SUPABASE_URL;

  // ── Sync Logic: Load Data ────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      // 1. Fallback / Seed Local Storage
      initLocalStorage();

      // Read local storage lists
      const localUsers: initialData.User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      const localCreators: initialData.CreatorProfile[] = JSON.parse(localStorage.getItem(KEYS.CREATORS) || '[]');
      const localCampaigns: initialData.Campaign[] = JSON.parse(localStorage.getItem(KEYS.CAMPAIGNS) || '[]');
      const localDrafts: initialData.ContentDraft[] = JSON.parse(localStorage.getItem(KEYS.DRAFTS) || '[]');
      const localApplicants: initialData.Applicant[] = JSON.parse(localStorage.getItem(KEYS.APPLICANTS) || '[]');
      const localNotifications: initialData.Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');

      if (isDemo) {
        // --- DEMO MODE (Local Storage Only) ---
        setUsers(localUsers);
        setCreators(localCreators);
        setCampaigns(localCampaigns);
        setDrafts(localDrafts);
        setApplicants(localApplicants);
        setNotifications(localNotifications);
        
        const storedUserId = localStorage.getItem(KEYS.CURRENT_USER_ID) || 'u-admin-1';
        const match = localUsers.find((u) => u.id === storedUserId) || localUsers[0];
        if (match) setCurrentUser(match);
      } else {
        // --- LIVE SUPABASE INTEGRATION MODE ---
        try {
          // A. Fetch Auth Session User
          const { data: { session } } = await supabase.auth.getSession();

          if (session?.user) {
            const authUser = session.user;
            const email = authUser.email || '';

            // Staff whitelist: ONLY match against the hardcoded defaultUsers list,
            // never against localStorage (which could be stale or manipulated).
            // This prevents any self-registered user from accidentally getting staff role.
            const STAFF_EMAILS = initialData.defaultUsers.map((u) => u.email.toLowerCase());
            const isStaff = STAFF_EMAILS.includes(email.toLowerCase());
            const staffMatch = isStaff
              ? initialData.defaultUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())
              : undefined;

            if (staffMatch) {
              // Set staff context
              setCurrentUser({
                ...staffMatch,
                id: authUser.id,
              });
            } else {
              // Creator context: Fetch profile from table
              let { data: profile } = await supabase
                .from('creator_profiles')
                .select('*')
                .eq('user_id', authUser.id)
                .maybeSingle();

              // ── Auto-create profile if it doesn't exist yet ──
              if (!profile) {
                const oauthName =
                  authUser.user_metadata?.full_name ||
                  authUser.user_metadata?.name ||
                  email.split('@')[0] ||
                  'Creator';

                const rawUsername = email.split('@')[0].replace(/[^a-z0-9_]/gi, '_').toLowerCase().slice(0, 20);

                const oauthAvatar =
                  authUser.user_metadata?.avatar_url ||
                  authUser.user_metadata?.picture ||
                  '';

                const { data: created } = await supabase
                  .from('creator_profiles')
                  .insert({
                    user_id: authUser.id,
                    display_name: oauthName,
                    username: rawUsername,
                    email,
                    avatar_url: oauthAvatar,
                    bio: 'New creator bio details...',
                    category: 'General',
                    status: 'new',
                    joined_date: new Date().toISOString().split('T')[0],
                    platforms: {},
                    metrics: {
                      totalViews: 0, totalLikes: 0, totalComments: 0,
                      totalShares: 0, engagementRate: 0, monthlyHistory: [],
                    },
                    notes: [],
                  })
                  .select()
                  .single();

                profile = created;
              }

              setCurrentUser({
                id: authUser.id,
                username: profile?.username || email.split('@')[0],
                name: profile?.display_name || profile?.name ||
                  authUser.user_metadata?.full_name ||
                  authUser.user_metadata?.name ||
                  'Creator',
                email,
                role: 'creator',
                avatar:
                  profile?.avatar_url ||
                  authUser.user_metadata?.avatar_url ||
                  authUser.user_metadata?.picture ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.display_name || profile?.name || 'Creator')}&background=8b5cf6&color=fff`,
              });
            }

          }

          // B. Fetch Campaigns
          const { data: dbCampaigns } = await supabase.from('campaigns').select('*');
          if (dbCampaigns) {
            setCampaigns(dbCampaigns.map(c => ({
              id: c.id,
              brand: c.brand,
              name: c.name,
              budget: Number(c.budget),
              assignedCreatorIds: c.assigned_creator_ids || [],
              deliverables: c.deliverables,
              dueDate: c.due_date,
              status: c.status,
            })));
          } else {
            setCampaigns(localCampaigns);
          }

          // C. Fetch Creator Profiles — never use localStorage in live mode
          const { data: dbProfiles } = await supabase.from('creator_profiles').select('*');
          if (dbProfiles) {
            setCreators(dbProfiles.map(p => ({
              id: p.id,
              userId: p.user_id,
              name: p.display_name || p.name || 'Creator',
              username: p.username,
              email: p.email,
              category: p.category || 'General',
              status: p.status || 'new',
              operatorId: p.operator_id || '',
              joinedDate: p.joined_date || new Date().toISOString().split('T')[0],
              bio: p.bio || '',
              portfolioUrl: p.portfolio_url || '',
              avatarUrl: p.avatar_url || '',
              platforms: p.platforms || {},
              metrics: p.metrics || { totalViews: 0, totalLikes: 0, totalComments: 0, totalShares: 0, engagementRate: 0, monthlyHistory: [] },
              notes: p.notes || [],
            })));
          }

          // D. Fetch Drafts
          const { data: dbDrafts } = await supabase.from('content_drafts').select('*');
          if (dbDrafts) {
            setDrafts(dbDrafts.map(d => ({
              id: d.id,
              creatorId: d.creator_id,
              title: d.title,
              platform: d.platform,
              type: d.type,
              status: d.status,
              submittedAt: d.submitted_at,
              fileUrl: d.file_url,
              caption: d.caption,
              operatorFeedback: d.operator_feedback,
              publishedUrl: d.published_url,
            })));
          } else {
            setDrafts(localDrafts);
          }

          // E. Fetch Applicants
          const { data: dbApplicants } = await supabase.from('applicants').select('*');
          if (dbApplicants) {
            setApplicants(dbApplicants.map(a => ({
              id: a.id,
              name: a.name,
              username: a.username,
              email: a.email,
              category: a.category,
              platforms: a.platforms || [],
              status: a.status,
              appliedDate: a.applied_date,
              bio: a.bio,
            })));
          } else {
            setApplicants(localApplicants);
          }

          // F. Fetch Notifications
          const { data: dbNotifications } = await supabase.from('notifications').select('*').order('timestamp', { ascending: false });
          if (dbNotifications) {
            setNotifications(dbNotifications.map(n => ({
              id: n.id,
              text: n.text,
              type: n.type,
              timestamp: n.timestamp,
              read: n.read,
              link: n.link,
            })));
          } else {
            setNotifications(localNotifications);
          }

          // Fetch real Supabase UUIDs for staff by querying creator_profiles by email
          // (staff also get a creator_profile row from the trigger, which stores user_id = real UUID)
          const staffEmails = initialData.defaultUsers.map((u) => u.email);
          const { data: staffProfiles } = await supabase
            .from('creator_profiles')
            .select('user_id, email')
            .in('email', staffEmails);

          // Build a map: email → real Supabase UUID
          const emailToUUID: Record<string, string> = {};
          if (staffProfiles) {
            staffProfiles.forEach((p: { user_id: string; email: string }) => {
              emailToUUID[p.email.toLowerCase()] = p.user_id;
            });
          }

          // Update defaultUsers with real UUIDs where available
          const usersWithRealIds = initialData.defaultUsers.map((u) => ({
            ...u,
            id: emailToUUID[u.email.toLowerCase()] || u.id,
          }));

          setUsers(usersWithRealIds);

        } catch (e) {
          console.error('Supabase sync loading error:', e);
          // Don't fall back to localStorage for creators in live mode
          // to avoid showing fake/stale data
          setCampaigns(localCampaigns);
          setDrafts(localDrafts);
          setApplicants(localApplicants);
          setNotifications(localNotifications);
          setUsers(initialData.defaultUsers);
        }
      }
      setInitialized(true);
    };

    loadData();
    return () => { cancelled = true; };
  }, [isDemo]);

  // ── Real-time: auto-refresh creators when new profiles are added ──
  useEffect(() => {
    if (isDemo) return;

    const channel = supabase
      .channel('creator_profiles_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'creator_profiles',
      }, async () => {
        // Re-fetch all profiles on any change (INSERT, UPDATE, DELETE)
        const { data: dbProfiles } = await supabase.from('creator_profiles').select('*');
        if (dbProfiles) {
          setCreators(dbProfiles.map(p => ({
            id: p.id,
            userId: p.user_id,
            name: p.display_name || p.name || 'Creator',
            username: p.username,
            email: p.email,
            category: p.category || 'General',
            status: p.status || 'new',
            operatorId: p.operator_id || '',
            joinedDate: p.joined_date || new Date().toISOString().split('T')[0],
            bio: p.bio || '',
            portfolioUrl: p.portfolio_url || '',
            avatarUrl: p.avatar_url || '',
            platforms: p.platforms || {},
            metrics: p.metrics || { totalViews: 0, totalLikes: 0, totalComments: 0, totalShares: 0, engagementRate: 0, monthlyHistory: [] },
            notes: p.notes || [],
          })));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [isDemo]);

  // Helper to save to local storage (fallback helper)
  const saveState = (key: string, data: any, setter: Function) => {
    localStorage.setItem(key, JSON.stringify(data));
    setter(data);
  };

  // Change current user (simulated dropdown in Header)
  const switchUser = async (userId: string) => {
    if (isDemo) {
      localStorage.setItem(KEYS.CURRENT_USER_ID, userId);
      const match = users.find((u) => u.id === userId) || users[0];
      if (match) setCurrentUser(match);
    } else {
      // Staff switch context locally
      const match = users.find((u) => u.id === userId);
      if (match) setCurrentUser(match);
    }
  };

  // ── USER Operations ──────────────────────────────────────
  const addUser = async (user: Omit<initialData.User, 'id'>) => {
    const newId = `u-${user.role}-${Date.now()}`;
    const newUser = { ...user, id: newId };
    const updated = [...users, newUser];
    saveState(KEYS.USERS, updated, setUsers);
  };

  const updateUser = async (updatedUser: initialData.User) => {
    const updated = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    saveState(KEYS.USERS, updated, setUsers);
  };

  const deleteUser = async (userId: string) => {
    const updated = users.filter((u) => u.id !== userId);
    saveState(KEYS.USERS, updated, setUsers);
  };

  // ── CREATOR Operations ───────────────────────────────────
  const addCreatorProfile = async (profile: Omit<initialData.CreatorProfile, 'id'>) => {
    const newId = `cr-${Date.now()}`;
    const newProfile = { ...profile, id: newId };

    if (!isDemo) {
      try {
        await supabase.from('creator_profiles').insert({
          user_id: profile.userId,
          name: profile.name,
          username: profile.username,
          email: profile.email,
          category: profile.category,
          status: profile.status,
          operator_id: profile.operatorId,
          joined_date: profile.joinedDate,
          bio: profile.bio,
          portfolio_url: profile.portfolioUrl,
          platforms: profile.platforms,
          metrics: profile.metrics,
          notes: profile.notes,
        });
      } catch (err) {
        console.error('Failed to insert creator profile in Supabase:', err);
      }
    }

    const updated = [...creators, newProfile];
    saveState(KEYS.CREATORS, updated, setCreators);
    return newProfile;
  };

  const updateCreatorProfile = async (updatedProfile: initialData.CreatorProfile) => {
    if (!isDemo) {
      try {
        await supabase
          .from('creator_profiles')
          .update({
            name: updatedProfile.name,
            username: updatedProfile.username,
            email: updatedProfile.email,
            category: updatedProfile.category,
            status: updatedProfile.status,
            operator_id: updatedProfile.operatorId,
            bio: updatedProfile.bio,
            portfolio_url: updatedProfile.portfolioUrl,
            avatar_url: updatedProfile.avatarUrl || null,
            platforms: updatedProfile.platforms,
            metrics: updatedProfile.metrics,
            notes: updatedProfile.notes,
          })
          .eq('id', updatedProfile.id);
      } catch (err) {
        console.error('Failed to update creator profile in Supabase:', err);
      }
    }

    const updated = creators.map((c) => (c.id === updatedProfile.id ? updatedProfile : c));
    saveState(KEYS.CREATORS, updated, setCreators);
  };

  const addCreatorNote = async (creatorId: string, author: string, text: string) => {
    const target = creators.find((c) => c.id === creatorId);
    if (!target) return;

    const newNote: initialData.CreatorNote = {
      id: `n-${Date.now()}`,
      author,
      text,
      timestamp: new Date().toISOString(),
    };

    const updatedProfile = {
      ...target,
      notes: [newNote, ...target.notes],
    };
    await updateCreatorProfile(updatedProfile);
    await addNotification(`New internal note added for ${target.name} by ${author}.`, 'creator');
  };

  // ── CAMPAIGN Operations ──────────────────────────────────
  const addCampaign = async (campaign: Omit<initialData.Campaign, 'id'>) => {
    const newId = `cmp-${Date.now()}`;
    const newCampaign = { ...campaign, id: newId };

    if (!isDemo) {
      try {
        await supabase.from('campaigns').insert({
          brand: campaign.brand,
          name: campaign.name,
          budget: campaign.budget,
          assigned_creator_ids: campaign.assignedCreatorIds,
          deliverables: campaign.deliverables,
          due_date: campaign.dueDate,
          status: campaign.status,
        });
      } catch (err) {
        console.error('Failed to insert campaign in Supabase:', err);
      }
    }

    const updated = [...campaigns, newCampaign];
    saveState(KEYS.CAMPAIGNS, updated, setCampaigns);
    await addNotification(`New marketing campaign created: ${campaign.brand} - ${campaign.name}.`, 'campaign');
  };

  const updateCampaign = async (updatedCampaign: initialData.Campaign) => {
    if (!isDemo) {
      try {
        await supabase
          .from('campaigns')
          .update({
            brand: updatedCampaign.brand,
            name: updatedCampaign.name,
            budget: updatedCampaign.budget,
            assigned_creator_ids: updatedCampaign.assignedCreatorIds,
            deliverables: updatedCampaign.deliverables,
            due_date: updatedCampaign.dueDate,
            status: updatedCampaign.status,
          })
          .eq('id', updatedCampaign.id);
      } catch (err) {
        console.error('Failed to update campaign in Supabase:', err);
      }
    }

    const updated = campaigns.map((c) => (c.id === updatedCampaign.id ? updatedCampaign : c));
    saveState(KEYS.CAMPAIGNS, updated, setCampaigns);
  };

  const deleteCampaign = async (campaignId: string) => {
    if (!isDemo) {
      try {
        await supabase.from('campaigns').delete().eq('id', campaignId);
      } catch (err) {
        console.error('Failed to delete campaign in Supabase:', err);
      }
    }

    const updated = campaigns.filter((c) => c.id !== campaignId);
    saveState(KEYS.CAMPAIGNS, updated, setCampaigns);
  };

  // ── DRAFT Operations ─────────────────────────────────────
  const addDraft = async (draft: Omit<initialData.ContentDraft, 'id'>) => {
    const newId = `dft-${Date.now()}`;
    const newDraft = { ...draft, id: newId };

    if (!isDemo) {
      try {
        await supabase.from('content_drafts').insert({
          creator_id: draft.creatorId,
          title: draft.title,
          platform: draft.platform,
          type: draft.type,
          status: draft.status,
          submitted_at: draft.submittedAt,
          file_url: draft.fileUrl,
          caption: draft.caption,
          operator_feedback: draft.operatorFeedback,
          published_url: draft.publishedUrl,
        });
      } catch (err) {
        console.error('Failed to insert draft in Supabase:', err);
      }
    }

    const updated = [...drafts, newDraft];
    saveState(KEYS.DRAFTS, updated, setDrafts);

    const creator = creators.find((c) => c.id === draft.creatorId);
    if (creator && draft.status === 'submitted') {
      await addNotification(`${creator.name} submitted a new draft for review: "${draft.title}".`, 'content');
    }
  };

  const updateDraft = async (updatedDraft: initialData.ContentDraft) => {
    const originalDraft = drafts.find((d) => d.id === updatedDraft.id);

    if (!isDemo) {
      try {
        await supabase
          .from('content_drafts')
          .update({
            title: updatedDraft.title,
            platform: updatedDraft.platform,
            type: updatedDraft.type,
            status: updatedDraft.status,
            submitted_at: updatedDraft.submittedAt,
            file_url: updatedDraft.fileUrl,
            caption: updatedDraft.caption,
            operator_feedback: updatedDraft.operatorFeedback,
            published_url: updatedDraft.publishedUrl,
          })
          .eq('id', updatedDraft.id);
      } catch (err) {
        console.error('Failed to update draft in Supabase:', err);
      }
    }

    const updated = drafts.map((d) => (d.id === updatedDraft.id ? updatedDraft : d));
    saveState(KEYS.DRAFTS, updated, setDrafts);

    // Notifications
    if (originalDraft && originalDraft.status !== updatedDraft.status) {
      const creator = creators.find((c) => c.id === updatedDraft.creatorId);
      if (creator) {
        if (updatedDraft.status === 'approved') {
          await addNotification(`Content draft "${updatedDraft.title}" has been APPROVED by operator.`, 'content');
        } else if (updatedDraft.status === 'rejected') {
          await addNotification(`Content draft "${updatedDraft.title}" has been REJECTED/Needs changes.`, 'content');
        } else if (updatedDraft.status === 'submitted') {
          await addNotification(`${creator.name} submitted draft for review: "${updatedDraft.title}".`, 'content');
        } else if (updatedDraft.status === 'published') {
          await addNotification(`Content draft "${updatedDraft.title}" has been PUBLISHED online.`, 'content');
        }
      }
    }
  };

  // ── RECRUITMENT Operations ───────────────────────────────
  const addApplicant = async (applicant: Omit<initialData.Applicant, 'id'>) => {
    const newId = `ap-${Date.now()}`;
    const newApplicant = { ...applicant, id: newId };

    if (!isDemo) {
      try {
        await supabase.from('applicants').insert({
          name: applicant.name,
          username: applicant.username,
          email: applicant.email,
          category: applicant.category,
          platforms: applicant.platforms,
          status: applicant.status,
          applied_date: applicant.appliedDate,
          bio: applicant.bio,
        });
      } catch (err) {
        console.error('Failed to insert applicant in Supabase:', err);
      }
    }

    const updated = [...applicants, newApplicant];
    saveState(KEYS.APPLICANTS, updated, setApplicants);
    await addNotification(`New creator application received from ${applicant.name} (@${applicant.username}).`, 'recruitment');
  };

  const updateApplicantStatus = async (applicantId: string, status: initialData.Applicant['status'], operatorId?: string) => {
    const target = applicants.find((a) => a.id === applicantId);
    if (!target) return;

    if (!isDemo) {
      try {
        await supabase
          .from('applicants')
          .update({ status })
          .eq('id', applicantId);
      } catch (err) {
        console.error('Failed to update applicant status in Supabase:', err);
      }
    }

    const updatedApplicant = { ...target, status };
    const updatedList = applicants.map((a) => (a.id === applicantId ? updatedApplicant : a));
    saveState(KEYS.APPLICANTS, updatedList, setApplicants);

    if (status === 'approved') {
      const newUserId = `u-creator-${Date.now()}`;
      
      // Auto creator creation
      await addCreatorProfile({
        userId: newUserId,
        name: target.name,
        username: target.username,
        email: target.email,
        category: target.category,
        status: 'new',
        operatorId: operatorId || '',
        joinedDate: new Date().toISOString().split('T')[0],
        bio: target.bio,
        portfolioUrl: `https://eplus.agency/creators/${target.username}`,
        platforms: target.platforms.reduce((acc: any, platform: string) => {
          acc[platform] = `${target.username}_official`;
          return acc;
        }, {}),
        metrics: {
          totalViews: 0,
          totalLikes: 0,
          totalComments: 0,
          totalShares: 0,
          engagementRate: 2.5,
          monthlyHistory: [{ month: 'Joined', views: 0, likes: 0, comments: 0, shares: 0, followers: 1000 }],
        },
        notes: [{
          id: `n-${Date.now()}`,
          author: 'System',
          text: 'Creator approved from recruitment pipeline.',
          timestamp: new Date().toISOString()
        }],
      });

      await addNotification(`Applicant ${target.name} has been APPROVED and a new creator profile was created.`, 'recruitment');
    } else if (status === 'rejected') {
      await addNotification(`Applicant ${target.name} was marked as rejected in the pipeline.`, 'recruitment');
    } else if (status === 'interview') {
      await addNotification(`Applicant ${target.name} scheduled for interview phase.`, 'recruitment');
    }
  };

  // ── NOTIFICATION Operations ──────────────────────────────
  const addNotification = async (text: string, type: initialData.Notification['type']) => {
    const newNotif: initialData.Notification = {
      id: `nt-${Date.now()}`,
      text,
      type,
      timestamp: new Date().toISOString(),
      read: false,
    };

    if (!isDemo) {
      try {
        await supabase.from('notifications').insert({
          text,
          type,
          timestamp: newNotif.timestamp,
          read: false,
        });
      } catch (err) {
        console.error('Failed to insert notification in Supabase:', err);
      }
    }

    const updated = [newNotif, ...notifications].slice(0, 50);
    saveState(KEYS.NOTIFICATIONS, updated, setNotifications);
  };

  const markNotificationRead = async (id: string) => {
    if (!isDemo) {
      try {
        await supabase
          .from('notifications')
          .update({ read: true })
          .eq('id', id);
      } catch (err) {
        console.error('Failed to update notification in Supabase:', err);
      }
    }

    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveState(KEYS.NOTIFICATIONS, updated, setNotifications);
  };

  const markAllNotificationsRead = async () => {
    if (!isDemo) {
      try {
        await supabase
          .from('notifications')
          .update({ read: true })
          .eq('read', false);
      } catch (err) {
        console.error('Failed to bulk-update notifications in Supabase:', err);
      }
    }

    const updated = notifications.map((n) => ({ ...n, read: true }));
    saveState(KEYS.NOTIFICATIONS, updated, setNotifications);
  };

  return {
    initialized,
    users,
    creators,
    campaigns,
    drafts,
    applicants,
    notifications,
    currentUser,
    switchUser,
    addUser,
    updateUser,
    deleteUser,
    addCreatorProfile,
    updateCreatorProfile,
    addCreatorNote,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    addDraft,
    updateDraft,
    addApplicant,
    updateApplicantStatus,
    markNotificationRead,
    markAllNotificationsRead,
  };
};
