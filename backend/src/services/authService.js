import { createScopedSupabaseClient, supabaseAdmin, supabaseAuth } from '../config/supabase.js';
import {
  clearFailedLoginAttempts,
  recordFailedLoginAttempt,
  recordInactiveLoginAttempt,
} from './notificationService.js';

export const ROLE_POLICE_IT_OFFICER = 'police_it_officer';
export const VALID_ROLES = [
  'police_it_officer',
  'investigation_officer',
  'forensic_expert',
];

const ROLE_DISPLAY_MAP = {
  'police it officer': 'police_it_officer',
  police_it_officer: 'police_it_officer',
  'investigation officer': 'investigation_officer',
  investigation_officer: 'investigation_officer',
  'forensic expert': 'forensic_expert',
  forensic_expert: 'forensic_expert',
};

export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function normalizeRole(input) {
  if (!input || typeof input !== 'string') return '';
  return ROLE_DISPLAY_MAP[input.trim().toLowerCase()] || '';
}

function isMissingColumnError(error) {
  return (
    error &&
    (error.code === '42703' ||
      error.code === 'PGRST204' ||
      String(error.message || '').toLowerCase().includes('column'))
  );
}

export async function fetchProfileByUserId(userId, accessToken = '') {
  const client = supabaseAdmin || createScopedSupabaseClient(accessToken);
  if (!client) {
    throw new HttpError(
      500,
      'Supabase is not configured on the server. Check backend/.env configuration.'
    );
  }

  let { data, error } = await client
    .from('users')
    .select('id, full_name, email, department, role, account_status, last_login, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (isMissingColumnError(error)) {
    ({ data, error } = await client
      .from('users')
      .select('id, full_name, email, role, account_status, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle());
  }

  if (error) {
    if (error.code === 'PGRST205') {
      throw new HttpError(
        500,
        'The users table does not exist in Supabase yet. Run supabase/schema.sql first.'
      );
    }
    throw new HttpError(500, `Failed to verify user profile: ${error.message}`);
  }

  return data;
}

export function validateAuthorizedProfile(profile, requestedRole = '') {
  if (!profile) {
    throw new HttpError(
      403,
      'User profile record not found. Contact your system administrator.'
    );
  }

  if (profile.account_status !== 'active') {
    throw new HttpError(
      403,
      'Your account is inactive. Access to ForenIX has been denied.'
    );
  }

  if (!VALID_ROLES.includes(profile.role)) {
    throw new HttpError(
      403,
      `Unauthorized role (${profile.role}). Access to ForenIX has been denied.`
    );
  }

  if (requestedRole) {
    const normalizedRequested = normalizeRole(requestedRole);
    if (!normalizedRequested || normalizedRequested !== profile.role) {
      throw new HttpError(
        403,
        'Requested role does not match your authorized database role.'
      );
    }
  }
}

export async function loginUser({ email, password, requestedRole = '', ipAddress = '' }) {
  if (!supabaseAuth) {
    throw new HttpError(
      500,
      'Supabase Auth is not configured on the backend server.'
    );
  }

  const cleanEmail = email.trim().toLowerCase();
  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error || !data?.session || !data?.user) {
    await recordFailedLoginAttempt({ email: cleanEmail, ipAddress });
    throw new HttpError(401, 'Invalid email or password.');
  }

  const profile = await fetchProfileByUserId(data.user.id, data.session.access_token);

  if (profile && profile.account_status !== 'active') {
    await logoutSession(data.session.access_token);
    await recordInactiveLoginAttempt({
      email: profile.email || cleanEmail,
      role: profile.role,
      ipAddress,
    });
    throw new HttpError(
      403,
      'Your account is inactive. Access to ForenIX has been denied.'
    );
  }

  try {
    validateAuthorizedProfile(profile, requestedRole);
  } catch (err) {
    // Role mismatch / unauthorized role attempts intentionally do NOT generate IT Officer alerts
    await logoutSession(data.session.access_token);
    throw err;
  }

  clearFailedLoginAttempts({ email: cleanEmail, ipAddress });

  const loginTimestamp = new Date().toISOString();
  if (supabaseAdmin) {
    const { error: loginStampErr } = await supabaseAdmin
      .from('users')
      .update({ last_login: loginTimestamp })
      .eq('id', data.user.id);
    if (!loginStampErr) {
      profile.last_login = loginTimestamp;
    }
  }

  return {
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
      expires_in: data.session.expires_in,
    },
    user: profile,
  };
}

export async function refreshUserSession(refreshToken) {
  if (!supabaseAuth) {
    throw new HttpError(500, 'Supabase Auth is not configured on the backend server.');
  }

  const { data, error } = await supabaseAuth.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data?.session || !data?.user) {
    throw new HttpError(401, 'Session expired. Please sign in again.');
  }

  const profile = await fetchProfileByUserId(data.user.id, data.session.access_token);
  validateAuthorizedProfile(profile);

  return {
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
      expires_in: data.session.expires_in,
    },
    user: profile,
  };
}

export async function verifyAccessTokenAndProfile(accessToken) {
  const verifier = supabaseAdmin || supabaseAuth;
  if (!verifier) {
    throw new HttpError(500, 'Supabase Auth is not configured on the backend server.');
  }

  const { data, error } = await verifier.auth.getUser(accessToken);
  if (error || !data?.user) {
    throw new HttpError(401, 'Invalid or expired authentication session.');
  }

  const profile = await fetchProfileByUserId(data.user.id, accessToken);
  if (!profile) {
    throw new HttpError(403, 'User profile record not found.');
  }

  if (profile.account_status !== 'active') {
    throw new HttpError(403, 'Your account is inactive.');
  }

  return {
    authUser: data.user,
    profile,
  };
}

export async function logoutSession(accessToken) {
  if (!accessToken) return;
  try {
    if (supabaseAdmin) {
      await supabaseAdmin.auth.admin.signOut(accessToken);
    } else {
      const scoped = createScopedSupabaseClient(accessToken);
      if (scoped) await scoped.auth.signOut();
    }
  } catch {
    // Session may already be expired or revoked; client token will be cleared.
  }
}
