import { getTelegramConfig } from './storage';
import { formatCvStars, getCvStarCount } from './scoring';

/**
 * Formats the application data into the Telegram notification format,
 * including basic information and all interview question answers.
 */
export function formatTelegramMessage(app) {
  const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

  let questionLines = [];
  if (Array.isArray(app.questionResponses) && app.questionResponses.length > 0) {
    questionLines = app.questionResponses
      .filter((item) => Boolean(item?.answer))
      .map((item, idx) => {
        const badge = numberEmojis[idx] || `${idx + 1}.`;
        return `${badge} **${item.title}:**\n${item.answer}`;
      });
  } else {
    questionLines = [
      app.q1_reason ? `1️⃣ **សំណួរទី ១៖ មូលហេតុចង់ចូលធ្វើពេទ្យ:**\n${app.q1_reason}` : '',
      app.q2_experience ? `2️⃣ **សំណួរទី ២៖ អត្ថន័យនៃ Roleplay:**\n${app.q2_experience}` : '',
      app.q3_scene_safety ? `3️⃣ **សំណួរទី ៣៖ ពាក្យបច្ចេកទេសក្នុង Roleplay (៥ ឡើងទៅ):**\n${app.q3_scene_safety}` : '',
      app.q4_conflict ? `4️⃣ **សំណួរទី ៤៖ រវាងស្ថាប័នរដ្ឋ និង Gang:**\n${app.q4_conflict}` : '',
      app.q5_time_commitment ? `5️⃣ **សំណួរទី ៥៖ របៀបការពារខ្លួនក្នុងហេតុការណ៍ផ្សេងៗ:**\n${app.q5_time_commitment}` : '',
      app.q6_teamwork ? `6️⃣ **សំណួរទី ៦៖ ច្បាប់ពេទ្យ/ការដាក់ Bill (៣ ចំណុច):**\n${app.q6_teamwork}` : '',
      app.q7_rules_agreement ? `7️⃣ **សំណួរទី ៧៖ ការគោរពនិងឱ្យតម្លៃថ្នាក់លើ (ត្រូវ ឬ ខុស):**\n${app.q7_rules_agreement}` : '',
      app.citizenCommunication ? `8️⃣ **សំណួរទី ៨៖ ការនិយាយស្តីជាមួយប្រជាជនក្នុងក្រុង:**\n${app.citizenCommunication}` : '',
    ].filter(Boolean);
  }

  const questionCount = Array.isArray(app.questionResponses) && app.questionResponses.length > 0
    ? app.questionResponses.length
    : 8;

  const starCount = getCvStarCount(app);
  const starsText = formatCvStars(starCount);

  const qSection = [
    ...questionLines,
    app.interviewerName ? `✍️ **សម្ភាសន៍ដោយ:**\n${app.interviewerName}` : '',
    `⭐ **ពិន្ទុក្នុងការសម្ភាសន៍:**\n${app.interviewScore ? app.interviewScore : '0 / 10'}${starsText ? `  (${starsText})` : ''}`,
    starCount === 3 ? `🏆 **CV ល្អ (Good CV):** ⭐⭐⭐` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const hasStructuredOtherChar =
    app.otherCharName || app.otherCharId || app.otherCharGang || app.otherCharPosition;
  const otherCharBlock = hasStructuredOtherChar
    ? `\n• Name: ${app.otherCharName || 'N/A'}\n• #ID: ${app.otherCharId || 'N/A'}\n• Gang Name: ${app.otherCharGang || 'N/A'}\n• Position: ${app.otherCharPosition || 'N/A'}`
    : ` ${app.gangInfo || 'N/A'}`;

  return `🚑 **NEW EMS CV APPLICATION**

━━━━━━━━━━━━━━━━━━

👤 Name & ID: ${app.nameAndId}

⚧ Gender: ${app.gender}

🎂 Age: ${app.age}

🎙️ បំពង់ក: ${app.throatClarity || 'N/A'}

🔰 Name ID/Gang Name/Position(Other Characters):${otherCharBlock}

⏰ Play Time: ${app.playTime || 'N/A'}

💼 Work Shift: ${app.workShift}

📅 Available Working Hours: ${app.workSchedule || 'N/A'}

${qSection ? `━━━━━━━━━━━━━━━━━━\n\n📋 **ចម្លើយ ${questionCount} សំនួរសម្ភាសន៍:**\n\n${qSection}\n` : ''}
━━━━━━━━━━━━━━━━━━

📌 Status: NEW APPLICATION

🚑 EMS ONTOP System`;
}

async function postToEndpoint(endpoint, message, chatId) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      chatId,
    }),
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok || !data.ok) {
    throw new Error(data.error || `Telegram endpoint returned HTTP ${response.status}`);
  }
  return data;
}

/**
 * Sends the application to the configured secure backend API endpoint,
 * automatically falling back to /api/send-telegram if the primary endpoint fails.
 */
export async function sendApplicationToTelegram(application) {
  const config = getTelegramConfig();
  const message = formatTelegramMessage(application);

  if (config.demoMode || !config.TELEGRAM_API_ENDPOINT) {
    return {
      delivered: false,
      mode: 'demo',
      reason: !config.TELEGRAM_API_ENDPOINT
        ? 'Telegram API endpoint is not configured. Saved locally in Demo Mode.'
        : 'Demo Mode is enabled. Saved locally without sending to Telegram.',
      previewMessage: message,
    };
  }

  const endpoints = [config.TELEGRAM_API_ENDPOINT];
  if (config.TELEGRAM_API_ENDPOINT !== '/api/send-telegram') {
    endpoints.push('/api/send-telegram');
  }

  const errors = [];
  for (const endpoint of endpoints) {
    try {
      const data = await postToEndpoint(endpoint, message, config.TELEGRAM_CHAT_ID);
      return {
        delivered: true,
        mode: 'live',
        deliveredTo: data.deliveredTo,
        count: data.count,
        reason: `Sent to Telegram Bot & Group (${data.count || data.deliveredTo?.length || 1} target(s)).`,
      };
    } catch (err) {
      errors.push(err.message);
    }
  }

  return {
    delivered: false,
    mode: 'error',
    reason: errors[0] || 'Unable to reach Telegram endpoint',
    previewMessage: message,
  };
}
