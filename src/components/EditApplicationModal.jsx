import React, { useMemo, useState } from 'react';
import { Loader2, Save, Send, X } from 'lucide-react';
import { DEFAULT_INTERVIEW_QUESTIONS, DEFAULT_RADIO_OPTIONS } from '../utils/questions';
import { calculateRadioInterviewScore, getCvStarCount } from '../utils/scoring';

const PLAY_TIME_OPTIONS = ['1–2h', '2–3h', '3–4h', '4–5h', '5–6h', '6–7h', '7–8h', '8–9h', '9–10h', '10–11h', '11–12h'];

const WORK_SHIFT_OPTIONS = [
  'Morning',
  'Afternoon',
  'Evening',
  'Morning + Afternoon',
  'Afternoon + Evening',
  'At Night',
  'Other',
];

const THROAT_OPTIONS = ['ច្បាស់ខ្លាំង', 'ច្បាស់ធម្មតា', 'ច្បាស់តិចៗ', 'មិន ច្បាស់', 'ចាស់', 'ក្មេង'];

const STATUS_OPTIONS = ['NEW', 'INTERVIEWING', 'PASSED', 'FAILED'];

function buildInitialAnswers(application, questions) {
  const answers = { ...(application?.answers || {}) };
  if (Array.isArray(application?.questionResponses)) {
    application.questionResponses.forEach((r) => {
      if (r?.id && !answers[r.id]) {
        answers[r.id] = r.answer || '';
      }
    });
  }
  questions.forEach((q) => {
    if (!answers[q.id] && application?.[q.id]) {
      answers[q.id] = application[q.id];
    }
  });
  return answers;
}

export default function EditApplicationModal({
  application,
  questions = DEFAULT_INTERVIEW_QUESTIONS,
  onClose,
  onSave,
}) {
  const activeQuestions = useMemo(
    () =>
      (Array.isArray(questions) ? questions : DEFAULT_INTERVIEW_QUESTIONS).filter(
        (q) => q.enabled !== false
      ),
    [questions]
  );

  const [form, setForm] = useState(() => ({
    nameAndId: application?.nameAndId || '',
    gender: application?.gender || 'Male',
    age: application?.age || '',
    throatClarity: application?.throatClarity || '',
    otherCharName: application?.otherCharName || '',
    otherCharId: application?.otherCharId || '',
    otherCharGang: application?.otherCharGang || application?.gangInfo || '',
    otherCharPosition: application?.otherCharPosition || '',
    playTime: application?.playTime || '',
    workShift: application?.workShift || 'Morning',
    workSchedule: application?.workSchedule || '',
    interviewerName: application?.interviewerName || '',
    status: application?.status || 'NEW',
    answers: buildInitialAnswers(application, activeQuestions),
  }));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const evaluatedScore = useMemo(
    () => calculateRadioInterviewScore(form.answers, activeQuestions),
    [form.answers, activeQuestions]
  );

  const [manualScore, setManualScore] = useState('');
  const [cvStars, setCvStars] = useState(() =>
    application?.cvStars !== undefined && application?.cvStars !== null && application?.cvStars !== ''
      ? Number(application.cvStars)
      : ''
  );

  if (!application) return null;

  const finalScoreStr = manualScore.trim()
    ? `${manualScore.trim()} / 10`
    : `${evaluatedScore.score} / 10`;

  const handleField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleAnswer = (qId, value) => {
    setForm((prev) => ({
      ...prev,
      answers: { ...prev.answers, [qId]: value },
    }));
  };

  const submitEdit = async (resendTelegram) => {
    if (saving) return;
    if (!form.nameAndId.trim()) {
      setError('សូមបញ្ចូល Name & ID');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const otherCharName = form.otherCharName.trim();
      const otherCharId = form.otherCharId.trim();
      const otherCharGang = form.otherCharGang.trim();
      const otherCharPosition = form.otherCharPosition.trim();

      const gangSummary = [
        otherCharName ? `Name: ${otherCharName}` : '',
        otherCharId ? `#ID: ${otherCharId}` : '',
        otherCharGang ? `Gang Name: ${otherCharGang}` : '',
        otherCharPosition ? `Position: ${otherCharPosition}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const questionResponses = activeQuestions.map((q) => ({
        id: q.id,
        title: q.title,
        answer: (form.answers[q.id] || '').trim(),
      }));

      const patch = {
        nameAndId: form.nameAndId.trim(),
        gender: form.gender,
        age: String(form.age || '').trim(),
        throatClarity: form.throatClarity,
        otherCharName,
        otherCharId,
        otherCharGang,
        otherCharPosition,
        gangInfo: gangSummary,
        playTime: form.playTime,
        workShift: form.workShift,
        workSchedule: form.workSchedule.trim(),
        interviewerName: form.interviewerName.trim(),
        status: form.status,
        answers: { ...form.answers },
        questionResponses,
        q1_reason: (form.answers.q1_reason || '').trim(),
        q2_experience: (form.answers.q2_experience || '').trim(),
        q3_scene_safety: (form.answers.q3_scene_safety || '').trim(),
        q4_conflict: (form.answers.q4_conflict || '').trim(),
        q5_time_commitment: (form.answers.q5_time_commitment || '').trim(),
        q6_teamwork: (form.answers.q6_teamwork || '').trim(),
        q7_rules_agreement: (form.answers.q7_rules_agreement || '').trim(),
        citizenCommunication: (form.answers.citizenCommunication || '').trim(),
        interviewScore: finalScoreStr,
        cvStars:
          cvStars === ''
            ? getCvStarCount({
                status: form.status,
                interviewScore: finalScoreStr,
              })
            : Number(cvStars),
      };

      await onSave(application.id, patch, resendTelegram);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#dadce0] bg-gray-50 px-5 py-3.5">
          <div>
            <h3 className="text-base font-semibold text-[#202124]">
              កែប្រែព័ត៌មានបេក្ខជន (Edit Application)
            </h3>
            <p className="font-mono text-xs text-[#5f6368]">{application.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded p-1.5 text-[#5f6368] hover:bg-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
          {error && (
            <p className="rounded bg-red-50 px-3 py-2 text-xs text-[#d93025]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                1. Name &amp; ID *
              </label>
              <input
                type="text"
                value={form.nameAndId}
                onChange={(e) => handleField('nameAndId', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => handleField('status', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                2. Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => handleField('gender', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                <option value="Male">Male / ប្រុស</option>
                <option value="Female">Female / ស្រី</option>
                <option value="Other">Other / ផ្សេងៗ</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                3. Age
              </label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => handleField('age', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                បំពង់ក (Voice / Mic Clarity)
              </label>
              <select
                value={form.throatClarity}
                onChange={(e) => handleField('throatClarity', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                <option value="">— ជ្រើសរើស —</option>
                {THROAT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                5. Play Time
              </label>
              <select
                value={form.playTime}
                onChange={(e) => handleField('playTime', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                <option value="">— ជ្រើសរើស —</option>
                {PLAY_TIME_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                6. Work Shift
              </label>
              <select
                value={form.workShift}
                onChange={(e) => handleField('workShift', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] bg-white px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              >
                {WORK_SHIFT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                7. Available Working Hours
              </label>
              <input
                type="text"
                value={form.workSchedule}
                onChange={(e) => handleField('workSchedule', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>
          </div>

          {/* Field 4: Other Characters */}
          <div className="rounded-lg border border-[#dadce0] bg-gray-50 p-3.5">
            <p className="text-xs font-semibold text-[#202124]">
              4. Name ID/Gang Name/Position(Other Characters)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] text-[#5f6368]">Name:</label>
                <input
                  type="text"
                  value={form.otherCharName}
                  onChange={(e) => handleField('otherCharName', e.target.value)}
                  className="mt-1 w-full rounded border border-[#dadce0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#ff0000]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5f6368]">#ID:</label>
                <input
                  type="text"
                  value={form.otherCharId}
                  onChange={(e) => handleField('otherCharId', e.target.value)}
                  className="mt-1 w-full rounded border border-[#dadce0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#ff0000]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5f6368]">Gang Name:</label>
                <input
                  type="text"
                  value={form.otherCharGang}
                  onChange={(e) => handleField('otherCharGang', e.target.value)}
                  className="mt-1 w-full rounded border border-[#dadce0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#ff0000]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5f6368]">Position:</label>
                <input
                  type="text"
                  value={form.otherCharPosition}
                  onChange={(e) => handleField('otherCharPosition', e.target.value)}
                  className="mt-1 w-full rounded border border-[#dadce0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#ff0000]"
                />
              </div>
            </div>
          </div>

          {/* Interview Questions Answers */}
          <div className="space-y-2.5 border-t border-[#dadce0] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#202124]">
                ចម្លើយសំនួរសម្ភាសន៍ (Interview Answers)
              </p>
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#ff0000]">
                ពិន្ទុ Auto: {evaluatedScore.score} / 10
              </span>
            </div>

            {activeQuestions.map((q) => (
              <div
                key={q.id}
                className="rounded-lg border border-gray-200 bg-gray-50/70 p-3"
              >
                <p className="text-xs font-medium text-[#202124]">{q.title}</p>
                <div className="mt-2 flex flex-wrap gap-4">
                  {(q.options && q.options.length > 0
                    ? q.options
                    : DEFAULT_RADIO_OPTIONS
                  ).map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-1.5 text-xs text-[#202124]"
                    >
                      <input
                        type="radio"
                        name={`edit_q_${q.id}`}
                        value={opt}
                        checked={(form.answers[q.id] || '') === opt}
                        onChange={(e) => handleAnswer(q.id, e.target.value)}
                        className="h-3.5 w-3.5 accent-[#ff0000]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Interviewer & Score override */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                - សម្ភាសន៍ដោយ (Interviewer)
              </label>
              <input
                type="text"
                value={form.interviewerName}
                onChange={(e) => handleField('interviewerName', e.target.value)}
                className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202124]">
                ពិន្ទុបន្ថែម (ទុកទទេដើម្បីប្រើ Auto: {evaluatedScore.score}/10)
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={manualScore}
                onChange={(e) => setManualScore(e.target.value)}
                placeholder={`Auto: ${evaluatedScore.score}`}
                className="mt-1 w-full rounded border border-[#dadce0] px-3 py-2 text-sm outline-none focus:border-[#ff0000]"
              />
            </div>
          </div>

          {/* CV Rating 1 to 3 Stars */}
          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3.5">
            <label className="block text-xs font-semibold text-[#202124]">
              វាយតម្លៃ CV (CV Rating: ⭐⭐⭐ ពេល CV ល្អ)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { val: '', label: 'Auto' },
                { val: 1, label: '⭐ (1)' },
                { val: 2, label: '⭐⭐ (2)' },
                { val: 3, label: '⭐⭐⭐ Good CV (3)' },
              ].map((opt) => {
                const selected = cvStars === opt.val;
                return (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setCvStars(opt.val)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                        : 'border-[#dadce0] bg-white text-[#202124] hover:bg-amber-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#dadce0] bg-gray-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-gray-200"
          >
            បោះបង់
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => submitEdit(false)}
            className="inline-flex items-center gap-1.5 rounded border border-[#dadce0] bg-white px-4 py-2 text-xs font-semibold text-[#202124] shadow-xs hover:bg-gray-100 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>រក្សាទុក (Save)</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => submitEdit(true)}
            className="inline-flex items-center gap-1.5 rounded bg-[#ff0000] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#cc0000] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>រក្សាទុក និងផ្ញើទៅ Telegram</span>
          </button>
        </div>
      </div>
    </div>
  );
}
