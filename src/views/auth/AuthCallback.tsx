import { useEffect, useState } from 'react';
import { supabase, upsertCreatorProfile } from '../../lib/supabase';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * AuthCallback
 * Handles the redirect from Google / TikTok OAuth.
 * Supabase automatically parses the URL hash/params.
 * We just wait for the session, then create/update the creator profile.
 */
export const AuthCallback: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Completing sign in…');

  useEffect(() => {
    const handle = async () => {
      try {
        // Supabase processes the OAuth callback from the URL automatically
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error || !session) {
          // Parse hash or query parameters for detailed OAuth errors
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          const queryParams = new URLSearchParams(window.location.search);
          
          const oauthError = hashParams.get('error') || queryParams.get('error') || error?.message;
          const oauthDesc = hashParams.get('error_description') || queryParams.get('error_description');

          setStatus('error');
          setMessage(
            oauthDesc 
              ? `Error: ${oauthDesc} (${oauthError})`
              : oauthError || 'Authentication failed. Please try again.'
          );
          return;
        }

        const user = session.user;

        // Determine provider
        const provider = user.app_metadata?.provider || 'email';

        // Auto-populate profile fields from OAuth metadata
        const oauthName = user.user_metadata?.full_name || user.user_metadata?.name || '';
        const oauthAvatar = user.user_metadata?.avatar_url || user.user_metadata?.picture || '';
        const oauthEmail = user.email || '';

        // Derive a username from email or name
        const baseUsername = (oauthEmail.split('@')[0] || oauthName.toLowerCase().replace(/\s+/g, '_') || 'creator')
          .replace(/[^a-z0-9_]/g, '_')
          .slice(0, 20);

        setMessage(`Welcome! Setting up your creator profile…`);

        // Create/update creator profile
        const { error: profileError } = await upsertCreatorProfile(user.id, {
          username: baseUsername,
          name: oauthName || baseUsername,
          email: oauthEmail,
          avatar_url: oauthAvatar,
          bio: `Creator joined via ${provider} login.`,
        });

        if (profileError) {
          // Non-fatal — profile might already exist
          console.warn('Profile upsert warning:', profileError.message);
        }

        setStatus('success');
        setMessage(`You're in! Redirecting to your dashboard…`);

        setTimeout(() => {
          onSuccess();
        }, 1200);
      } catch (err) {
        setStatus('error');
        setMessage('Something went wrong. Please try again.');
        console.error(err);
      }
    };

    handle();
  }, [onSuccess]);

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-6">
      <div className="glass-panel max-w-sm w-full p-8 rounded-2xl text-center space-y-5 border border-slate-800 animate-scale-in">
        {/* E+ Logo */}
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-rose-500 flex items-center justify-center shadow-xl shadow-violet-500/30">
            <span className="text-white font-black text-base">E+</span>
          </div>
        </div>

        {/* Status icon */}
        <div className="flex justify-center">
          {status === 'loading' && (
            <div className="w-14 h-14 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
            </div>
          )}
          {status === 'success' && (
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
          )}
          {status === 'error' && (
            <div className="w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-rose-400" />
            </div>
          )}
        </div>

        <div>
          <h3 className="text-white font-bold text-base">
            {status === 'loading' ? 'Authenticating…' : status === 'success' ? 'All set!' : 'Authentication Error'}
          </h3>
          <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">{message}</p>
        </div>

        {status === 'error' && (
          <button
            onClick={() => window.location.replace('/auth')}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all cursor-pointer"
          >
            Back to Login
          </button>
        )}

        {status === 'loading' && (
          <div className="flex justify-center space-x-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
