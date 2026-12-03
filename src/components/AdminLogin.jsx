import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { loginAdmin } from '../utils/auth';

export default function AdminLogin({ onSuccess, onBackToForm }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (!username.trim() || !password) {
      setError('សូមបញ្ចូល Username និង Password (Username and password are required)');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const result = await loginAdmin(username, password, remember);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md py-6 pb-12 animate-fade-in">
      <div className="overflow-hidden rounded-xl border border-[#dadce0] bg-white shadow-md">
        <div className="h-2.5 w-full bg-[#ff0000]" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#ff0000]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-xl font-bold text-[#202124]">
              Admin Dashboard Login
            </h2>
            <p className="mt-1 text-xs text-[#5f6368]">
              សូមចូលគណនី Admin ដើម្បីគ្រប់គ្រងបេក្ខជន និងសំណួរសម្ភាសន៍
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#d93025]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                Username / ឈ្មោះគណនី
              </label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin"
                className="mt-1.5 w-full rounded-lg border border-[#dadce0] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#ff0000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                Password / ពាក្យសម្ងាត់
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#dadce0] py-2.5 pr-10 pl-3.5 text-sm outline-none transition focus:border-[#ff0000]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#5f6368] hover:text-[#202124]"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#5f6368]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 accent-[#ff0000]"
              />
              <span>ចងចាំការចូលប្រើ (Keep me logged in)</span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#ff0000] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cc0000] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              <span>{isLoading ? 'កំពុងផ្ទៀងផ្ទាត់...' : 'ចូលប្រើ (Login)'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-[#dadce0] pt-4 text-xs">
            <button
              type="button"
              onClick={onBackToForm}
              className="inline-flex items-center gap-1 text-[#5f6368] hover:text-[#202124]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>ត្រឡប់ទៅ Application Form</span>
            </button>

            <span className="inline-flex items-center gap-1 text-[#5f6368]">
              <Lock className="h-3 w-3" />
              <span>EMS ONTOP Admin</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
