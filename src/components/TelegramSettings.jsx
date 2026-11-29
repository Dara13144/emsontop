import React, { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Save,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { saveTelegramConfig } from '../utils/storage';

export default function TelegramSettings({ config, onSaveConfig }) {
  const [form, setForm] = useState(config);
  const [savedToast, setSavedToast] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const updated = saveTelegramConfig(form);
    onSaveConfig(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const isLive = !form.demoMode && Boolean(form.TELEGRAM_API_ENDPOINT.trim());

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 pb-10 animate-fade-in">
      <div className="overflow-hidden rounded-lg border border-[#dadce0] bg-white shadow-sm">
        <div className="h-2 w-full bg-[#ff0000]" />
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#202124]">
                Telegram Bot Configuration
              </h2>
              <p className="mt-1 text-sm text-[#5f6368]">
                Configure secure backend delivery or test in Demo Mode.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                isLive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {isLive ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>Live Endpoint Active</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Demo Mode</span>
                </>
              )}
            </span>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            <div>
              <p className="font-semibold">Security Notice (Frontend-Only)</p>
              <p className="mt-0.5 text-blue-800">
                Never expose your <code>TELEGRAM_BOT_TOKEN</code> in browser
                JavaScript. Store <code>TELEGRAM_BOT_TOKEN</code> on your
                backend server or serverless function, and enter its secure
                proxy URL below as <code>TELEGRAM_API_ENDPOINT</code>.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#202124]">
                TELEGRAM_API_ENDPOINT
              </label>
              <p className="mt-0.5 text-xs text-[#5f6368]">
                Your secure backend POST endpoint (e.g.{' '}
                <code>https://your-api.example.com/api/telegram</code>)
              </p>
              <input
                type="url"
                value={form.TELEGRAM_API_ENDPOINT}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    TELEGRAM_API_ENDPOINT: e.target.value,
                  }))
                }
                placeholder="https://your-backend.example.com/api/send-telegram"
                className="mt-2 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#202124]">
                TELEGRAM_CHAT_ID
              </label>
              <p className="mt-0.5 text-xs text-[#5f6368]">
                Target group or admin chat ID (optional if hardcoded on your
                backend).
              </p>
              <input
                type="text"
                value={form.TELEGRAM_CHAT_ID}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    TELEGRAM_CHAT_ID: e.target.value,
                  }))
                }
                placeholder="-1001234567890"
                className="mt-2 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>

            <div className="rounded-lg border border-[#dadce0] bg-gray-50 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.demoMode}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, demoMode: e.target.checked }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#ff0000]"
                />
                <div>
                  <span className="block text-sm font-medium text-[#202124]">
                    Enable Demo Mode (Local Storage Only)
                  </span>
                  <span className="block text-xs text-[#5f6368]">
                    When enabled, submissions are saved locally and Telegram
                    delivery is skipped with a clear Demo Mode notice.
                  </span>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-1.5 text-xs text-[#5f6368]">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Token is never stored in browser</span>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded bg-[#ff0000] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#cc0000]"
              >
                <Save className="h-4 w-4" />
                <span>Save Settings</span>
              </button>
            </div>

            {savedToast && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Settings saved successfully.</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
