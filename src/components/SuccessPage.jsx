import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import EmsBanner from './EmsBanner';

export default function SuccessPage({
  application,
  telegramResult,
  onSubmitAnother,
  onGoToAdmin,
}) {
  if (!application) return null;

  return (
    <div className="mx-auto w-full max-w-[640px] space-y-3 pb-10 animate-fade-in">
      <EmsBanner />

      {/* Confirmation Card */}
      <div className="overflow-hidden rounded-lg border border-[#dadce0] bg-white shadow-sm">
        <div className="h-2.5 w-full bg-[#ff0000]" />
        <div className="p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-xl font-medium text-[#202124]">
                Application Submitted / ពាក្យស្នើសុំត្រូវបានបញ្ជូនរួចរាល់
              </h2>
              <p className="mt-1 text-sm text-[#5f6368]">
                Your EMS CV application (<span className="font-mono font-medium text-[#202124]">{application.id}</span>) has been recorded.
              </p>
            </div>
          </div>

          {/* Honest Telegram Delivery Status */}
          <div className="mt-5">
            {telegramResult?.delivered ? (
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                <Send className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-medium">Telegram Notification Delivered</p>
                  <p className="text-xs text-emerald-700">
                    {telegramResult.reason}
                  </p>
                </div>
              </div>
            ) : telegramResult?.mode === 'demo' ? (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-medium">
                    Telegram Not Sent (Demo Mode / Not Configured)
                  </p>
                  <p className="text-xs text-amber-700">
                    {telegramResult.reason}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div>
                  <p className="font-medium">Telegram Delivery Failed</p>
                  <p className="text-xs text-red-700">
                    {telegramResult?.reason || 'Unable to reach Telegram endpoint.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Submitted Application Preview */}
          <div className="mt-5 rounded-lg border border-[#dadce0] bg-gray-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#5f6368] uppercase">
              <FileText className="h-4 w-4 text-[#ff0000]" />
              <span>Submitted Information Preview</span>
            </div>
            <dl className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#5f6368]">Name &amp; ID</dt>
                <dd className="font-medium text-[#202124]">{application.nameAndId}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f6368]">Gender</dt>
                <dd className="font-medium text-[#202124]">{application.gender}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f6368]">Age</dt>
                <dd className="font-medium text-[#202124]">{application.age}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f6368]">បំពង់ក (Voice / Mic Clarity)</dt>
                <dd className="font-medium text-[#202124]">
                  {application.throatClarity || '—'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#5f6368]">Name ID/Gang Name/Position(Other Characters)</dt>
                {application.otherCharName ||
                application.otherCharId ||
                application.otherCharGang ||
                application.otherCharPosition ? (
                  <dd className="mt-1 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                    <div>
                      <span className="text-[#5f6368]">Name:</span>{' '}
                      <span className="font-medium text-[#202124]">
                        {application.otherCharName || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5f6368]">#ID:</span>{' '}
                      <span className="font-medium text-[#202124]">
                        {application.otherCharId || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5f6368]">Gang Name:</span>{' '}
                      <span className="font-medium text-[#202124]">
                        {application.otherCharGang || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5f6368]">Position:</span>{' '}
                      <span className="font-medium text-[#202124]">
                        {application.otherCharPosition || '—'}
                      </span>
                    </div>
                  </dd>
                ) : (
                  <dd className="font-medium text-[#202124]">
                    {application.gangInfo || '—'}
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-xs text-[#5f6368]">Play Time</dt>
                <dd className="font-medium text-[#202124]">
                  {application.playTime || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f6368]">Work Shift</dt>
                <dd className="font-medium text-[#202124]">{application.workShift}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#5f6368]">Available Working Hours</dt>
                <dd className="font-medium text-[#202124]">
                  {application.workSchedule || '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onSubmitAnother}
              className="inline-flex items-center gap-2 rounded bg-[#ff0000] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#cc0000]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Submit another response</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
