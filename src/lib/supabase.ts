import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️  Supabase environment variables missing.\n' +
    'Create a .env.local file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.\n' +
    'Running in demo mode with localStorage only.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
);

// ── Auth Helpers ─────────────────────────────────────────────

/** Sign up with email + password */
export const signUpWithEmail = async (email: string, password: string, username: string, displayName: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username,
        display_name: displayName,
        role: 'creator',
      },
    },
  });
  return { data, error };
};

/** Sign in with email + password */
export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
};

/** Sign in with Google OAuth */
export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });
  return { data, error };
};

/** Sign in with TikTok OAuth */
export const signInWithTikTok = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'tiktok' as any,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes: 'user.info.basic',
    },
  });
  return { data, error };
};

/** Sign out */
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

/** Get current session */
export const getSession = async () => {
  const { data, error } = await supabase.auth.getSession();
  return { session: data.session, error };
};

/** Get current user */
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  return { user, error };
};

/** Create/upsert creator profile after registration */
export const upsertCreatorProfile = async (userId: string, profile: {
  username: string;
  name: string;
  email: string;
  avatar_url?: string;
  bio?: string;
}) => {
  const { data, error } = await supabase
    .from('creator_profiles')
    .upsert(
      {
        user_id: userId,
        name: profile.name,
        username: profile.username,
        email: profile.email,
        avatar_url: profile.avatar_url || '',
        bio: profile.bio || 'New creator bio details...',
        category: 'General',
        status: 'new',
        joined_date: new Date().toISOString().split('T')[0],
        platforms: {},
        metrics: {
          totalViews: 0,
          totalLikes: 0,
          totalComments: 0,
          totalShares: 0,
          engagementRate: 0,
          monthlyHistory: [],
        },
        notes: [],
      },
      { onConflict: 'user_id' }   // update if already exists, insert if not
    )
    .select()
    .single();
  return { data, error };
};
