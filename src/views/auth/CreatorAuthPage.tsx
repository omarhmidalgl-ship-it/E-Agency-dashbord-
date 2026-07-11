import React, { useState } from 'react';
import {
  Mail, Lock, User, AtSign, Eye, EyeOff, ArrowRight,
  Sparkles, CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signInWithTikTok,
} from '../../lib/supabase';
import logoImg from '../../assets/Logo.jpeg';

// ── TikTok SVG Icon ──────────────────────────────────────────
const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.27 8.27 0 004.84 1.55V6.79a4.85 4.85 0 01-1.07-.1z"/>
  </svg>
);

// ── Google SVG Icon ──────────────────────────────────────────
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

type AuthMode = 'login' | 'register';

interface FormState {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  username: string;
}

interface StatusMsg {
  type: 'success' | 'error' | 'info';
  text: string;
}

export const CreatorAuthPage: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<string | null>(null); // which button is loading
  const [status, setStatus] = useState<StatusMsg | null>(null);

  const [form, setForm] = useState<FormState>({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
    username: '',
  });

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setStatus(null);
  };

  // ── Google OAuth ──────────────────────────────────────────
  const handleGoogle = async () => {
    setLoading('google');
    setStatus(null);
    const { error } = await signInWithGoogle();
    if (error) {
      setStatus({ type: 'error', text: error.message });
      setLoading(null);
    }
    // On success, Supabase redirects automatically
  };

  // ── TikTok OAuth ─────────────────────────────────────────
  const handleTikTok = async () => {
    setLoading('tiktok');
    setStatus(null);
    const { error } = await signInWithTikTok();
    if (error) {
      setStatus({ type: 'error', text: error.message });
      setLoading(null);
    }
  };

  // ── Email Login ───────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    setLoading('email');
    setStatus(null);
    const { error } = await signInWithEmail(form.email, form.password);
    if (error) {
      setStatus({ type: 'error', text: error.message });
    }
    setLoading(null);
  };

  // ── Email Register ────────────────────────────────────────
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setStatus({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    if (form.password.length < 8) {
      setStatus({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }
    if (!form.username.match(/^[a-z0-9_]{3,20}$/)) {
      setStatus({ type: 'error', text: 'Username: 3-20 chars, lowercase letters, numbers, underscores only.' });
      return;
    }
    setLoading('email');
    setStatus(null);
    const { error } = await signUpWithEmail(form.email, form.password, form.username, form.displayName);
    if (error) {
      setStatus({ type: 'error', text: error.message });
    } else {
      setStatus({ type: 'success', text: '🎉 Account created! Check your email to confirm your address, then log in.' });
      setMode('login');
    }
    setLoading(null);
  };

  const isEnvMissing = !import.meta.env.VITE_SUPABASE_URL;

  return (
    <div className="min-h-screen bg-[#0b0f19] flex">
      {/* ── Left Panel — Branding ─────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden flex-col justify-between p-12">
        {/* Background gradient layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950 via-[#0b0f19] to-[#0b0f19]" />
        <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-rose-600/8 blur-3xl translate-x-1/4 translate-y-1/4" />

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center space-x-3">
            <img
              src={logoImg}
              alt="E+ Agency Logo"
              className="w-11 h-11 rounded-2xl object-cover shadow-2xl shadow-violet-500/30"
            />
            <div>
              <h1 className="text-xl font-black text-white tracking-wide leading-none">E+ Agency</h1>
              <p className="text-[11px] text-violet-400 font-semibold tracking-widest uppercase">Creator Portal</p>
            </div>
          </div>
        </div>

        {/* Center copy */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-xs text-violet-300 font-semibold">Powered by AI-driven creator management</span>
            </div>
            <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight">
              Your creator<br />
              <span className="bg-gradient-to-r from-violet-400 to-rose-400 bg-clip-text text-transparent">
                journey starts here.
              </span>
            </h2>
            <p className="text-slate-400 text-base leading-relaxed max-w-md">
              Join E+ Agency and unlock dedicated operator support, brand campaign opportunities, content review workflows, and real-time performance analytics.
            </p>
          </div>

          {/* Feature bullets */}
          <div className="space-y-3">
            {[
              'Dedicated operator assigned to your account',
              'Brand campaign briefs & paid sponsorships',
              'AI-powered content strategy suggestions',
              'Real-time analytics across all platforms',
            ].map((feat) => (
              <div key={feat} className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-violet-500/15 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3 text-violet-400" />
                </div>
                <p className="text-slate-300 text-sm font-medium">{feat}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[
            { label: 'Active Creators', value: '500+' },
            { label: 'Brand Partners', value: '120+' },
            { label: 'Avg. Engagement', value: '6.8%' },
          ].map((s) => (
            <div key={s.label} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50 backdrop-blur">
              <p className="text-xl font-black text-white">{s.value}</p>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Panel — Auth Form ───────────────────────── */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center p-6 sm:p-10 relative">
        <div className="w-full max-w-md space-y-6 animate-fade-in">

          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center space-x-2.5 mb-2">
            <img
              src={logoImg}
              alt="E+ Agency Logo"
              className="w-9 h-9 rounded-xl object-cover"
            />
            <span className="text-white font-bold text-lg">E+ Agency</span>
          </div>

          {/* ── ENV Warning Banner ──────────────────────── */}
          {isEnvMissing && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-300 space-y-1">
                <p className="font-bold">⚙️ Supabase Not Connected</p>
                <p className="text-amber-400/80">Create <code className="bg-amber-900/30 px-1 rounded">.env.local</code> with your <code className="bg-amber-900/30 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="bg-amber-900/30 px-1 rounded">VITE_SUPABASE_ANON_KEY</code>. Follow the setup guide in the dashboard.</p>
              </div>
            </div>
          )}

          {/* ── Header ─────────────────────────────────── */}
          <div>
            <h2 className="text-2xl font-black text-white">
              {mode === 'login' ? 'Welcome back 👋' : 'Join E+ Agency'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {mode === 'login'
                ? 'Sign in to access your creator dashboard.'
                : 'Create your creator account in seconds.'}
            </p>
          </div>

          {/* ── Mode Tabs ──────────────────────────────── */}
          <div className="flex p-1 bg-slate-900/80 rounded-xl border border-slate-800 gap-1">
            {(['login', 'register'] as AuthMode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setStatus(null); }}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                  mode === m
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {/* ── OAuth Buttons ──────────────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            {/* Google */}
            <button
              onClick={handleGoogle}
              disabled={!!loading}
              className="flex items-center justify-center space-x-2.5 px-4 py-3 rounded-xl bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-md hover:shadow-lg group"
            >
              {loading === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
              ) : (
                <GoogleIcon />
              )}
              <span>Google</span>
            </button>

            {/* TikTok */}
            <button
              onClick={handleTikTok}
              disabled={!!loading}
              className="flex items-center justify-center space-x-2.5 px-4 py-3 rounded-xl bg-[#010101] hover:bg-[#111] text-white text-sm font-semibold border border-slate-700 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-md hover:shadow-lg group"
            >
              {loading === 'tiktok' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <TikTokIcon />
              )}
              <span>TikTok</span>
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center space-x-3">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-xs text-slate-500 font-semibold">or continue with email</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          {/* ── Status Message ─────────────────────────── */}
          {status && (
            <div className={`flex items-start space-x-3 p-3.5 rounded-xl text-xs font-medium border animate-scale-in ${
              status.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-300'
                : status.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                : 'bg-blue-500/10 border-blue-500/25 text-blue-300'
            }`}>
              {status.type === 'error'
                ? <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                : <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />}
              <p>{status.text}</p>
            </div>
          )}

          {/* ── Login Form ─────────────────────────────── */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={set('password')}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!!loading}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:opacity-60 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30"
              >
                {loading === 'email' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ── Register Form ──────────────────────────── */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Display Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={form.displayName}
                      onChange={set('displayName')}
                      placeholder="Your name"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={form.username}
                      onChange={set('username')}
                      placeholder="handle"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={set('password')}
                    placeholder="Min. 8 characters"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={form.confirmPassword}
                    onChange={set('confirmPassword')}
                    placeholder="Repeat password"
                    className={`w-full bg-slate-950 border rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all ${
                      form.confirmPassword && form.password !== form.confirmPassword
                        ? 'border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                        : 'border-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30'
                    }`}
                  />
                </div>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <p className="text-[11px] text-rose-400 mt-1.5 flex items-center space-x-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>Passwords do not match</span>
                  </p>
                )}
              </div>

              {/* Password strength */}
              {form.password && (
                <div className="space-y-1.5">
                  <div className="flex space-x-1">
                    {[8, 12, 16].map((len, i) => (
                      <div
                        key={len}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          form.password.length >= len
                            ? i === 0 ? 'bg-rose-500' : i === 1 ? 'bg-amber-500' : 'bg-emerald-500'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {form.password.length < 8 ? 'Too short' : form.password.length < 12 ? 'Acceptable' : form.password.length < 16 ? 'Good' : 'Strong ✓'}
                  </p>
                </div>
              )}

              {/* Terms */}
              <p className="text-[11px] text-slate-500 leading-relaxed">
                By registering, you agree to E+ Agency's{' '}
                <a href="#" className="text-violet-400 hover:underline">Terms of Service</a>{' '}
                and{' '}
                <a href="#" className="text-violet-400 hover:underline">Privacy Policy</a>.
              </p>

              <button
                type="submit"
                disabled={!!loading || form.password !== form.confirmPassword}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-rose-500 hover:from-violet-500 hover:to-rose-400 text-white font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:opacity-60 shadow-lg shadow-violet-500/20"
              >
                {loading === 'email' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Create Creator Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ── Footer ─────────────────────────────────── */}
          <p className="text-center text-xs text-slate-600">
            Are you an agency staff member?{' '}
            <span className="text-violet-400 font-semibold cursor-default">
              Use the internal portal →
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
