import { useState } from 'react';
import { Fingerprint, LogIn, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { register, login, loading, error, setError, apiStatus } = useAuth();
  const [tab, setTab] = useState('login');
  const [loginId, setLoginId] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const id = loginId.trim().toLowerCase();
    if (!id) return;
    try {
      if (tab === 'register') {
        await register(id, displayName.trim() || id);
      } else {
        await login(id);
      }
    } catch {
      /* error in context */
    }
  };

  const suggestId = () => {
    const adj = ['swift', 'bright', 'cosmic', 'nova', 'prime'][Math.floor(Math.random() * 5)];
    const num = Math.floor(1000 + Math.random() * 9000);
    setLoginId(`${adj}_reader_${num}`);
  };

  return (
    <div className="mesh-bg flex min-h-screen items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="animate-float mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 shadow-glow">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white glow-text">
            Summarize<span className="text-cyan-400">AI</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Your unique Login ID unlocks your private summary vault
          </p>
          <div
            className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${
              apiStatus.online
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-red-500/20 text-red-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
              }`}
            />
            {apiStatus.online ? 'API connected' : 'API offline — start backend'}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 shadow-glow">
          <div className="mb-6 flex rounded-xl bg-white/5 p-1">
            <button
              type="button"
              onClick={() => { setTab('login'); setError(null); }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                tab === 'login' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setTab('register'); setError(null); }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                tab === 'register' ? 'bg-violet-500/20 text-violet-300' : 'text-slate-400'
              }`}
            >
              Create ID
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                <Fingerprint className="h-3.5 w-3.5" />
                Login ID
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                placeholder="e.g. cosmic_reader_4821"
                maxLength={32}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
              <button
                type="button"
                onClick={suggestId}
                className="mt-2 text-xs text-cyan-400 hover:text-cyan-300"
              >
                ✨ Generate unique ID
              </button>
            </div>

            {tab === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How we greet you"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-violet-400/50 focus:outline-none focus:ring-2 focus:ring-violet-400/20"
                />
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || loginId.length < 3}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3.5 font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-50"
            >
              {tab === 'register' ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Account
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Enter Dashboard
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500">
            3–32 chars · letters, numbers, _ and - only
          </p>
        </div>
      </div>
    </div>
  );
}
