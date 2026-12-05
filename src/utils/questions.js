import { getTelegramConfig } from './storage';
import { isSupabaseConfigured, supabase } from './supabase';

const QUESTIONS_STORAGE_KEY = 'ems_interview_questions_v1';

export const DEFAULT_RADIO_OPTIONS = ['ត្រូវ', 'ខុស', 'ពាក់កណ្តាល'];

export const DEFAULT_INTERVIEW_QUESTIONS = [
  {
    id: 'q1_reason',
    title: 'សំណួរទី ១៖ មូលហេតុចង់ចូលធ្វើពេទ្យ',
    subtitle: '(ហេតុអ្វីបានជាអ្នកជ្រើសរើសការងារជាគ្រូពេទ្យសង្គ្រោះបន្ទាន់?)',
    purpose: 'ស្វែងយល់ពីគោលបំណង និងឆន្ទៈពិតប្រាកដរបស់បេក្ខជន។',
    tip: 'ឆ្លើយដោយភាពស្មោះត្រង់ បង្ហាញពីចំណង់ចំណូលចិត្តក្នុងការជួយសង្គ្រោះអ្នកដទៃ និងការលះបង់ពេលវេលា។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'heart',
    enabled: true,
  },
  {
    id: 'q2_experience',
    title: 'សំណួរទី ២៖ តើ Roleplay មានន័យដូចម្តេច?',
    subtitle: '(ការយល់ដឹងរបស់អ្នកអំពីពាក្យថា Roleplay ក្នុងសង្គម FiveM / ហ្គេម)',
    purpose: 'វាស់ស្ទង់កម្រិតយល់ដឹងអំពីគោលគំនិត Roleplay និងការដើរតួជាតួអង្គក្នុងសង្គម។',
    tip: 'Roleplay (RP) គឺជាការដើរតួជាតួអង្គមួយក្នុងហ្គេម និងប្រព្រឹត្តទៅតាមលក្ខណៈពិតនៃជីវិតជាក់ស្តែង ដោយបែងចែករវាងតួអង្គ (IC) និងជីវិតពិត (OOC)។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'check',
    enabled: true,
  },
  {
    id: 'q3_scene_safety',
    title: 'សំណួរទី ៣៖ ចូររៀបរាប់ពាក្យបច្ចេកទេសក្នុង Roleplay ឱ្យបាន ៥ ឡើងទៅ',
    subtitle: '(ឧទាហរណ៍៖ IC, OOC, RDM, VDM, Fail RP, Metagaming, Fear RP, Powergaming...)',
    purpose: 'ពិនិត្យមើលការចេះដឹង និងការយល់ច្បាស់ពីច្បាប់ និងវាក្យស័ព្ទសំខាន់ៗនៃ Roleplay។',
    tip: 'រៀបរាប់ពាក្យសំខាន់ៗដូចជា IC, OOC, RDM, VDM, Fail RP, Fear RP, Metagaming, Powergaming រួមជាមួយអត្ថន័យសង្ខេបរបស់ពាក្យនីមួយៗ។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'shield',
    enabled: true,
  },
  {
    id: 'q4_conflict',
    title: 'សំណួរទី ៤៖ តើយល់យ៉ាងណាដែររវាងស្ថាប័នរដ្ឋ និង Gang?',
    subtitle: '(ការបែងចែកតួនាទីអព្យាក្រឹត្យរបស់គ្រូពេទ្យរវាងស្ថាប័នរដ្ឋ និងក្រុម Gang ក្នុងក្រុង)',
    purpose: 'វាស់ស្ទង់ភាពអព្យាក្រឹត្យ និងក្រមសីលធម៌ពេទ្យ មិនលម្អៀងរវាងស្ថាប័នរដ្ឋ និងក្រុម Gang។',
    tip: 'គ្រូពេទ្យគឺជាអង្គភាពអព្យាក្រឹត្យ (Neutral) ព្យាបាលជនរងគ្រោះស្មើៗគ្នា មិនរើសអើងរដ្ឋឬ Gang ឡើយ ប៉ុន្តែត្រូវគោរពច្បាប់ក្រុង និងមិនចូលរួមប្រព្រឹត្តបទល្មើស។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'alert',
    enabled: true,
  },
  {
    id: 'q5_time_commitment',
    title: 'សំណួរទី ៥៖ របៀបការពារខ្លួនក្នុងហេតុការណ៍ផ្សេងៗ',
    subtitle: '(Scene Safety និងវិធានការការពារអាយុជីវិតខ្លួនឯងនៅពេលចុះជួយសង្គ្រោះ)',
    purpose: 'ធានាថាបេក្ខជនចេះវិធីការពារអាយុជីវិតខ្លួនឯង (Scene Safety & Self-defense)។',
    tip: 'នៅពេលចុះជួយសង្គ្រោះ ត្រូវធានាថាទីតាំងនោះមានសុវត្ថិភាពជាមុនសិន។ បើមានការបាញ់ប្រហារ ត្រូវដកថយទៅកន្លែងមានសុវត្ថិភាព ហើយរង់ចាំប៉ូលិស Clear កន្លែងកើតហេតុសិន។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'shield',
    enabled: true,
  },
  {
    id: 'q6_teamwork',
    title: 'សំណួរទី ៦៖ តើធ្លាប់បានដឹងអំពីច្បាប់ពេទ្យ ឬការដាក់ Bill ដែរទេ? (យ៉ាងតិចណាស់ឱ្យបាន ៣ ចំណុច)',
    subtitle: '(ច្បាប់ទូទៅក្នុងពេទ្យ ឬនីតិវិធីនៃការចេញថ្លៃសេវា/Bill ព្យាបាល)',
    purpose: 'វាយតម្លៃការយល់ដឹងពីច្បាប់ទូទៅក្នុងពេទ្យ និងនីតិវិធីចេញវិក្កយបត្រ (Medical Billing)។',
    tip: 'រៀបរាប់ ៣ ចំណុចសំខាន់ ដូចជា៖ ១. មិនត្រូវដាក់ Bill លើសតម្លៃកំណត់ ២. ត្រូវពិនិត្យរបួសមុនគិតថ្លៃ ៣. ហាមប្រើប្រាស់អំណាចពេទ្យដើម្បីទារលុយក្រៅផ្លូវការ។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'help',
    enabled: true,
  },
  {
    id: 'q7_rules_agreement',
    title: 'សំណួរទី ៧៖ តើការត្រូវតែគោរព និងឱ្យតម្លៃថ្នាក់លើ ឧ.(មេ ឬ អ្នកដែលមានតំណែងធំជាងយើង) ត្រូវ ឬ ខុស?',
    subtitle: '(ការគោរពវិន័យផ្ទៃក្នុង ឋានានុក្រម និងក្រមសីលធម៌ក្នុងស្ថាប័ន)',
    purpose: 'វាយតម្លៃលើក្រមសីលធម៌ ការគោរពឋានានុក្រម (Chain of Command) និងវិន័យផ្ទៃក្នុងរបស់អង្គភាព។',
    tip: 'ចម្លើយគឺ ត្រូវ! ព្រោះក្នុងអង្គភាពរដ្ឋ ឬស្ថាប័នគ្រូពេទ្យ ការគោរព និងឱ្យតម្លៃថ្នាក់លើ គឺជាវិន័យមូលដ្ឋាននៃការដឹកនាំ និងការធ្វើការជាក្រុម។ ប៉ុន្តែបើតំណែងធំបញ្ជាឱ្យធ្វើខុសច្បាប់ពេទ្យ ក៏ត្រូវចេះរាយការណ៍តាមនីតិវិធីត្រឹមត្រូវ។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'users',
    enabled: true,
  },
  {
    id: 'citizenCommunication',
    title: 'សំណួរទី ៨៖ ការនិយាយស្តីជាមួយប្រជាជនក្នុងក្រុង (Communication with Citizens)',
    subtitle: 'សុជីវធម៌ ពាក្យសំដីគួរសម ការគោរព និងឥរិយាបថពេលទាក់ទងជាមួយប្រជាជនក្នុងក្រុង',
    purpose: 'វាយតម្លៃលើកម្រិតសុជីវធម៌ ការប្រើប្រាស់ពាក្យសំដីសមរម្យ និងការគោរពចំពោះប្រជាជនទូទៅ។',
    tip: 'ក្នុងនាមជាគ្រូពេទ្យ ត្រូវតែមានការនិយាយស្តីដោយពាក្យសមរម្យ គួរសម រួសរាយរាក់ទាក់ និងមិនប្រើពាក្យអសុរស ឬកាយវិការមើលងាយប្រជាជនឡើយ។',
    options: [...DEFAULT_RADIO_OPTIONS],
    iconKey: 'users',
    enabled: true,
  },
];

function normalizeQuestion(q, index) {
  return {
    id: q?.id || `q_custom_${index + 1}`,
    title: String(q?.title || '').trim() || `សំណួរទី ${index + 1}`,
    subtitle: String(q?.subtitle || '').trim(),
    purpose: String(q?.purpose || '').trim(),
    tip: String(q?.tip || '').trim(),
    options:
      Array.isArray(q?.options) && q.options.length > 0
        ? q.options.map((opt) => String(opt).trim()).filter(Boolean)
        : [...DEFAULT_RADIO_OPTIONS],
    iconKey: q?.iconKey || 'help',
    enabled: q?.enabled !== false,
  };
}

export function getQuestions() {
  try {
    const raw = localStorage.getItem(QUESTIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_INTERVIEW_QUESTIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_INTERVIEW_QUESTIONS;
    }
    return parsed.map(normalizeQuestion);
  } catch {
    return DEFAULT_INTERVIEW_QUESTIONS;
  }
}

export function saveQuestions(questions) {
  const normalized = (Array.isArray(questions) ? questions : []).map(normalizeQuestion);
  localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function resetDefaultQuestions() {
  localStorage.setItem(
    QUESTIONS_STORAGE_KEY,
    JSON.stringify(DEFAULT_INTERVIEW_QUESTIONS)
  );
  return DEFAULT_INTERVIEW_QUESTIONS;
}

export function getQuestionsEndpoint() {
  const { TELEGRAM_API_ENDPOINT } = getTelegramConfig();
  const base = (TELEGRAM_API_ENDPOINT || '').trim();
  if (!base) return 'https://emsontop-backend.onrender.com/api/questions';
  if (base.endsWith('/api/send-telegram')) {
    return base.replace(/\/api\/send-telegram$/, '/api/questions');
  }
  return `${base.replace(/\/+$/, '')}/api/questions`;
}

export async function fetchQuestionsFromBackend() {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('interview_questions')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = data.map((row) => ({
          id: row.id,
          questionNumber: row.question_number,
          title: row.title_km || row.title_en || '',
          titleEn: row.title_en,
          titleKm: row.title_km,
          options: Array.isArray(row.options) ? row.options : [],
          enabled: row.is_active !== false,
          isActive: row.is_active !== false,
        }));
        const saved = saveQuestions(mapped);
        return { synced: true, questions: saved, source: 'supabase' };
      }
    } catch {
      // Fall back to Render backend
    }
  }

  const endpoint = getQuestionsEndpoint();
  try {
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    if (data?.ok && Array.isArray(data.questions) && data.questions.length > 0) {
      const saved = saveQuestions(data.questions);
      return { synced: true, questions: saved };
    }
    return { synced: false, questions: getQuestions() };
  } catch (err) {
    return {
      synced: false,
      questions: getQuestions(),
      error: err.message,
    };
  }
}

export async function syncQuestionsToBackend(questions) {
  const normalized = saveQuestions(questions);

  if (isSupabaseConfigured()) {
    try {
      const rows = normalized.map((q, index) => ({
        id: q.id,
        question_number: q.questionNumber || index + 1,
        title_en: q.titleEn || '',
        title_km: q.titleKm || '',
        options: q.options || [],
        is_active: q.enabled !== false && q.isActive !== false,
        sort_order: index + 1,
        updated_at: new Date().toISOString(),
      }));
      await supabase.from('interview_questions').delete().neq('id', '');
      const { error } = await supabase.from('interview_questions').upsert(rows, { onConflict: 'id' });
      if (!error) {
        return { synced: true, questions: normalized, source: 'supabase' };
      }
    } catch {
      // Fall back to Render backend
    }
  }

  const endpoint = getQuestionsEndpoint();
  try {
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions: normalized }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok || !Array.isArray(data.questions)) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    const saved = saveQuestions(data.questions);
    return { synced: true, questions: saved };
  } catch (err) {
    return {
      synced: false,
      questions: normalized,
      error: err.message,
    };
  }
}

export async function resetQuestionsOnBackend() {
  const defaults = resetDefaultQuestions();
  if (isSupabaseConfigured()) {
    const supaRes = await syncQuestionsToBackend(defaults);
    if (supaRes.synced) {
      return supaRes;
    }
  }
  const endpoint = getQuestionsEndpoint();
  try {
    const res = await fetch(`${endpoint}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset' }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok || !Array.isArray(data.questions)) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    const saved = saveQuestions(data.questions);
    return { synced: true, questions: saved };
  } catch (err) {
    return {
      synced: false,
      questions: defaults,
      error: err.message,
    };
  }
}
