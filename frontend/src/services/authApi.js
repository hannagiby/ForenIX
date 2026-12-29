const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .trim()
  .replace(/\/+$/, '');

const SESSION_STORAGE_KEY = 'forenix_auth_session';
let inflightRefreshPromise = null;

export function saveStoredSession(session, remember = true) {
  if (!session?.access_token) return;
  const payload = JSON.stringify({
    access_token: session.access_token,
    refresh_token: session.refresh_token || '',
    expires_at: session.expires_at || null,
    remember: Boolean(remember),
  });
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  if (remember) {
    localStorage.setItem(SESSION_STORAGE_KEY, payload);
  } else {
    sessionStorage.setItem(SESSION_STORAGE_KEY, payload);
  }
}

export function getStoredSession() {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.access_token ? parsed : null;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

function getJwtExpirationMs(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));
    return typeof decoded?.exp === 'number' ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isJwtExpiringSoon(token, bufferMs = 30000) {
  const expMs = getJwtExpirationMs(token);
  if (!expMs) return false;
  return Date.now() >= expMs - bufferMs;
}

async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      `Cannot reach ForenIX backend at ${API_BASE_URL}. Ensure the backend server is running.`
    );
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const error = new Error(body?.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return body;
}

export async function refreshStoredJwtSession() {
  if (inflightRefreshPromise) return inflightRefreshPromise;

  const stored = getStoredSession();
  if (!stored?.refresh_token) {
    throw new Error('Authentication session expired. Please log in again.');
  }

  inflightRefreshPromise = refreshBackendSession(stored.refresh_token)
    .then((res) => {
      saveStoredSession(res.session, stored.remember ?? true);
      return res;
    })
    .catch((err) => {
      clearStoredSession();
      throw err;
    })
    .finally(() => {
      inflightRefreshPromise = null;
    });

  return inflightRefreshPromise;
}

async function authorizedRequest(path, options = {}, explicitToken = '') {
  let token = explicitToken || getStoredSession()?.access_token || '';
  if (!token) {
    throw new Error('Authentication required. Please log in.');
  }

  if (!explicitToken && isJwtExpiringSoon(token)) {
    const refreshed = await refreshStoredJwtSession();
    token = refreshed.session.access_token;
  }

  try {
    return await apiRequest(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (err) {
    if (err?.status === 401 && getStoredSession()?.refresh_token) {
      const refreshed = await refreshStoredJwtSession();
      return apiRequest(path, {
        ...options,
        headers: {
          ...(options.headers || {}),
          Authorization: `Bearer ${refreshed.session.access_token}`,
        },
      });
    }
    throw err;
  }
}

export function loginWithBackend({ email, password, requestedRole }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, requestedRole }),
  });
}

export function fetchAuthenticatedUser(accessToken) {
  return authorizedRequest('/api/auth/me', { method: 'GET' }, accessToken);
}

export function refreshBackendSession(refreshToken) {
  return apiRequest('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export function logoutFromBackend(accessToken) {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
}

export function fetchItOfficerDashboard(accessToken) {
  return authorizedRequest('/api/it-officer/dashboard', { method: 'GET' }, accessToken);
}

export function fetchInvestigationOfficerDashboard(accessToken) {
  return authorizedRequest(
    '/api/investigation-officer/dashboard',
    { method: 'GET' },
    accessToken
  );
}

export function fetchForensicExpertDashboard(accessToken) {
  return authorizedRequest('/api/forensic-expert/dashboard', { method: 'GET' }, accessToken);
}

export function createItOfficerUser(accessToken, payload) {
  return authorizedRequest(
    '/api/it-officer/users',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    accessToken
  );
}

export function updateItOfficerUser(accessToken, userId, updates) {
  return authorizedRequest(
    `/api/it-officer/users/${encodeURIComponent(userId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    },
    accessToken
  );
}

export function fetchItOfficerNotifications(accessToken) {
  return authorizedRequest('/api/it-officer/notifications', { method: 'GET' }, accessToken);
}

export function markItNotificationRead(accessToken, notificationId) {
  return authorizedRequest(
    `/api/it-officer/notifications/${encodeURIComponent(notificationId)}/read`,
    { method: 'PATCH' },
    accessToken
  );
}

export function markAllItNotificationsRead(accessToken) {
  return authorizedRequest(
    '/api/it-officer/notifications/read-all',
    { method: 'PATCH' },
    accessToken
  );
}

export function fetchBackendHealth() {
  return apiRequest('/api/health', { method: 'GET' });
}
