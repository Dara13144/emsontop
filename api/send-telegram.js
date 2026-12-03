import dns from 'node:dns';
import https from 'node:https';

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

function cleanEnv(val) {
  return String(val || '')
    .trim()
    .replace(/^["']|["']$/g, '');
}

function parseChatIds(raw) {
  return cleanEnv(raw)
    .split(',')
    .map((id) => cleanEnv(id))
    .filter(Boolean);
}

function httpsPostJson(hostname, apiPath, payload, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const bodyStr = JSON.stringify(payload);
    const req = https.request(
      {
        hostname,
        port: 443,
        path: apiPath,
        method: 'POST',
        family: 4,
        timeout: timeoutMs,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(bodyStr),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            const data = JSON.parse(raw || '{}');
            resolve({ status: res.statusCode || 500, ok: res.statusCode >= 200 && res.statusCode < 300, data });
          } catch {
            reject(new Error(`Invalid response from Telegram (HTTP ${res.statusCode})`));
          }
        });
      }
    );

    req.on('timeout', () => req.destroy(new Error('Telegram API request timed out')));
    req.on('error', (err) => reject(new Error(err?.message || 'HTTPS connection failed')));
    req.write(bodyStr);
    req.end();
  });
}

async function sendToTelegramChat(botToken, chatId, text) {
  const apiPath = `/bot${cleanEnv(botToken)}/sendMessage`;
  let { ok, status, data } = await httpsPostJson('api.telegram.org', apiPath, {
    chat_id: chatId,
    text,
    parse_mode: 'Markdown',
  });

  if ((!ok || !data.ok) && String(data?.description || '').toLowerCase().includes('parse entities')) {
    ({ ok, status, data } = await httpsPostJson('api.telegram.org', apiPath, {
      chat_id: chatId,
      text,
    }));
  }

  if (!ok || !data.ok) {
    throw new Error(data?.description || `Telegram HTTP ${status}`);
  }
  return data;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const BOT_TOKEN = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
  const CHAT_IDS = parseChatIds(process.env.TELEGRAM_CHAT_IDS);

  if (req.method === 'GET') {
    return res.status(200).json({
      status: 'active',
      endpoint: '/api/send-telegram',
      botConfigured: Boolean(BOT_TOKEN),
      chatIdsCount: CHAT_IDS.length,
      message: 'Telegram API endpoint is healthy and ready to accept POST requests.',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Please use POST.' });
  }

  if (!BOT_TOKEN) {
    return res.status(500).json({ error: 'TELEGRAM_BOT_TOKEN is not configured in Vercel Environment Variables' });
  }

  try {
    const body = req.body || {};
    const message = body.message;

    if (!message) {
      return res.status(400).json({ error: 'Missing message payload' });
    }

    const targets = CHAT_IDS.length > 0 ? CHAT_IDS : parseChatIds(body.chatId);

    if (targets.length === 0) {
      return res.status(400).json({ error: 'No target Telegram chat IDs configured' });
    }

    const settled = await Promise.allSettled(
      targets.map((chatId) => sendToTelegramChat(BOT_TOKEN, chatId, message))
    );

    const deliveredTo = [];
    const errors = [];
    settled.forEach((result, idx) => {
      if (result.status === 'fulfilled') {
        deliveredTo.push(targets[idx]);
      } else {
        errors.push(`${targets[idx]}: ${result.reason?.message || 'Failed'}`);
      }
    });

    if (deliveredTo.length === 0) {
      throw new Error(errors.join(' | '));
    }

    return res.status(200).json({
      ok: true,
      deliveredTo,
      count: deliveredTo.length,
      partialErrors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Failed to send to Telegram' });
  }
}
