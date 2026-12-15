import { LogOut, User, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { DemoUser } from '../types/shop.ts';

interface AuthModalProps {
  isOpen: boolean;
  user: DemoUser | null;
  onClose: () => void;
  onLogin: (user: DemoUser) => void;
  onLogout: () => void;
}

export function AuthModal({
  isOpen,
  user,
  onClose,
  onLogin,
  onLogout,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    onLogin({
      name: mode === 'signup' ? name.trim() : cleanEmail.split('@')[0],
      email: cleanEmail,
      phone: phone.trim() || undefined,
    });
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bharat Gadgets Account"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-950 dark:text-orange-400" />
            <h2 className="font-display text-lg font-bold text-blue-950 dark:text-white">
              {user ? 'Your Account' : mode === 'login' ? 'Customer Login' : 'Create Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {user ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {user.name}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {user.email}
              </p>
              {user.phone && (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {user.phone}
                </p>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Demo Session Notice: Account preferences are stored locally in your browser.
            </p>
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-red-300 bg-red-50 text-sm font-semibold text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-blue-950 text-white dark:bg-orange-600'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-blue-950 text-white dark:bg-orange-600'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                {error}
              </p>
            )}

            {mode === 'signup' && (
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            )}

            <input
              type="email"
              required
              placeholder="Email Address (e.g. aarav@example.in)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />

            {mode === 'signup' && (
              <input
                type="tel"
                placeholder="Mobile Number (+91, optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Demonstration storefront sign-in: saves your profile locally without collecting passwords or OTPs.
            </p>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-blue-950 text-sm font-semibold text-white hover:bg-blue-900 dark:bg-orange-600 dark:hover:bg-orange-700"
            >
              {mode === 'login' ? 'Continue to Bharat Gadgets' : 'Create Local Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
