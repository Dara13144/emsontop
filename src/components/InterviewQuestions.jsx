import React from 'react';
import { HelpCircle, CheckCircle, AlertTriangle, ShieldCheck, HeartPulse, Clock, Users, ArrowRight } from 'lucide-react';

const QUESTIONS = [
  {
    id: 1,
    title: 'សំណួរទី ១៖ មូលហេតុចង់ចូលធ្វើពេទ្យ',
    purpose: 'ស្វែងយល់ពីគោលបំណង និងឆន្ទៈពិតប្រាកដរបស់បេក្ខជន។',
    tip: 'ឆ្លើយដោយភាពស្មោះត្រង់ បង្ហាញពីចំណង់ចំណូលចិត្តក្នុងការជួយសង្គ្រោះអ្នកដទៃ និងការលះបង់ពេលវេលា។',
    icon: HeartPulse,
  },
  {
    id: 2,
    title: 'សំណួរទី ២៖ តើ Roleplay មានន័យដូចម្តេច?',
    purpose: 'វាស់ស្ទង់កម្រិតយល់ដឹងអំពីគោលគំនិត Roleplay និងការដើរតួជាតួអង្គក្នុងសង្គម។',
    tip: 'Roleplay (RP) គឺជាការដើរតួជាតួអង្គមួយក្នុងហ្គេម និងប្រព្រឹត្តទៅតាមលក្ខណៈពិតនៃជីវិតជាក់ស្តែង ដោយបែងចែករវាងតួអង្គ (IC) និងជីវិតពិត (OOC)។',
    icon: CheckCircle,
  },
  {
    id: 3,
    title: 'សំណួរទី ៣៖ ចូររៀបរាប់ពាក្យបច្ចេកទេសក្នុង Roleplay ឱ្យបាន ៥ ឡើងទៅ',
    purpose: 'ពិនិត្យមើលការចេះដឹង និងការយល់ច្បាស់ពីច្បាប់ និងវាក្យស័ព្ទសំខាន់ៗនៃ Roleplay។',
    tip: 'រៀបរាប់ពាក្យសំខាន់ៗដូចជា IC, OOC, RDM, VDM, Fail RP, Fear RP, Metagaming, Powergaming រួមជាមួយអត្ថន័យសង្ខេបរបស់ពាក្យនីមួយៗ។',
    icon: ShieldCheck,
  },
  {
    id: 4,
    title: 'សំណួរទី ៤៖ តើយល់យ៉ាងណាដែររវាងស្ថាប័នរដ្ឋ និង Gang?',
    purpose: 'វាស់ស្ទង់ភាពអព្យាក្រឹត្យ និងក្រមសីលធម៌ពេទ្យ មិនលម្អៀងរវាងស្ថាប័នរដ្ឋ និងក្រុម Gang។',
    tip: 'គ្រូពេទ្យគឺជាអង្គភាពអព្យាក្រឹត្យ (Neutral) ព្យាបាលជនរងគ្រោះស្មើៗគ្នា មិនរើសអើងរដ្ឋឬ Gang ឡើយ ប៉ុន្តែត្រូវគោរពច្បាប់ក្រុង និងមិនចូលរួមប្រព្រឹត្តបទល្មើស។',
    icon: AlertTriangle,
  },
  {
    id: 5,
    title: 'សំណួរទី ៥៖ របៀបការពារខ្លួនក្នុងហេតុការណ៍ផ្សេងៗ',
    purpose: 'ធានាថាបេក្ខជនចេះវិធីការពារអាយុជីវិតខ្លួនឯង (Scene Safety & Self-defense)។',
    tip: 'នៅពេលចុះជួយសង្គ្រោះ ត្រូវធានាថាទីតាំងនោះមានសុវត្ថិភាពជាមុនសិន។ បើមានការបាញ់ប្រហារ ត្រូវដកថយទៅកន្លែងមានសុវត្ថិភាព ហើយរង់ចាំប៉ូលិស Clear កន្លែងកើតហេតុសិន។',
    icon: ShieldCheck,
  },
  {
    id: 6,
    title: 'សំណួរទី ៦៖ តើធ្លាប់បានដឹងអំពីច្បាប់ពេទ្យ ឬការដាក់ Bill ដែរទេ? (យ៉ាងតិចណាស់ឱ្យបាន ៣ ចំណុច)',
    purpose: 'វាយតម្លៃការយល់ដឹងពីច្បាប់ទូទៅក្នុងពេទ្យ និងនីតិវិធីចេញវិក្កយបត្រ (Medical Billing)។',
    tip: 'រៀបរាប់ ៣ ចំណុចសំខាន់ ដូចជា៖ ១. មិនត្រូវដាក់ Bill លើសតម្លៃកំណត់ ២. ត្រូវពិនិត្យរបួសមុនគិតថ្លៃ ៣. ហាមប្រើប្រាស់អំណាចពេទ្យដើម្បីទារលុយក្រៅផ្លូវការ។',
    icon: HelpCircle,
  },
  {
    id: 7,
    title: 'សំណួរទី ៧៖ តើការត្រូវតែគោរព និងឱ្យតម្លៃថ្នាក់លើ ឧ.(មេ ឬ អ្នកដែលមានតំណែងធំជាងយើង) ត្រូវ ឬ ខុស?',
    purpose: 'វាយតម្លៃលើក្រមសីលធម៌ ការគោរពឋានានុក្រម (Chain of Command) និងវិន័យផ្ទៃក្នុងរបស់អង្គភាព។',
    tip: 'ចម្លើយគឺ ត្រូវ! ព្រោះក្នុងអង្គភាពរដ្ឋ ឬស្ថាប័នគ្រូពេទ្យ ការគោរព និងឱ្យតម្លៃថ្នាក់លើ គឺជាវិន័យមូលដ្ឋាននៃការដឹកនាំ និងការធ្វើការជាក្រុម។ ប៉ុន្តែបើតំណែងធំបញ្ជាឱ្យធ្វើខុសច្បាប់ពេទ្យ ក៏ត្រូវចេះរាយការណ៍តាមនីតិវិធីត្រឹមត្រូវ។',
    icon: Users,
  },
  {
    id: 8,
    title: 'សំណួរទី ៨៖ ការនិយាយស្តីជាមួយប្រជាជនក្នុងក្រុង (Communication with Citizens)',
    purpose: 'វាយតម្លៃលើកម្រិតសុជីវធម៌ ការប្រើប្រាស់ពាក្យសំដីសមរម្យ និងការគោរពចំពោះប្រជាជនទូទៅ។',
    tip: 'ក្នុងនាមជាគ្រូពេទ្យ ត្រូវតែមានការនិយាយស្តីដោយពាក្យសមរម្យ គួរសម រួសរាយរាក់ទាក់ និងមិនប្រើពាក្យអសុរស ឬកាយវិការមើលងាយប្រជាជនឡើយ។',
    icon: Users,
  },
  {
    id: 9,
    title: '- សម្ភាសន៍ដោយណាគេ (Interviewer)',
    purpose: 'កត់ត្រាឈ្មោះ ឬអត្តលេខរបស់គណៈកម្មការ/ថ្នាក់ដឹកនាំដែលបានធ្វើការសម្ភាសន៍បេក្ខជន។',
    tip: 'បេក្ខជន ឬគណៈកម្មការសម្ភាសន៍ ត្រូវបញ្ជាក់ឈ្មោះ និងអត្តលេខអ្នកសម្ភាសន៍ឱ្យបានច្បាស់លាស់ (ឧទាហរណ៍៖ Sok Dara #1001)។',
    icon: HelpCircle,
  },
  {
    id: 10,
    title: '- ពិន្ទុក្នុងការសម្ភាសន៍ (Score: 1 - 10)',
    purpose: 'វាយតម្លៃកម្រិតសមត្ថភាព និងចំណុចសរុបនៃការសម្ភាសន៍បេក្ខជនពីលេខ ១ ដល់ ១០។',
    tip: 'គណៈកម្មការនឹងផ្តល់ពិន្ទុចាប់ពី 1 ដល់ 10 អាស្រ័យលើភាពស្មោះត្រង់ ចំណេះដឹង និងអាកប្បកិរិយារបស់បេក្ខជន។',
    icon: Users,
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
            <h1 className="text-2xl font-bold tracking-tight">៨ សំនួរក្នុងការសម្ភាសន៍ EMS</h1>
            <p className="mt-1 text-sm text-red-100">
              EMS Interview Preparation Guide &amp; Key Questions
            </p>
          </div>
        </div>
        <div className="mt-4 border-t border-white/20 pt-3 text-xs text-red-100 leading-relaxed">
          📌 ទាំងនេះជាសំណួរគន្លឹះសំខាន់ៗទាំង ៨ ដែលគណៈកម្មការសម្ភាសន៍របស់អង្គភាពគ្រូពេទ្យ EMS តែងតែលើកឡើងដើម្បីវាយតម្លៃបេក្ខជន។ សូមអាននិងត្រៀមខ្លួនឱ្យបានល្អ!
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
                បេក្ខជនត្រូវមានបំពង់ក ឬកម្រិតសំឡេងនិយាយក្នុងវិទ្យុទាក់ទង៖ <strong className="text-emerald-700">ច្បាស់</strong> (ដើម្បីងាយស្រួលទាក់ទងពេលចុះជួយសង្គ្រោះ)
              </p>
            </div>
          </div>
        </div>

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
