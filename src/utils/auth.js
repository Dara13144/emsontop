const ADMIN_CREDS_KEY = 'ems_admin_creds_v1';
const ADMIN_SESSION_KEY = 'ems_admin_session_v1';

const DEFAULT_USERNAME = import.meta.env.VITE_ADMIN_USERNAME || 'admin';
const DEFAULT_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'emsontop2026';

async function hashText(text) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(unescape(encodeURIComponent(text)));
}

function getStoredCreds() {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.username && parsed?.passwordHash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  try {
    return (
      sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active' ||
      localStorage.getItem(ADMIN_SESSION_KEY) === 'active'
    );
  } catch {
    return false;
  }
}

export function getAdminUsername() {
  return getStoredCreds()?.username || DEFAULT_USERNAME;
}

export async function verifyAdminCredentials(username, password) {
  const inputUser = String(username || '').trim();
  const inputPass = String(password || '');

  const stored = getStoredCreds();
  if (stored) {
    const inputHash = await hashText(inputPass);
    return inputUser === stored.username && inputHash === stored.passwordHash;
  }

  return inputUser === DEFAULT_USERNAME && inputPass === DEFAULT_PASSWORD;
}

export async function loginAdmin(username, password, remember = false) {
  const valid = await verifyAdminCredentials(username, password);
  if (!valid) {
    return {
      ok: false,
      error: 'ឈ្មោះគណនី ឬ ពាក្យសម្ងាត់មិនត្រឹមត្រូវ (Invalid username or password)',
    };
  }

  sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
  if (remember) {
    localStorage.setItem(ADMIN_SESSION_KEY, 'active');
  } else {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }
  return { ok: true };
}

export function logoutAdmin() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

export async function changeAdminCredentials(currentPassword, newUsername, newPassword) {
  const currentUser = getAdminUsername();
  const validCurrent = await verifyAdminCredentials(currentUser, currentPassword);
  if (!validCurrent) {
    return {
      ok: false,
      error: 'ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវ (Current password is incorrect)',
    };
  }

  const cleanUser = String(newUsername || '').trim();
  const cleanPass = String(newPassword || '');

  if (!cleanUser) {
    return { ok: false, error: 'សូមបញ្ចូល Username ថ្មី' };
  }
  if (cleanPass.length < 4) {
    return {
      ok: false,
      error: 'ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៤ តួអក្សរ (Minimum 4 characters)',
    };
  }

  const passwordHash = await hashText(cleanPass);
  localStorage.setItem(
    ADMIN_CREDS_KEY,
    JSON.stringify({ username: cleanUser, passwordHash })
  );
  return { ok: true, username: cleanUser };
}
