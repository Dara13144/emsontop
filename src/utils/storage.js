const APPLICATIONS_KEY = 'ems_applications_v1';
const TELEGRAM_CONFIG_KEY = 'ems_telegram_config_v1';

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

export function updateApplicationStatus(id, status) {
  const existing = getApplications();
  const updated = existing.map((app) =>
    app.id === id ? { ...app, status } : app
  );
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteApplication(id) {
  const existing = getApplications();
  const updated = existing.filter((app) => app.id !== id);
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
  return updated;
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
    'Name/Name ID/Gang Name/Position(Other Characters)',
    'Play Time',
    'Work Shift',
    'Available Working Hours',
    ...questionDefs.map((q) => q.title),
    'Interviewer / សម្ភាសន៍ដោយ',
    'Interview Score / ពិន្ទុក្នុងការសម្ភាសន៍',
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
