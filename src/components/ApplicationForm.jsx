import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, Send } from 'lucide-react';
import EmsBanner from './EmsBanner';
import { saveApplication } from '../utils/storage';
import { sendApplicationToTelegram } from '../utils/telegram';

const INITIAL_FORM = {
  nameAndId: '',
  gender: '',
  age: '',
  gangInfo: '',
  playTime: '',
  workShift: '',
  workSchedule: '',
};

const PLAY_TIME_OPTIONS = ['1–2h', '2–3h', '3–4h', '4–5h', '5–6h'];

const WORK_SHIFT_OPTIONS = [
  { value: 'Morning', label: 'Morning / វេនព្រឹក' },
  { value: 'Afternoon', label: 'Afternoon / វេនរសៀល' },
  { value: 'Evening', label: 'Evening / វេនល្ងាច' },
  { value: 'Morning + Afternoon', label: 'Morning + Afternoon / ព្រឹក + រសៀល' },
  { value: 'Afternoon + Evening', label: 'Afternoon + Evening / រសៀល + ល្ងាច' },
  { value: 'Other', label: 'Other / ផ្សេងៗ' },
];

export default function ApplicationForm({ onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const newErrors = {};
    if (!form.nameAndId.trim()) {
      newErrors.nameAndId = 'សូមបញ្ចូលឈ្មោះ និង អត្តលេខ (Name & ID is required)';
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
      const savedApp = saveApplication({
        nameAndId: form.nameAndId.trim(),
        gender: form.gender,
        age: form.age.trim(),
        gangInfo: form.gangInfo.trim(),
        playTime: form.playTime,
        workShift: form.workShift,
        workSchedule: form.workSchedule.trim(),
      });

      const telegramResult = await sendApplicationToTelegram(savedApp);

      setForm(INITIAL_FORM);
      setErrors({});
      onSuccess(savedApp, telegramResult);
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
            សូមបំពេញព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នកឱ្យបានត្រឹមត្រូវដើម្បីដាក់ពាក្យចូលបម្រើការងារជាមួយក្រុមគ្រូពេទ្យ EMS។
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
        {/* 1. Name & ID (Required) */}
        <div
          className={`rounded-lg border bg-white p-6 shadow-sm transition-colors ${
            errors.nameAndId ? 'border-[#d93025]' : 'border-[#dadce0]'
          }`}
        >
          <label className="block text-base font-medium text-[#202124]">
            1. Name &amp; ID / ឈ្មោះ និង អត្តលេខ <span className="text-[#d93025]">*</span>
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            ឧទាហរណ៍៖ Sok Dara #1024
          </p>
          <input
            type="text"
            className={`gf-input mt-4 ${errors.nameAndId ? 'gf-input-error' : ''}`}
            placeholder="Your answer / ចម្លើយរបស់អ្នក"
            value={form.nameAndId}
            onChange={(e) => handleChange('nameAndId', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.nameAndId && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#d93025]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.nameAndId}
            </p>
          )}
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

        {/* 4. Gang Name / Gang ID / Position */}
        <div className="rounded-lg border border-[#dadce0] bg-white p-6 shadow-sm">
          <label className="block text-base font-medium text-[#202124]">
            4. Gang Name / Gang ID / Position
          </label>
          <p className="mt-0.5 text-xs text-[#5f6368]">
            ឈ្មោះក្រុម / អត្តលេខក្រុម / តួនាទី (បើមាន)
          </p>
          <input
            type="text"
            className="gf-input mt-4"
            placeholder="Your answer / ចម្លើយរបស់អ្នក"
            value={form.gangInfo}
            onChange={(e) => handleChange('gangInfo', e.target.value)}
            disabled={isSubmitting}
          />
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

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded bg-[#ff0000] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#cc0000] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting...</span>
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
            className="inline-flex items-center gap-1.5 rounded px-3 py-2 text-sm font-medium text-[#ff0000] transition hover:bg-red-100/70"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear form / លុបទម្រង់</span>
          </button>
        </div>
      </form>

      {/* Clear Form Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl animate-fade-in">
            <h3 className="text-lg font-medium text-[#202124]">
              Clear form? / លុបទម្រង់?
            </h3>
            <p className="mt-2 text-sm text-[#5f6368]">
              This will remove your answers from all questions and cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="rounded px-4 py-2 text-sm font-medium text-[#5f6368] hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearConfirm}
                className="rounded bg-[#ff0000] px-4 py-2 text-sm font-medium text-white hover:bg-[#cc0000]"
              >
                Clear form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
