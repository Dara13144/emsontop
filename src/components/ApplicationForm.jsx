import React, { useMemo, useState } from 'react';
import { AlertCircle, HelpCircle, Loader2, RotateCcw, Send } from 'lucide-react';
import EmsBanner from './EmsBanner';
import {
  saveApplication,
  syncApplicationToBackend,
  updateApplicationRecord,
} from '../utils/storage';
import { sendApplicationToTelegram } from '../utils/telegram';
import { calculateRadioInterviewScore, getCvStarCount } from '../utils/scoring';
import { DEFAULT_INTERVIEW_QUESTIONS } from '../utils/questions';

const INITIAL_FORM = {
  nameAndId: '',
  candidateId: '',
  gender: '',
  age: '',
  throatClarity: '',
  otherCharName: '',
  otherCharId: '',
  otherCharGang: '',
  otherCharPosition: '',
  playTime: '',
  workShift: '',
  workSchedule: '',
  answers: {},
  interviewerName: '',
  interviewScore: '',
};

const PLAY_TIME_OPTIONS = ['1–2h', '2–3h', '3–4h', '4–5h', '5–6h', '6–7h', '7–8h', '8–9h', '9–10h', '10–11h', '11–12h'];

const WORK_SHIFT_OPTIONS = [
  { value: 'Morning', label: 'Morning / វេនព្រឹក' },
  { value: 'Afternoon', label: 'Afternoon / វេនរសៀល' },
  { value: 'Evening', label: 'Evening / វេនល្ងាច' },
  { value: 'Morning + Afternoon', label: 'Morning + Afternoon / ព្រឹក + រសៀល' },
  { value: 'Afternoon + Evening', label: 'Afternoon + Evening / រសៀល + ល្ងាច' },
  { value: 'At Night', label: 'At Night / ពេលយប់' },
  { value: 'Other', label: 'Other / ផ្សេងៗ' },
];

export default function ApplicationForm({ onSuccess, questions = DEFAULT_INTERVIEW_QUESTIONS }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const activeQuestions = useMemo(
    () => (Array.isArray(questions) ? questions : DEFAULT_INTERVIEW_QUESTIONS).filter((q) => q.enabled !== false),
    [questions]
  );

  // Calculate interview score 0 to 10 dynamically from radio selections (ត្រូវ, ខុស, ពាក់កណ្តាល)
  const currentEvaluation = useMemo(() => {
    return calculateRadioInterviewScore(form.answers, activeQuestions);
  }, [form.answers, activeQuestions]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleAnswerChange = (questionId, value) => {
    setForm((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: value },
    }));
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const newErrors = {};
    if (!form.nameAndId.trim()) {
      newErrors.nameAndId = 'សូមបញ្ចូលឈ្មោះ (Name is required)';
    }
    if (!form.candidateId.trim()) {
      newErrors.candidateId = 'សូមបញ្ចូលអត្តលេខ (#ID is required)';
    }
    if (!form.gender) {
      newErrors.gender = 'សូមជ្រើសរើសភេទ (Gender is required)';
    }
    if (!form.age.trim()) {
      newErrors.age = 'សូមបញ្ចូលអាយុ (Age is required)';
    } else if (isNaN(Number(form.age)) || Number(form.age) < 10 || Number(form.age) > 99) {
      newErrors.age = 'សូមបញ្ចូលអាយុត្រឹមត្រូវ 10–99 (Please enter a valid age)';
    }
    if (!form.workShift) {
      newErrors.workShift = 'សូមជ្រើសរើសវេនធ្វើការ (Work Shift is required)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!validate()) {
      setSubmitError('សូមពិនិត្យមើលប្រអប់ដែលត្រូវការបំពេញខាងក្រោម (Please fix the required fields).');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const questionResponses = activeQuestions.map((q) => ({
        id: q.id,
        title: q.title,
        answer: (form.answers[q.id] || '').trim(),
      }));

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

      const rawName = form.nameAndId.trim();
      const rawId = form.candidateId.trim();
      const formattedId = rawId ? (rawId.startsWith('#') ? rawId : `#${rawId}`) : '';
      const combinedNameAndId = formattedId ? `${rawName} ${formattedId}` : rawName;

      const payload = {
        nameAndId: combinedNameAndId,
        gender: form.gender,
        age: form.age.trim(),
        throatClarity: form.throatClarity,
        otherCharName,
        otherCharId,
        otherCharGang,
        otherCharPosition,
        gangInfo: gangSummary,
        playTime: form.playTime,
        workShift: form.workShift,
        workSchedule: form.workSchedule.trim(),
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
        interviewerName: form.interviewerName.trim(),
      };

      // Set real calculated interview score from 0 to 10 and auto star rating (1 to 3 stars)
      payload.interviewScore = `${currentEvaluation.score} / 10`;
      payload.cvStars = getCvStarCount(payload);

      const savedApp = saveApplication(payload);
      const telegramResult = await sendApplicationToTelegram(savedApp);

      const telegramStatus = telegramResult.delivered
        ? 'delivered'
        : telegramResult.mode === 'demo'
        ? 'demo'
        : 'failed';
      const telegramError = telegramResult.delivered
        ? ''
        : telegramResult.reason || '';

      const { updatedItem } = updateApplicationRecord(savedApp.id, {
        telegramStatus,
        telegramError,
      });
      const finalApp = updatedItem || {
        ...savedApp,
        telegramStatus,
        telegramError,
      };

      // Persist application to backend so Admin Dashboard on any device sees it (even if Telegram failed)
      await syncApplicationToBackend(finalApp);

      setForm(INITIAL_FORM);
      setErrors({});
      onSuccess(finalApp, telegramResult);
    } catch (err) {
      setSubmitError(`Submission failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearConfirm = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError('');
    setShowClearConfirm(false);
  };

  return (
    <div className="mx-auto w-full max-w-[640px] space-y-3 pb-10 animate-fade-in">
      <EmsBanner />

      {/* Google Forms Title Card */}
      <div className="overflow-hidden rounded-lg border border-[#dadce0] bg-white shadow-sm">
        <div className="h-2.5 w-full bg-[#ff0000]" />
        <div className="p-6">
          <h2 className="text-2xl font-normal text-[#202124]">
            EMS CV Application Form
          </h2>
          <p className="mt-2 text-sm text-[#5f6368]">
            សូមបំពេញព័ត៌មានផ្ទាល់ខ្លួន និងឆ្លើយសំណួរសម្ភាសន៍របស់អ្នកឱ្យបានត្រឹមត្រូវដើម្បីដាក់ពាក្យចូលបម្រើការងារជាមួយក្រុមគ្រូពេទ្យ EMS។
          </p>
          <div className="mt-4 border-t border-[#dadce0] pt-3 text-xs text-[#d93025]">
            * បង្ហាញថាជាសំណួរដែលត្រូវតែឆ្លើយ (Indicates required question)
          </div>
        </div>
      </div>

      {submitError && (
        <div className="flex items-center gap-2.5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-[#d93025]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {/* SECTION 1: PERSONAL INFORMATION */}
        <div className="rounded-lg border-l-4 border-[#ff0000] bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#ff0000]">
            ផ្នែកទី ១៖ ព័ត៌មានផ្ទាល់ខ្លួន (Personal Information)
          </h3>
        </div>

        {/* 1. Name & ID (Required) */}
        <div
          className={`rounded-lg border bg-white p-6 shadow-sm transition-colors ${
            errors.nameAndId || errors.candidateId ? 'border-[#d93025]' : 'border-[#dadce0]'
          }`}
        >
          <label className="block text-base font-medium text-[#202124]">
            1. Name &amp; ID / ឈ្មោះ និង អត្តលេខ <span className="text-[#d93025]">*</span>
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            ឧទាហរណ៍៖ Sok Dara #1024
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Name:
              </label>
              <input
                type="text"
                className={`gf-input mt-1 ${errors.nameAndId ? 'gf-input-error' : ''}`}
                placeholder="Your answer / ចម្លើយរបស់អ្នក"
                value={form.nameAndId}
                onChange={(e) => handleChange('nameAndId', e.target.value)}
                disabled={isSubmitting}
              />
              {errors.nameAndId && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#d93025]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.nameAndId}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#202124]">
                #ID:
              </label>
              <input
                type="text"
                className={`gf-input mt-1 ${errors.candidateId ? 'gf-input-error' : ''}`}
                placeholder="ឧទាហរណ៍៖ #1024"
                value={form.candidateId}
                onChange={(e) => handleChange('candidateId', e.target.value)}
                disabled={isSubmitting}
              />
              {errors.candidateId && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#d93025]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.candidateId}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Gender (Required) */}
        <div
          className={`rounded-lg border bg-white p-6 shadow-sm transition-colors ${
            errors.gender ? 'border-[#d93025]' : 'border-[#dadce0]'
          }`}
        >
          <label className="block text-base font-medium text-[#202124]">
            2. Gender / ភេទ <span className="text-[#d93025]">*</span>
          </label>
          <div className="mt-4 space-y-3">
            {[
              { value: 'Male', label: 'Male / ប្រុស' },
              { value: 'Female', label: 'Female / ស្រី' },
              { value: 'Other', label: 'Other / ផ្សេងៗ' },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-3 text-sm text-[#202124]"
              >
                <input
                  type="radio"
                  name="gender"
                  value={opt.value}
                  checked={form.gender === opt.value}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  disabled={isSubmitting}
                  className="h-4 w-4 accent-[#ff0000]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
          {errors.gender && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#d93025]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.gender}
            </p>
          )}
        </div>

        {/* 3. Age (Required) */}
        <div
          className={`rounded-lg border bg-white p-6 shadow-sm transition-colors ${
            errors.age ? 'border-[#d93025]' : 'border-[#dadce0]'
          }`}
        >
          <label className="block text-base font-medium text-[#202124]">
            3. Age / អាយុ <span className="text-[#d93025]">*</span>
          </label>
          <input
            type="number"
            min="10"
            max="99"
            className={`gf-input mt-4 max-w-[200px] ${errors.age ? 'gf-input-error' : ''}`}
            placeholder="Your answer / ចម្លើយរបស់អ្នក"
            value={form.age}
            onChange={(e) => handleChange('age', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.age && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#d93025]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.age}
            </p>
          )}
        </div>

        {/* Throat Clarity / បំពង់ក (Radio) */}
        <div className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
          <label className="block text-base font-medium text-[#202124]">
            បំពង់ក (Voice / Mic Clarity)
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            កម្រិតច្បាស់នៃសំឡេងនិយាយក្នុងវិទ្យុទាក់ទង និងការនិយាយក្នុងហ្គេម
          </p>
          <div className="mt-4 space-y-3">
            {[
              { value: 'ច្បាស់ខ្លាំង', label: 'ច្បាស់ខ្លាំង' },
              { value: 'ច្បាស់ធម្មតា', label: 'ច្បាស់ធម្មតា' },
              { value: 'ច្បាស់តិចៗ', label: 'ច្បាស់តិចៗ' },
              { value: 'មិន ច្បាស់', label: 'មិន ច្បាស់' },
              { value: 'ចាស់', label: 'ចាស់' },
              { value: 'ក្មេង', label: 'ក្មេង' },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-3 text-sm text-[#202124]"
              >
                <input
                  type="radio"
                  name="throatClarity"
                  value={opt.value}
                  checked={form.throatClarity === opt.value}
                  onChange={(e) => handleChange('throatClarity', e.target.value)}
                  disabled={isSubmitting}
                  className="h-4 w-4 accent-[#ff0000]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 4. Name ID/Gang Name/Position(Other Characters) */}
        <div className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
          <label className="block text-base font-medium text-[#202124]">
            4. Name ID/Gang Name/Position(Other Characters)
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            ឈ្មោះ / អត្តលេខ / ឈ្មោះក្រុម / តួនាទី (តួអង្គផ្សេងទៀត បើមាន)
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Name:
              </label>
              <input
                type="text"
                className="gf-input mt-1.5"
                placeholder="ឈ្មោះ (បើមាន)"
                value={form.otherCharName}
                onChange={(e) => handleChange('otherCharName', e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                #ID:
              </label>
              <input
                type="text"
                className="gf-input mt-1.5"
                placeholder="ឧទាហរណ៍៖ #1024"
                value={form.otherCharId}
                onChange={(e) => handleChange('otherCharId', e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Gang Name:
              </label>
              <input
                type="text"
                className="gf-input mt-1.5"
                placeholder="ឈ្មោះក្រុម (Gang)"
                value={form.otherCharGang}
                onChange={(e) => handleChange('otherCharGang', e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202124]">
                Position:
              </label>
              <input
                type="text"
                className="gf-input mt-1.5"
                placeholder="តួនាទី (Position)"
                value={form.otherCharPosition}
                onChange={(e) => handleChange('otherCharPosition', e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* 5. Play Time (Dropdown) */}
        <div className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
          <label className="block text-base font-medium text-[#202124]">
            5. Play Time / រយៈពេលលេងក្នុងមួយថ្ងៃ
          </label>
          <select
            value={form.playTime}
            onChange={(e) => handleChange('playTime', e.target.value)}
            disabled={isSubmitting}
            className="mt-4 w-full max-w-[260px] rounded border border-[#dadce0] bg-white px-3 py-2.5 text-sm text-[#202124] outline-none focus:border-[#ff0000]"
          >
            <option value="">Choose / ជ្រើសរើស</option>
            {PLAY_TIME_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* 6. Work Shift (Required) */}
        <div
          className={`rounded-lg border bg-white p-6 shadow-sm transition-colors ${
            errors.workShift ? 'border-[#d93025]' : 'border-[#dadce0]'
          }`}
        >
          <label className="block text-base font-medium text-[#202124]">
            6. Work Shift / វេនធ្វើការ <span className="text-[#d93025]">*</span>
          </label>
          <div className="mt-4 space-y-3">
            {WORK_SHIFT_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-3 text-sm text-[#202124]"
              >
                <input
                  type="radio"
                  name="workShift"
                  value={opt.value}
                  checked={form.workShift === opt.value}
                  onChange={(e) => handleChange('workShift', e.target.value)}
                  disabled={isSubmitting}
                  className="h-4 w-4 accent-[#ff0000]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
          {errors.workShift && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#d93025]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.workShift}
            </p>
          )}
        </div>

        {/* 7. Work Schedule / Available Working Hours */}
        <div className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
          <label className="block text-base font-medium text-[#202124]">
            7. Work Schedule / Available Working Hours
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            កាលវិភាគធ្វើការ / ម៉ោងដែលអាចធ្វើការបាន (ឧទាហរណ៍៖ 8:00 AM - 12:00 PM)
          </p>
          <input
            type="text"
            className="gf-input mt-4"
            placeholder="Your answer / ចម្លើយរបស់អ្នក"
            value={form.workSchedule}
            onChange={(e) => handleChange('workSchedule', e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        {/* SECTION 2: DYNAMIC INTERVIEW QUESTIONS */}
        <div className="rounded-lg border-l-4 border-red-600 bg-red-50 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-red-700">
            <HelpCircle className="h-5 w-5 shrink-0" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              ផ្នែកទី ២៖ {activeQuestions.length} សំនួរក្នុងការសម្ភាសន៍ (Interview Questions)
            </h3>
          </div>
          <p className="mt-1 text-xs text-red-600">
            សូមជ្រើសរើសចម្លើយ ត្រូវ, ខុស ឬ ពាក់កណ្តាល សម្រាប់សំណួរនីមួយៗខាងក្រោម៖
          </p>
        </div>

        {activeQuestions.map((q) => (
          <div key={q.id} className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
            <label className="block text-base font-medium text-[#202124]">
              {q.title || q.titleKm || q.titleEn}
            </label>
            {q.subtitle && (
              <p className="mt-0.5 text-xs text-[#5f6368]">{q.subtitle}</p>
            )}
            {q.goal && (
              <p className="mt-1.5 text-xs text-[#b91c1c]">
                🎯 <span className="font-medium">គោលបំណង៖</span> {q.goal}
              </p>
            )}
            {q.hint && (
              <p className="mt-1 text-xs text-[#92400e]">
                💡 <span className="font-medium">គន្លឹះចម្លើយ៖</span> {q.hint}
              </p>
            )}
            <div className="mt-4 space-y-3">
              {(q.options && q.options.length > 0 ? q.options : ['ត្រូវ', 'ខុស', 'ពាក់កណ្តាល']).map((opt) => (
                <label
                  key={opt}
                  className="flex cursor-pointer items-center gap-3 text-sm text-[#202124]"
                >
                  <input
                    type="radio"
                    name={`question_${q.id}`}
                    value={opt}
                    checked={(form.answers[q.id] || '') === opt}
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    disabled={isSubmitting}
                    className="h-4 w-4 accent-[#ff0000]"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        {/* Interviewer Name / សម្ភាសន៍ដោយ */}
        <div className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
          <label className="block text-base font-medium text-[#202124]">
            - សម្ភាសន៍ដោយ (Interviewer Name / ID)
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            ឈ្មោះ ឬ អត្តលេខរបស់អ្នកសម្ភាសន៍ / គណៈកម្មការ
          </p>
          <input
            type="text"
            className="gf-input mt-4"
            placeholder="Your answer / ចម្លើយរបស់អ្នក"
            value={form.interviewerName}
            onChange={(e) => handleChange('interviewerName', e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded bg-[#ff0000] px-6 py-2.5 text-sm font-medium text-white shadow transition hover:bg-[#d90000] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting... / កំពុងបញ្ជូន...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Submit / ដាក់ពាក្យ</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 text-xs text-[#5f6368] hover:text-[#d93025]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear form / សម្អាតទម្រង់</span>
          </button>
        </div>
      </form>

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-[#202124]">
              Clear form? / សម្អាតទម្រង់?
            </h3>
            <p className="mt-2 text-xs text-[#5f6368]">
              This will remove all answers you have entered so far. Are you sure?
              <br />
              វានឹងលុបរាល់ចម្លើយទាំងអស់ដែលអ្នកបានបំពេញ។ តើអ្នកប្រាកដទេ?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="rounded px-3 py-1.5 text-xs font-medium text-[#5f6368] hover:bg-gray-100"
              >
                Cancel / បោះបង់
              </button>
              <button
                type="button"
                onClick={handleClearConfirm}
                className="rounded bg-[#d93025] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#b3261e]"
              >
                Clear all / សម្អាតទាំងអស់
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
