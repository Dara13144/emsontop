import { formatCvStars, getCvStarCount } from './scoring';
import { isSupabaseConfigured, supabase } from './supabase';

const APPLICATIONS_KEY = 'ems_applications_v1';
const TELEGRAM_CONFIG_KEY = 'ems_telegram_config_v1';
const SECTION1_TITLE_KEY = 'ems_section1_title_v1';
export const DEFAULT_SECTION1_TITLE =
  'ផ្នែកទី ១៖ ព័ត៌មានផ្ទាល់ខ្លួន (Personal Information)';

export function getSection1Title() {
  try {
    const saved = localStorage.getItem(SECTION1_TITLE_KEY);
    return saved && saved.trim() ? saved : DEFAULT_SECTION1_TITLE;
  } catch {
    return DEFAULT_SECTION1_TITLE;
  }
}

export function saveSection1Title(title) {
  const next = String(title || '').trim() || DEFAULT_SECTION1_TITLE;
  localStorage.setItem(SECTION1_TITLE_KEY, next);
  return next;
}

export const DEFAULT_TELEGRAM_CONFIG = {
  TELEGRAM_API_ENDPOINT:
    import.meta.env.VITE_TELEGRAM_API_ENDPOINT ||
    'https://emsontop-backend.onrender.com/api/send-telegram',
  TELEGRAM_CHAT_ID: '8361673413,-1005911764205',
  // Never store or expose TELEGRAM_BOT_TOKEN in frontend JavaScript.
  // Backend proxy at TELEGRAM_API_ENDPOINT holds the bot token securely.
  TELEGRAM_BOT_TOKEN_CONFIGURED_ON_BACKEND: true,
  demoMode: false,
};

export function getApplications() {
  try {
    const raw = localStorage.getItem(APPLICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveApplication(application) {
  const existing = getApplications();
  const newApp = {
    ...application,
    id: `EMS-${Date.now().toString(36).toUpperCase()}`,
    status: 'NEW',
    submittedAt: new Date().toISOString(),
  };
  const updated = [newApp, ...existing];
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
  return newApp;
}

export function updateApplicationRecord(id, patch) {
  const existing = getApplications();
  let updatedItem = null;
  const updated = existing.map((app) => {
    if (app.id === id) {
      updatedItem = { ...app, ...patch };
      return updatedItem;
    }
    return app;
  });
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
  return { updated, updatedItem };
}

export function updateApplicationStatus(id, status) {
  return updateApplicationRecord(id, { status }).updated;
}

export function deleteApplication(id) {
  const existing = getApplications();
  const updated = existing.filter((app) => app.id !== id);
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
  return updated;
}

export function getApplicationsEndpoint() {
  const { TELEGRAM_API_ENDPOINT } = getTelegramConfig();
  const base = (TELEGRAM_API_ENDPOINT || '').trim();
  if (!base) return 'https://emsontop-backend.onrender.com/api/applications';
  if (base.endsWith('/api/send-telegram')) {
    return base.replace(/\/api\/send-telegram$/, '/api/applications');
  }
  return `${base.replace(/\/+$/, '')}/api/applications`;
}

function mapAppToRow(app) {
  return {
    id: app.id,
    name_and_id: app.nameAndId || '',
    gender: app.gender || '',
    age: app.age || '',
    throat_clarity: app.throatClarity || '',
    other_char_name: app.otherCharName || '',
    other_char_id: app.otherCharId || '',
    other_char_gang: app.otherCharGang || '',
    other_char_position: app.otherCharPosition || '',
    gang_info: app.gangInfo || '',
    play_time: app.playTime || '',
    work_shift: app.workShift || '',
    work_schedule: app.workSchedule || '',
    answers: app.answers || {},
    interview_score: app.interviewScore || '0 / 10',
    cv_stars: Number(app.cvStars ?? 0),
    status: app.status || 'PENDING',
    telegram_status: app.telegramStatus || 'pending',
    telegram_error: app.telegramError || '',
    created_at: app.submittedAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function mapRowToApp(row) {
  return {
    id: row.id,
    nameAndId: row.name_and_id || '',
    gender: row.gender || '',
    age: row.age || '',
    throatClarity: row.throat_clarity || '',
    otherCharName: row.other_char_name || '',
    otherCharId: row.other_char_id || '',
    otherCharGang: row.other_char_gang || '',
    otherCharPosition: row.other_char_position || '',
    gangInfo: row.gang_info || '',
    playTime: row.play_time || '',
    workShift: row.work_shift || '',
    workSchedule: row.work_schedule || '',
    answers: row.answers || {},
    interviewScore: row.interview_score || '0 / 10',
    cvStars: row.cv_stars ?? 0,
    status: row.status || 'PENDING',
    telegramStatus: row.telegram_status || 'pending',
    telegramError: row.telegram_error || '',
    submittedAt: row.created_at || new Date().toISOString(),
  };
}

export async function fetchApplicationsFromBackend() {
  const endpoint = getApplicationsEndpoint();
  const localApps = getApplications();

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        const mapped = data.map(mapRowToApp);
        const mergedMap = new Map();
        mapped.forEach((app) => {
          if (app?.id) mergedMap.set(app.id, app);
        });
        localApps.forEach((app) => {
          if (app?.id && !mergedMap.has(app.id)) {
            mergedMap.set(app.id, app);
          }
        });
        const merged = Array.from(mergedMap.values()).sort((a, b) =>
          String(b.submittedAt || '').localeCompare(String(a.submittedAt || ''))
        );
        localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(merged));
        return { synced: true, applications: merged, source: 'supabase' };
      }
    } catch {
      // Fall back to Render backend
    }
  }

  try {
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.ok || !Array.isArray(data.applications)) {
      return { synced: false, applications: localApps };
    }

    // Merge server applications with any local-only applications by ID
    const mergedMap = new Map();
    data.applications.forEach((app) => {
      if (app?.id) mergedMap.set(app.id, app);
    });
    localApps.forEach((app) => {
      if (app?.id && !mergedMap.has(app.id)) {
        mergedMap.set(app.id, app);
      }
    });

    const merged = Array.from(mergedMap.values()).sort((a, b) =>
      String(b.submittedAt || '').localeCompare(String(a.submittedAt || ''))
    );
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(merged));
    return { synced: true, applications: merged };
  } catch (err) {
    return { synced: false, applications: localApps, error: err.message };
  }
}

export async function syncApplicationToBackend(application) {
  if (isSupabaseConfigured() && application?.id) {
    try {
      const { error } = await supabase
        .from('applications')
        .upsert(mapAppToRow(application), { onConflict: 'id' });
      if (!error) {
        return { synced: true, application, source: 'supabase' };
      }
    } catch {
      // Fall back to Render backend
    }
  }

  const endpoint = getApplicationsEndpoint();
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    return { synced: true, application: data.application };
  } catch (err) {
    return { synced: false, error: err.message };
  }
}

export async function syncApplicationPatchToBackend(id, patch) {
  if (isSupabaseConfigured() && id) {
    try {
      const dbPatch = { updated_at: new Date().toISOString() };
      if (patch.nameAndId !== undefined) dbPatch.name_and_id = patch.nameAndId;
      if (patch.gender !== undefined) dbPatch.gender = patch.gender;
      if (patch.age !== undefined) dbPatch.age = patch.age;
      if (patch.throatClarity !== undefined) dbPatch.throat_clarity = patch.throatClarity;
      if (patch.otherCharName !== undefined) dbPatch.other_char_name = patch.otherCharName;
      if (patch.otherCharId !== undefined) dbPatch.other_char_id = patch.otherCharId;
      if (patch.otherCharGang !== undefined) dbPatch.other_char_gang = patch.otherCharGang;
      if (patch.otherCharPosition !== undefined) dbPatch.other_char_position = patch.otherCharPosition;
      if (patch.gangInfo !== undefined) dbPatch.gang_info = patch.gangInfo;
      if (patch.playTime !== undefined) dbPatch.play_time = patch.playTime;
      if (patch.workShift !== undefined) dbPatch.work_shift = patch.workShift;
      if (patch.workSchedule !== undefined) dbPatch.work_schedule = patch.workSchedule;
      if (patch.answers !== undefined) dbPatch.answers = patch.answers;
      if (patch.interviewScore !== undefined) dbPatch.interview_score = patch.interviewScore;
      if (patch.cvStars !== undefined) dbPatch.cv_stars = Number(patch.cvStars);
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.telegramStatus !== undefined) dbPatch.telegram_status = patch.telegramStatus;
      if (patch.telegramError !== undefined) dbPatch.telegram_error = patch.telegramError;

      const { data, error } = await supabase
        .from('applications')
        .update(dbPatch)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        return { synced: true, application: mapRowToApp(data), source: 'supabase' };
      }
    } catch {
      // Fall back to Render backend
    }
  }

  const endpoint = getApplicationsEndpoint();
  try {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, patch }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    return { synced: true, application: data.application };
  } catch (err) {
    return { synced: false, error: err.message };
  }
}

export async function deleteApplicationOnBackend(id) {
  if (isSupabaseConfigured() && id) {
    try {
      const { error } = await supabase.from('applications').delete().eq('id', id);
      if (!error) {
        return { synced: true, source: 'supabase' };
      }
    } catch {
      // Fall back to Render backend
    }
  }

  const endpoint = getApplicationsEndpoint();
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    return { synced: true };
  } catch (err) {
    return { synced: false, error: err.message };
  }
}

export function getTelegramConfig() {
  try {
    const raw = localStorage.getItem(TELEGRAM_CONFIG_KEY);
    if (!raw) return DEFAULT_TELEGRAM_CONFIG;
    const parsed = JSON.parse(raw);
    // Migrate legacy or local endpoints automatically to the active production Render endpoint
    if (
      !parsed.TELEGRAM_API_ENDPOINT ||
      parsed.TELEGRAM_API_ENDPOINT === '/api/send-telegram' ||
      parsed.TELEGRAM_API_ENDPOINT === 'https://emsbackend-8h0c.onrender.com/api/send-telegram'
    ) {
      parsed.TELEGRAM_API_ENDPOINT = DEFAULT_TELEGRAM_CONFIG.TELEGRAM_API_ENDPOINT;
    }
    return { ...DEFAULT_TELEGRAM_CONFIG, ...parsed };
  } catch {
    return DEFAULT_TELEGRAM_CONFIG;
  }
}

export function saveTelegramConfig(config) {
  const sanitized = {
    TELEGRAM_API_ENDPOINT: (config.TELEGRAM_API_ENDPOINT || '').trim(),
    TELEGRAM_CHAT_ID: (config.TELEGRAM_CHAT_ID || '').trim(),
    TELEGRAM_BOT_TOKEN_CONFIGURED_ON_BACKEND: Boolean(
      config.TELEGRAM_BOT_TOKEN_CONFIGURED_ON_BACKEND
    ),
    demoMode: Boolean(config.demoMode),
  };
  localStorage.setItem(TELEGRAM_CONFIG_KEY, JSON.stringify(sanitized));
  return sanitized;
}

export function exportApplicationsToCSV(applications, questions = []) {
  const questionDefs =
    Array.isArray(questions) && questions.length > 0
      ? questions
      : [
          { id: 'q1_reason', title: 'Q1 Reason' },
          { id: 'q2_experience', title: 'Q2 Experience' },
          { id: 'q3_scene_safety', title: 'Q3 Scene Safety' },
          { id: 'q4_conflict', title: 'Q4 Conflict' },
          { id: 'q5_time_commitment', title: 'Q5 Time Commitment' },
          { id: 'q6_teamwork', title: 'Q6 Teamwork' },
          { id: 'q7_rules_agreement', title: 'Q7 Rules Agreement' },
          { id: 'citizenCommunication', title: 'Q8 Citizen Communication' },
        ];

  const headers = [
    'ID',
    'Name & ID',
    'Gender',
    'Age',
    'Throat Clarity / បំពង់ក',
    'Name ID/Gang Name/Position(Other Characters)',
    'Play Time',
    'Work Shift',
    'Available Working Hours',
    ...questionDefs.map((q) => q.title),
    'Interviewer / សម្ភាសន៍ដោយ',
    'Interview Score / ពិន្ទុក្នុងការសម្ភាសន៍',
    'CV Rating / ផ្កាយ',
    'Telegram Status',
    'Status',
    'Submitted At',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = applications.map((app) => {
    const responseMap = {};
    if (Array.isArray(app.questionResponses)) {
      app.questionResponses.forEach((r) => {
        if (r?.id) responseMap[r.id] = r.answer;
      });
    }

    return [
      app.id,
      app.nameAndId,
      app.gender,
      app.age,
      app.throatClarity || '-',
      app.gangInfo || '-',
      app.playTime || '-',
      app.workShift,
      app.workSchedule || '-',
      ...questionDefs.map((q) => responseMap[q.id] || app[q.id] || app.answers?.[q.id] || '-'),
      app.interviewerName || '-',
      app.interviewScore || '-',
      formatCvStars(getCvStarCount(app)) || '-',
      app.telegramStatus || '-',
      app.status,
      app.submittedAt,
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `ems-applications-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
