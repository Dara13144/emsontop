import React from 'react';
import { HelpCircle, CheckCircle, AlertTriangle, ShieldCheck, HeartPulse, Clock, Users, ArrowRight } from 'lucide-react';

const QUESTIONS = [
  {
    id: 1,
    title: '១. មូលហេតុអ្វីបានជាអ្នកចង់ចូលរួមបម្រើការងារក្នុងអង្គភាព EMS?',
    purpose: 'ស្វែងយល់ពីគោលបំណង និងឆន្ទៈពិតប្រាកដរបស់បេក្ខជន។',
    tip: 'ឆ្លើយដោយភាពស្មោះត្រង់ បង្ហាញពីចំណង់ចំណូលចិត្តក្នុងការជួយសង្គ្រោះអ្នកដទៃ និងការលះបង់ពេលវេលា។',
    icon: HeartPulse,
  },
  {
    id: 2,
    title: '២. តើអ្នកធ្លាប់មានបទពិសោធន៍ក្នុងការងារសង្គ្រោះបន្ទាន់ (EMS / Doctor) ក្នុងក្រុងពីមុនមកដែរឬទេ?',
    purpose: 'វាស់ស្ទង់កម្រិតយល់ដឹងអំពី Roleplay និងមូលដ្ឋានគ្រឹះនៃវិជ្ជាជីវៈពេទ្យ។',
    tip: 'បើធ្លាប់មាន សូមរៀបរាប់ពីតួនាទីកន្លងមក។ បើមិនធ្លាប់ទេ សូមបង្ហាញពីឆន្ទៈក្នុងការរៀនសូត្រពីច្បាប់ និងវេជ្ជសាស្ត្រមូលដ្ឋាន។',
    icon: CheckCircle,
  },
  {
    id: 3,
    title: '៣. នៅពេលដែលអ្នកចុះទៅកន្លែងកើតហេតុគ្រោះថ្នាក់ ឬមានការបាញ់ប្រហារ តើអ្វីជាអាទិភាពដំបូងរបស់អ្នក?',
    purpose: 'ពិនិត្យមើលការយល់ដឹងអំពីសុវត្ថិភាពផ្ទាល់ខ្លួន (Scene Safety) មុនពេលជួយជនរងគ្រោះ។',
    tip: 'ចម្លើយត្រឹមត្រូវគឺត្រូវធានាថាកន្លែងកើតហេតុមានសុវត្ថិភាពជាមុនសិន (Scene is Safe) មុននឹងចូលទៅព្យាបាលអ្នកជំងឺ។',
    icon: ShieldCheck,
  },
  {
    id: 4,
    title: '៤. ប្រសិនបើសមាជិកក្នុងអង្គភាព ឬអ្នកជំងឺមានការខឹងសម្បារ ឬមិនពេញចិត្ត តើអ្នកនឹងដោះស្រាយបញ្ហានោះដោយរបៀបណា?',
    purpose: 'វាស់ស្ទង់ភាពអត់ធ្មត់ ភាពចាស់ទុំ និងជំនាញដោះស្រាយជម្លោះ (Conflict Resolution)។',
    tip: 'រក្សាភាពស្ងប់ស្ងាត់ ប្រើពាក្យសំដីគួរសម មិនតបតដោយហិង្សា និងរាយការណ៍ជូនថ្នាក់ដឹកនាំតាមឋានានុក្រម។',
    icon: AlertTriangle,
  },
  {
    id: 5,
    title: '៥. តើអ្នកអាចបែងចែកពេលវេលាធ្វើការ និងគោរពតាមវេនការងារ (Shift Duty) បានកម្រិតណា?',
    purpose: 'ធានាថាបេក្ខជនមានការទទួលខុសត្រូវខ្ពស់លើម៉ោងពេល និងការបំពេញកាតព្វកិច្ច។',
    tip: 'បញ្ជាក់ឱ្យច្បាស់ពីចន្លោះម៉ោងដែលអ្នកអាច On-duty បានទៀងទាត់ និងការគោរពវិន័យម៉ោងពេល។',
    icon: Clock,
  },
  {
    id: 6,
    title: '៦. តើអ្នកយល់យ៉ាងណាចំពោះការធ្វើការជាក្រុម (Teamwork) និងការគោរពបទបញ្ជាពីថ្នាក់ដឹកនាំ?',
    purpose: 'វាយតម្លៃសមត្ថភាពចុះសម្រុងជាមួយមិត្តរួមការងារ និងការគោរពឋានានុក្រម (Chain of Command)។',
    tip: 'ការងារ EMS ជាការងារជាក្រុម ត្រូវចេះស្តាប់ គោរពមតិគ្នាទៅវិញទៅមក និងស្តាប់ការណែនាំពី Senior / Leader។',
    icon: Users,
  },
  {
    id: 7,
    title: '៧. ប្រសិនបើអ្នកត្រូវបានជ្រើសរើស តើអ្នកសន្យាថានឹងគោរពតាមច្បាប់ផ្ទៃក្នុង និងបទបញ្ជាផ្ទៃក្នុងរបស់អង្គភាព EMS ដែរឬទេ?',
    purpose: 'ការប្តេជ្ញាចិត្តចុងក្រោយចំពោះក្រមសីលធម៌ និងភាពស្មោះត្រង់ក្នុងអង្គភាព។',
    tip: 'បញ្ជាក់ពីការប្តេជ្ញាចិត្តខ្ពស់ មិនបំពានច្បាប់ និងមិនធ្វើឱ្យប៉ះពាល់ដល់កិត្តិយសរបស់អង្គភាព EMS។',
    icon: HelpCircle,
  },
];

export default function InterviewQuestions({ onGoToForm }) {
  return (
    <div className="mx-auto w-full max-w-[720px] space-y-4 pb-12 animate-fade-in">
      {/* Header Banner */}
      <div className="overflow-hidden rounded-xl border border-red-200 bg-gradient-to-r from-red-600 to-red-700 p-6 text-white shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <HelpCircle className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">៧ សំនួរក្នុងការសម្ភាសន៍ EMS</h1>
            <p className="mt-1 text-sm text-red-100">
              EMS Interview Preparation Guide &amp; Key Questions
            </p>
          </div>
        </div>
        <div className="mt-4 border-t border-white/20 pt-3 text-xs text-red-100 leading-relaxed">
          📌 ទាំងនេះជាសំណួរគន្លឹះសំខាន់ៗទាំង ៧ ដែលគណៈកម្មការសម្ភាសន៍របស់អង្គភាពគ្រូពេទ្យ EMS តែងតែលើកឡើងដើម្បីវាយតម្លៃបេក្ខជន។ សូមអាននិងត្រៀមខ្លួនឱ្យបានល្អ!
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3.5">
        {QUESTIONS.map((q) => {
          const Icon = q.icon;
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

                  <div className="mt-2.5 space-y-1.5 text-xs">
                    <div className="flex items-start gap-1.5 text-[#5f6368]">
                      <span className="font-semibold text-red-600 shrink-0">🎯 គោលបំណង៖</span>
                      <span>{q.purpose}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-[#5f6368]">
                      <span className="font-semibold text-emerald-600 shrink-0">💡 គន្លឹះឆ្លើយ៖</span>
                      <span className="text-[#3c4043]">{q.tip}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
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
