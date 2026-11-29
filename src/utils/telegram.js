import { getTelegramConfig } from './storage';

/**
 * Formats the application data into the exact Telegram notification format.
 */
export function formatTelegramMessage(app) {
  return `🚑 **NEW EMS CV APPLICATION**

━━━━━━━━━━━━━━━━━━

👤 Name & ID: ${app.nameAndId}

⚧ Gender: ${app.gender}

🎂 Age: ${app.age}

🔰 Gang Name / ID / Position: ${app.gangInfo || 'N/A'}

⏰ Play Time: ${app.playTime || 'N/A'}

💼 Work Shift: ${app.workShift}

📅 Available Working Hours: ${app.workSchedule || 'N/A'}

━━━━━━━━━━━━━━━━━━

📌 Status: NEW APPLICATION

🚑 EMS Recruitment System`;
}

/**
 * Sends the application to the configured secure backend API endpoint.
 * Never exposes TELEGRAM_BOT_TOKEN in browser JavaScript.
 * Returns honest delivery status:
 *  - { delivered: true, mode: 'live' }
 *  - { delivered: false, mode: 'demo', reason: '...' }
 *  - { delivered: false, mode: 'error', reason: '...' }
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

  try {
    const response = await fetch(config.TELEGRAM_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chatId: config.TELEGRAM_CHAT_ID || undefined,
        message,
        application,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return {
        delivered: false,
        mode: 'error',
        reason: `Telegram endpoint returned HTTP ${response.status}${errorText ? `: ${errorText}` : ''}`,
        previewMessage: message,
      };
    }

    return {
      delivered: true,
      mode: 'live',
      reason: 'Successfully delivered to Telegram via secure backend endpoint.',
      previewMessage: message,
    };
  } catch (err) {
    return {
      delivered: false,
      mode: 'error',
      reason: `Network error contacting Telegram endpoint: ${err.message}`,
      previewMessage: message,
    };
  }
}
