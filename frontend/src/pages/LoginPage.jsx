import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  Heart,
  LogOut,
  MessageSquare,
  ShieldAlert,
  UserCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const {
    user,
    loginDemo,
    registerDemo,
    logoutDemo,
    wishlist,
    feedbackHistory,
    savedItineraries,
  } = useApp();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeCity, setHomeCity] = useState('Bengaluru');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = loginDemo(email, password);
      if (!res.ok) setError(res.error);
    } else {
      if (name.trim().length < 2) {
        setError('Please enter your name.');
        return;
      }
      if (!email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 5) {
        setError('Demo password must be at least 5 characters.');
        return;
      }
      const res = registerDemo({ name, email, password, homeCity });
      if (!res.ok) setError(res.error);
    }
  };

  if (user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
          <div>
            <strong>Demo Authentication Notice:</strong> Your session is stored locally in
            browser LocalStorage without a database or production security tokens.
          </div>
        </div>

        <div className="rounded-3xl border border-sand-200 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-700 text-white dark:bg-coastal-600">
                <UserCircle2 className="h-9 w-9" />
              </div>
              <div>
                <span className="rounded-full bg-coastal-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
                  {user.role} (Demo)
                </span>
                <h1 className="mt-1 font-display text-2xl font-bold text-forest-900 dark:text-white">
                  {user.name}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {user.email} · Home city: {user.homeCity}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              {user.role === 'admin' && (
                <Link to="/admin" className="btn-secondary">
                  Open Admin Dashboard
                </Link>
              )}
              <button type="button" onClick={logoutDemo} className="btn-primary bg-rose-700 hover:bg-rose-800 dark:bg-rose-700 dark:hover:bg-rose-600">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Link
              to="/wishlist"
              className="rounded-2xl border border-sand-200 bg-sand-50 p-5 hover:border-forest-600 dark:border-slate-700 dark:bg-slate-800"
            >
              <Heart className="h-5 w-5 text-rose-500" />
              <p className="mt-2 text-2xl font-bold text-forest-900 dark:text-white">{wishlist.length}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Saved Wishlist Items</p>
            </Link>
            <Link
              to="/planner"
              className="rounded-2xl border border-sand-200 bg-sand-50 p-5 hover:border-forest-600 dark:border-slate-700 dark:bg-slate-800"
            >
              <Bookmark className="h-5 w-5 text-forest-700 dark:text-sky-400" />
              <p className="mt-2 text-2xl font-bold text-forest-900 dark:text-white">
                {savedItineraries.length}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Saved Itineraries</p>
            </Link>
            <div className="rounded-2xl border border-sand-200 bg-sand-50 p-5 dark:border-slate-700 dark:bg-slate-800">
              <MessageSquare className="h-5 w-5 text-coastal-600 dark:text-sky-400" />
              <p className="mt-2 text-2xl font-bold text-forest-900 dark:text-white">
                {feedbackHistory.length}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Feedback History Entries</p>
            </div>
          </div>

          {feedbackHistory.length > 0 && (
            <div className="mt-8 border-t border-sand-100 pt-6 dark:border-slate-800">
              <h2 className="text-base font-bold text-forest-900 dark:text-white">Your Feedback History</h2>
              <div className="mt-3 space-y-2.5">
                {feedbackHistory.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-sand-200 bg-sand-50 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div className="flex justify-between font-bold text-forest-900 dark:text-white">
                      <span>
                        {rev.targetName || rev.targetId} — {rev.title}
                      </span>
                      <span>★ {rev.rating}</span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
        <div>
          <strong>Demo Authentication Only:</strong> Credentials and sessions are stored locally
          in browser LocalStorage for demonstration — not production-grade security.
        </div>
      </div>

      <div className="rounded-3xl border border-sand-200 bg-white p-7 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex rounded-xl bg-sand-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-bold ${
              mode === 'login'
                ? 'bg-white text-forest-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Demo Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-bold ${
              mode === 'register'
                ? 'bg-white text-forest-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Demo Register
          </button>
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold text-forest-900 dark:text-white">
          {mode === 'login' ? 'Welcome Back, Explorer' : 'Create Demo Account'}
        </h1>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Explorer"
                  className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Home City</label>
                <input
                  type="text"
                  value={homeCity}
                  onChange={(e) => setHomeCity(e.target.value)}
                  className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@tourmate.in"
              className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="input-surface mt-1 w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full">
            {mode === 'login' ? 'Sign In (Demo)' : 'Create Account (Demo)'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-6 border-t border-sand-100 pt-4 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Quick Demo Credentials:</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('demo@tourmate.in');
                  setPassword('demo123');
                }}
                className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs font-semibold text-forest-800 hover:bg-sand-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300"
              >
                Fill Traveller Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@tourmate.in');
                  setPassword('admin123');
                }}
                className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs font-semibold text-coastal-700 hover:bg-sand-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400"
              >
                Fill Admin Demo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
