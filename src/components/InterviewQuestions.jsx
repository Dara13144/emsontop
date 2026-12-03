import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  HeartPulse,
  HelpCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DEFAULT_INTERVIEW_QUESTIONS } from '../utils/questions';

const ICON_MAP = {
  heart: HeartPulse,
  check: CheckCircle,
  shield: ShieldCheck,
  alert: AlertTriangle,
  users: Users,
  help: HelpCircle,
};

export default function InterviewQuestions({
  onGoToForm,
  questions = DEFAULT_INTERVIEW_QUESTIONS,
}) {
  const activeQuestions = (Array.isArray(questions) ? questions : DEFAULT_INTERVIEW_QUESTIONS)
    .filter((q) => q.enabled !== false);

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-4 pb-12 animate-fade-in">
      {/* Header Banner */}
      <div className="overflow-hidden rounded-xl border border-red-200 bg-gradient-to-r from-red-600 to-red-700 p-6 text-white shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <HelpCircle className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {activeQuestions.length} សំនួរក្នុងការសម្ភាសន៍ EMS
            </h1>
            <p className="mt-1 text-sm text-red-100">
              EMS Interview Preparation Guide &amp; Key Questions
            </p>
          </div>
        </div>
        <div className="mt-4 border-t border-white/20 pt-3 text-xs text-red-100 leading-relaxed">
          📌 ទាំងនេះជាសំណួរគន្លឹះសំខាន់ៗទាំង {activeQuestions.length} ដែលបេក្ខជនត្រូវជ្រើសរើសចម្លើយ (ត្រូវ, ខុស, ពាក់កណ្តាល) ក្នុងការសម្ភាសន៍របស់អង្គភាពគ្រូពេទ្យ EMS ONTOP។
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3.5">
        {/* Voice/Mic Clarity requirement box */}
        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600 text-white text-xs font-bold">
              🎙️
            </span>
            <div>
              <h4 className="text-sm font-semibold text-[#202124]">
                លក្ខខណ្ឌសំឡេង / បំពង់ក (Mic Clarity)
              </h4>
              <p className="text-xs text-[#5f6368]">
                បេក្ខជនត្រូវមានបំពង់ក ឬកម្រិតសំឡេងនិយាយក្នុងវិទ្យុទាក់ទង៖ <strong className="text-emerald-700">ច្បាស់ខ្លាំង / ច្បាស់ធម្មតា</strong> ឬ <strong className="text-amber-600">ច្បាស់តិចៗ</strong> (ដើម្បីងាយស្រួលទាក់ទងពេលចុះជួយសង្គ្រោះ)
              </p>
            </div>
          </div>
        </div>

        {activeQuestions.map((q) => {
          const Icon = ICON_MAP[q.iconKey] || HelpCircle;
          return (
            <div
              key={q.id}
              className="rounded-xl border border-[#dadce0] bg-white p-5 shadow-sm transition-all hover:border-red-400 hover:shadow-md"
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-[#202124]">
                    {q.title}
                  </h3>

                  {(q.purpose || q.tip) && (
                    <div className="mt-2.5 space-y-1.5 text-xs">
                      {q.purpose && (
                        <div className="flex items-start gap-1.5 text-[#5f6368]">
                          <span className="font-semibold text-red-600 shrink-0">🎯 គោលបំណង៖</span>
                          <span>{q.purpose}</span>
                        </div>
                      )}
                      {q.tip && (
                        <div className="flex items-start gap-1.5 text-[#5f6368]">
                          <span className="font-semibold text-emerald-600 shrink-0">💡 គន្លឹះឆ្លើយ៖</span>
                          <span className="text-[#3c4043]">{q.tip}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Interviewer note */}
        <div className="rounded-xl border border-[#dadce0] bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-[#202124]">
                - សម្ភាសន៍ដោយ (Interviewer)
              </h3>
              <div className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex items-start gap-1.5 text-[#5f6368]">
                  <span className="font-semibold text-red-600 shrink-0">🎯 គោលបំណង៖</span>
                  <span>កត់ត្រាឈ្មោះ ឬអត្តលេខរបស់គណៈកម្មការ/ថ្នាក់ដឹកនាំដែលបានធ្វើការសម្ភាសន៍បេក្ខជន។</span>
                </div>
                <div className="flex items-start gap-1.5 text-[#5f6368]">
                  <span className="font-semibold text-emerald-600 shrink-0">💡 គន្លឹះឆ្លើយ៖</span>
                  <span className="text-[#3c4043]">បេក្ខជន ឬគណៈកម្មការសម្ភាសន៍ ត្រូវបញ្ជាក់ឈ្មោះ និងអត្តលេខអ្នកសម្ភាសន៍ឱ្យបានច្បាស់លាស់ (ឧទាហរណ៍៖ Sok Dara #1001)។</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Call to action */}
      <div className="rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
        <h4 className="text-base font-semibold text-[#202124]">ត្រៀមខ្លួនរួចរាល់ហើយឬនៅ?</h4>
        <p className="mt-1 text-xs text-[#5f6368]">
          បំពេញពាក្យសុំឥឡូវនេះ ដើម្បីឱ្យក្រុមការងារ EMS ពិនិត្យ និងកោះហៅសម្ភាសន៍ផ្ទាល់។
        </p>
        <button
          onClick={onGoToForm}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700"
        >
          <span>បំពេញពាក្យសុំ (Application Form)</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
