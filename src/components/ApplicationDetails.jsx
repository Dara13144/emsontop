import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Loader2,
  Send,
  Trash2,
  User,
} from 'lucide-react';
import { formatTelegramMessage } from '../utils/telegram';
import { formatCvStars, getCvStarCount } from '../utils/scoring';
import EditApplicationModal from './EditApplicationModal';

export default function ApplicationDetails({
  application,
  questions,
  onBack,
  onDelete,
  onRetryTelegram,
  onUpdateApplication,
}) {
  const [retrying, setRetrying] = useState(false);
  const [retryFeedback, setRetryFeedback] = useState('');
  const [editOpen, setEditOpen] = useState(false);

  if (!application) return null;

  const handleResend = async () => {
    if (!onRetryTelegram || retrying) return;
    setRetrying(true);
    setRetryFeedback('');
    try {
      const res = await onRetryTelegram(application);
      setRetryFeedback(
        res.delivered
          ? '✓ ផ្ញើទៅ Telegram Bot & Group ជោគជ័យ!'
          : `✕ ផ្ញើមិនបានសម្រេច៖ ${res.reason}`
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 pb-10 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium text-[#202124] transition hover:bg-white/70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          {onUpdateApplication && (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 rounded border border-blue-200 bg-white px-3 py-1.5 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
            >
              <Edit3 className="h-4 w-4" />
              <span>Edit</span>
            </button>
          )}

          {onRetryTelegram && (
            <button
              type="button"
              onClick={handleResend}
              disabled={retrying}
              className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
            >
              {retrying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>
                {application.telegramStatus === 'delivered'
                  ? 'Resend to Telegram'
                  : 'Send to Telegram'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(application.id)}
            className="inline-flex items-center gap-1.5 rounded border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-[#d93025] transition hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Telegram Delivery Status Card */}
      {application.telegramStatus && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 text-xs ${
            application.telegramStatus === 'delivered'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : application.telegramStatus === 'failed'
              ? 'border-red-200 bg-red-50 text-[#d93025]'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {application.telegramStatus === 'delivered' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <div>
              <span className="font-semibold">
                Telegram Status:{' '}
                {application.telegramStatus === 'delivered'
                  ? 'Delivered (បានផ្ញើជោគជ័យ)'
                  : application.telegramStatus === 'failed'
                  ? 'Failed (ផ្ញើមិនជោគជ័យ)'
                  : 'Demo Mode'}
              </span>
              {application.telegramError && (
                <p className="mt-0.5 text-[11px]">{application.telegramError}</p>
              )}
              {retryFeedback && (
                <p className="mt-0.5 font-semibold">{retryFeedback}</p>
              )}
            </div>
          </div>
        </div>
      )}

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
            <div className="flex flex-wrap items-center gap-2">
              {getCvStarCount(application) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <span>{formatCvStars(getCvStarCount(application))}</span>
                  {getCvStarCount(application) === 3 && <span>Good CV</span>}
                </span>
              )}
              <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-[#ff0000]">
                {application.status}
              </span>
            </div>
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
              <dt className="text-xs text-[#5f6368]">បំពង់ក (Voice / Mic)</dt>
              <dd className="mt-1 font-medium text-[#202124]">
                {application.throatClarity || 'N/A'}
              </dd>
            </div>

            <div className="rounded-lg bg-gray-50 p-3.5 sm:col-span-2">
              <dt className="text-xs text-[#5f6368]">
                Name ID/Gang Name/Position(Other Characters)
              </dt>
              {application.otherCharName ||
              application.otherCharId ||
              application.otherCharGang ||
              application.otherCharPosition ? (
                <dd className="mt-1.5 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-[#5f6368]">Name:</span>{' '}
                    <span className="font-medium text-[#202124]">
                      {application.otherCharName || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5f6368]">#ID:</span>{' '}
                    <span className="font-medium text-[#202124]">
                      {application.otherCharId || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5f6368]">Gang Name:</span>{' '}
                    <span className="font-medium text-[#202124]">
                      {application.otherCharGang || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5f6368]">Position:</span>{' '}
                    <span className="font-medium text-[#202124]">
                      {application.otherCharPosition || 'N/A'}
                    </span>
                  </div>
                </dd>
              ) : (
                <dd className="mt-1 font-medium text-[#202124]">
                  {application.gangInfo || 'N/A'}
                </dd>
              )}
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

          {/* Interview Questions Answers Section */}
          <div className="mt-6 border-t border-[#dadce0] pt-5">
            <h3 className="text-sm font-semibold text-[#202124]">
              ចម្លើយសំនួរក្នុងការសម្ភាសន៍ (Interview Responses)
            </h3>
            <div className="mt-3 space-y-3">
              {[
                ...(Array.isArray(application.questionResponses) &&
                application.questionResponses.length > 0
                  ? application.questionResponses.map((r) => ({
                      title: r.title,
                      ans: r.answer,
                    }))
                  : [
                      { title: 'សំណួរទី ១៖ មូលហេតុចង់ចូលធ្វើពេទ្យ', ans: application.q1_reason },
                      { title: 'សំណួរទី ២៖ តើ Roleplay មានន័យដូចម្តេច?', ans: application.q2_experience },
                      { title: 'សំណួរទី ៣៖ ចូររៀបរាប់ពាក្យបច្ចេកទេសក្នុង Roleplay ឱ្យបាន ៥ ឡើងទៅ', ans: application.q3_scene_safety },
                      { title: 'សំណួរទី ៤៖ តើយល់យ៉ាងណាដែររវាងស្ថាប័នរដ្ឋ និង Gang?', ans: application.q4_conflict },
                      { title: 'សំណួរទី ៥៖ របៀបការពារខ្លួនក្នុងហេតុការណ៍ផ្សេងៗ', ans: application.q5_time_commitment },
                      { title: 'សំណួរទី ៦៖ តើធ្លាប់បានដឹងអំពីច្បាប់ពេទ្យ ឬការដាក់ Bill ដែរទេ? (៣ ចំណុច)', ans: application.q6_teamwork },
                      { title: 'សំណួរទី ៧៖ តើការត្រូវតែគោរព និងឱ្យតម្លៃថ្នាក់លើ ត្រូវ ឬ ខុស?', ans: application.q7_rules_agreement },
                      { title: 'សំណួរទី ៨៖ ការនិយាយស្តីជាមួយប្រជាជនក្នុងក្រុង (Communication with Citizens)', ans: application.citizenCommunication },
                    ]),
                { title: '- សម្ភាសន៍ដោយ (Interviewer)', ans: application.interviewerName },
                { title: '- ពិន្ទុក្នុងការសម្ភាសន៍ (Interview Score)', ans: application.interviewScore ? `${application.interviewScore}` : 'N/A' },
              ].map((item, idx) => (
                <div key={idx} className="rounded-lg border border-gray-100 bg-gray-50 p-3.5 text-xs">
                  <p className="font-semibold text-[#202124]">{item.title}</p>
                  <p className="mt-1 text-[#5f6368] whitespace-pre-wrap">
                    {item.ans ? item.ans : <span className="italic text-gray-400">គ្មានចម្លើយ (No answer)</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>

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

      {editOpen && onUpdateApplication && (
        <EditApplicationModal
          application={application}
          questions={questions}
          onClose={() => setEditOpen(false)}
          onSave={async (id, patch, resendTelegram) => {
            const res = await onUpdateApplication(id, patch, resendTelegram);
            if (resendTelegram) {
              setRetryFeedback(
                res?.delivered
                  ? '✓ បានកែប្រែ និងផ្ញើទៅ Telegram ជោគជ័យ!'
                  : `✓ បានកែប្រែទិន្នន័យ (Telegram: ${res?.reason || 'Failed'})`
              );
            } else {
              setRetryFeedback('✓ បានកែប្រែព័ត៌មានដោយជោគជ័យ!');
            }
          }}
        />
      )}
    </div>
  );
}
