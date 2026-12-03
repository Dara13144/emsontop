import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import https from 'node:https';

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

// Load .env manually so no extra dependencies are required
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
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

const PORT = Number(process.env.PORT || 3001);
const BOT_TOKEN = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
const CHAT_IDS = parseChatIds(process.env.TELEGRAM_CHAT_IDS);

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

async function sendToTelegramChat(chatId, text) {
  const apiPath = `/bot${BOT_TOKEN}/sendMessage`;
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

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/send-telegram') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', async () => {
      try {
        if (!BOT_TOKEN) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'TELEGRAM_BOT_TOKEN is not set on server' }));
          return;
        }

        const parsed = JSON.parse(body || '{}');
        const message = parsed.message;
        if (!message) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing message payload' }));
          return;
        }

        const targets = CHAT_IDS.length > 0 ? CHAT_IDS : parseChatIds(parsed.chatId);
        if (targets.length === 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'No target Telegram chat IDs configured' }));
          return;
        }

        const settled = await Promise.allSettled(
          targets.map((chatId) => sendToTelegramChat(chatId, message))
        );
        const deliveredTo = [];
        const errors = [];
        settled.forEach((result, idx) => {
          if (result.status === 'fulfilled') deliveredTo.push(targets[idx]);
          else errors.push(`${targets[idx]}: ${result.reason?.message || 'Failed'}`);
        });

        if (deliveredTo.length === 0) {
          throw new Error(errors.join(' | '));
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, deliveredTo, count: deliveredTo.length }));
      } catch (err) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  if (req.method === 'GET') {
    const distDir = path.resolve(process.cwd(), 'dist');
    const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    let filePath = path.join(distDir, urlPath);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
        '.json': 'application/json',
      };
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
      return;
    }
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Telegram proxy server listening on http://localhost:${PORT}`);
});
