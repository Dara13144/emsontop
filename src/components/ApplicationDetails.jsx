import React from 'react';
import { ArrowLeft, Calendar, Clock, Trash2, User } from 'lucide-react';
import { formatTelegramMessage } from '../utils/telegram';

export default function ApplicationDetails({
  application,
  onBack,
  onDelete,
}) {
  if (!application) return null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 pb-10 animate-fade-in">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium text-[#202124] transition hover:bg-white/70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(application.id)}
          className="inline-flex items-center gap-1.5 rounded border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-[#d93025] transition hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
          <span>Delete</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#dadce0] bg-white shadow-sm">
        <div className="h-2 w-full bg-[#ff0000]" />
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#dadce0] pb-4">
            <div>
              <span className="font-mono text-xs text-[#5f6368]">
                {application.id}
              </span>
              <h2 className="mt-1 text-2xl font-semibold text-[#202124]">
                {application.nameAndId}
              </h2>
            </div>
            <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-[#ff0000]">
              {application.status}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-3.5">
              <dt className="flex items-center gap-1.5 text-xs text-[#5f6368]">
                <User className="h-3.5 w-3.5" />
                Gender
              </dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.gender}
              </dd>
            </div>

            <div className="rounded-lg bg-gray-50 p-3.5">
              <dt className="text-xs text-[#5f6368]">Age</dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.age}
              </dd>
            </div>

            <div className="rounded-lg bg-gray-50 p-3.5">
              <dt className="text-xs text-[#5f6368]">
                Gang Name / Gang ID / Position
              </dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.gangInfo || 'N/A'}
              </dd>
            </div>

            <div className="rounded-lg bg-gray-50 p-3.5">
              <dt className="flex items-center gap-1.5 text-xs text-[#5f6368]">
                <Clock className="h-3.5 w-3.5" />
                Play Time
              </dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.playTime || 'N/A'}
              </dd>
            </div>

            <div className="rounded-lg bg-gray-50 p-3.5">
              <dt className="text-xs text-[#5f6368]">Work Shift</dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.workShift}
              </dd>
            </div>

            <div className="rounded-lg bg-gray-50 p-3.5">
              <dt className="flex items-center gap-1.5 text-xs text-[#5f6368]">
                <Calendar className="h-3.5 w-3.5" />
                Available Working Hours
              </dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.workSchedule || 'N/A'}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h3 className="text-xs font-semibold tracking-wider text-[#5f6368] uppercase">
              Telegram Message Payload Preview
            </h3>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-[#dadce0] bg-gray-900 p-4 text-xs leading-relaxed text-gray-100">
              {formatTelegramMessage(application)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
