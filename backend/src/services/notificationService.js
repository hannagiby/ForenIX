import crypto from 'node:crypto';
import { supabaseAdmin } from '../config/supabase.js';

const FAILED_WINDOW_MS = 10 * 60 * 1000;
const FAILED_ALERT_THRESHOLD = 3;
const HEALTH_ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const MAX_MEMORY_NOTIFICATIONS = 100;

// In-memory sliding windows and fallback store (used if public.it_notifications is not yet created)
const failedLoginTracker = new Map();
const lastHealthAlertAt = new Map();
const lastServiceState = new Map();
const memoryNotifications = [];

function isMissingTableError(error) {
  return (
    error &&
    (error.code === 'PGRST205' ||
      error.code === '42P01' ||
      String(error.message || '').toLowerCase().includes('it_notifications'))
  );
}

function formatNotificationTime(iso) {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Just now';
  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${datePart} · ${timePart}`;
}

function mapNotificationRow(row) {
  return {
    id: row.id,
    category: row.category,
    eventType: row.event_type,
    severity: row.severity,
    title: row.title,
    message: row.message,
    targetEmail: row.target_email || null,
    actorEmail: row.actor_email || null,
    ipAddress: row.ip_address || null,
    metadata: row.metadata || {},
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
    timeLabel: formatNotificationTime(row.created_at),
  };
}

export async function createNotification({
  category,
  eventType,
  severity = 'info',
  title,
  message,
  targetEmail = null,
  actorEmail = null,
  ipAddress = null,
  metadata = {},
}) {
  const nowIso = new Date().toISOString();
  const payload = {
    category,
    event_type: eventType,
    severity,
    title,
    message,
    target_email: targetEmail,
    actor_email: actorEmail,
    ip_address: ipAddress,
    metadata,
    is_read: false,
  };

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('it_notifications')
      .insert(payload)
      .select('*')
      .single();

    if (!error && data) {
      return mapNotificationRow(data);
    }

    if (!isMissingTableError(error)) {
      console.warn('[ForenIX Notifications] Failed DB insert:', error?.message);
    }
  }

  const localRecord = {
    id: crypto.randomUUID(),
    ...payload,
    created_at: nowIso,
  };
  memoryNotifications.unshift(localRecord);
  if (memoryNotifications.length > MAX_MEMORY_NOTIFICATIONS) {
    memoryNotifications.length = MAX_MEMORY_NOTIFICATIONS;
  }
  return mapNotificationRow(localRecord);
}

export async function listNotifications({ unreadOnly = false, limit = 30 } = {}) {
  if (supabaseAdmin) {
    let query = supabaseAdmin
      .from('it_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query;

    if (!error && data) {
      const items = data.map(mapNotificationRow);
      const { count } = await supabaseAdmin
        .from('it_notifications')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false);

      return {
        notifications: items,
        unreadCount: typeof count === 'number' ? count : items.filter((n) => !n.isRead).length,
        persisted: true,
      };
    }

    if (!isMissingTableError(error)) {
      console.warn('[ForenIX Notifications] Failed DB list:', error?.message);
    }
  }

  const filtered = unreadOnly
    ? memoryNotifications.filter((n) => !n.is_read)
    : memoryNotifications;
  const items = filtered.slice(0, limit).map(mapNotificationRow);
  const unreadCount = memoryNotifications.filter((n) => !n.is_read).length;

  return {
    notifications: items,
    unreadCount,
    persisted: false,
  };
}

export async function markNotificationRead(id) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('it_notifications')
      .update({ is_read: true })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (!error && data) {
      return mapNotificationRow(data);
    }

    if (!isMissingTableError(error)) {
      console.warn('[ForenIX Notifications] Failed mark read:', error?.message);
    }
  }

  const target = memoryNotifications.find((n) => n.id === id);
  if (target) {
    target.is_read = true;
    return mapNotificationRow(target);
  }
  return null;
}

export async function markAllNotificationsRead() {
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from('it_notifications')
      .update({ is_read: true })
      .eq('is_read', false);

    if (!error) {
      return { ok: true };
    }

    if (!isMissingTableError(error)) {
      console.warn('[ForenIX Notifications] Failed mark all read:', error?.message);
    }
  }

  memoryNotifications.forEach((n) => {
    n.is_read = true;
  });
  return { ok: true };
}

export async function recordFailedLoginAttempt({ email, ipAddress }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanIp = ipAddress || 'unknown';
  const key = `${cleanEmail}::${cleanIp}`;
  const now = Date.now();

  const recent = (failedLoginTracker.get(key) || []).filter(
    (ts) => now - ts <= FAILED_WINDOW_MS
  );
  recent.push(now);
  failedLoginTracker.set(key, recent);

  // Trigger an alert at 3, 6, 9... failed attempts in the 10-minute window
  if (recent.length >= FAILED_ALERT_THRESHOLD && recent.length % FAILED_ALERT_THRESHOLD === 0) {
    return createNotification({
      category: 'security',
      eventType: 'repeated_failed_login',
      severity: 'critical',
      title: 'Repeated Failed Login Attempts',
      message: `${recent.length} failed sign-in attempts for ${cleanEmail} from ${cleanIp} within 10 minutes.`,
      targetEmail: cleanEmail,
      ipAddress: cleanIp,
      metadata: { attempts: recent.length, windowMinutes: 10 },
    });
  }

  return null;
}

export function clearFailedLoginAttempts({ email, ipAddress }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanIp = ipAddress || 'unknown';
  failedLoginTracker.delete(`${cleanEmail}::${cleanIp}`);
}

export async function recordInactiveLoginAttempt({ email, role, ipAddress }) {
  return createNotification({
    category: 'security',
    eventType: 'inactive_login_attempt',
    severity: 'warning',
    title: 'Inactive Account Login Blocked',
    message: `Deactivated account ${email} (${role}) attempted to sign in and was blocked.`,
    targetEmail: email,
    ipAddress: ipAddress || 'unknown',
    metadata: { role },
  });
}

export async function recordRateLimitTrigger({ path, ipAddress, email }) {
  return createNotification({
    category: 'system',
    eventType: 'rate_limit_triggered',
    severity: 'warning',
    title: 'Auth Rate Limit Triggered',
    message: `IP ${ipAddress || 'unknown'} exceeded authentication rate limit on ${path}.`,
    targetEmail: email || null,
    ipAddress: ipAddress || 'unknown',
    metadata: { path },
  });
}

export async function recordServiceHealthAlerts({
  supabaseAuthReachable,
  usersTableReady,
  statusMessage,
}) {
  const now = Date.now();
  const checks = [
    {
      key: 'supabase_auth',
      healthy: Boolean(supabaseAuthReachable),
      title: 'Supabase Auth Service Unreachable',
      message: 'Backend health check could not reach Supabase Authentication service.',
    },
    {
      key: 'supabase_db',
      healthy: Boolean(usersTableReady),
      title: 'Supabase Database Degraded',
      message: statusMessage || 'Supabase users table is unavailable or not responding.',
    },
  ];

  for (const check of checks) {
    const prevHealthy = lastServiceState.get(check.key);
    lastServiceState.set(check.key, check.healthy);

    if (!check.healthy) {
      const lastSent = lastHealthAlertAt.get(check.key) || 0;
      if (prevHealthy !== false || now - lastSent >= HEALTH_ALERT_COOLDOWN_MS) {
        lastHealthAlertAt.set(check.key, now);
        await createNotification({
          category: 'system',
          eventType: 'service_degraded',
          severity: 'critical',
          title: check.title,
          message: check.message,
          metadata: { service: check.key },
        });
      }
    }
  }
}

export async function checkNotificationsTableReady() {
  if (!supabaseAdmin) return false;
  const { error } = await supabaseAdmin
    .from('it_notifications')
    .select('id', { count: 'exact', head: true });
  return !error;
}
