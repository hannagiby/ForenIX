import { supabaseAdmin } from '../config/supabase.js';
import { HttpError, normalizeRole, VALID_ROLES } from '../services/authService.js';
import {
  createNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_LABELS = {
  police_it_officer: 'Police IT Officer',
  investigation_officer: 'Investigation Officer',
  forensic_expert: 'Forensic Expert',
};

const FULL_USER_SELECT =
  'id, full_name, email, department, role, account_status, last_login, created_at, updated_at';
const BASE_USER_SELECT =
  'id, full_name, email, role, account_status, created_at, updated_at';

function isMissingColumnError(error) {
  return (
    error &&
    (error.code === '42703' ||
      error.code === 'PGRST204' ||
      String(error.message || '').toLowerCase().includes('column'))
  );
}

function formatDateLabel(iso) {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Never';
  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart} · ${timePart}`;
}

function mapUserRow(row, authLastSignIn = null) {
  const lastLoginSource = row.last_login || authLastSignIn || null;
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    department: row.department || 'ForenIX Personnel',
    role: ROLE_LABELS[row.role] || row.role,
    roleKey: row.role,
    status: row.account_status === 'active' ? 'Active' : 'Inactive',
    lastLogin: lastLoginSource ? formatDateLabel(lastLoginSource) : 'Never',
    createdAt: formatDateLabel(row.created_at),
  };
}

function ensureAdminClient() {
  if (!supabaseAdmin) {
    throw new HttpError(
      500,
      'Supabase admin client is not configured. Check SUPABASE_SERVICE_ROLE_KEY in backend/.env.'
    );
  }
  return supabaseAdmin;
}

async function fetchAllMappedUsers(admin) {
  let { data, error } = await admin
    .from('users')
    .select(FULL_USER_SELECT)
    .order('created_at', { ascending: false });

  if (isMissingColumnError(error)) {
    ({ data, error } = await admin
      .from('users')
      .select(BASE_USER_SELECT)
      .order('created_at', { ascending: false }));
  }

  if (error) {
    throw new HttpError(500, `Failed to load users: ${error.message}`);
  }

  // Fill lastLogin from Supabase Auth if public.users.last_login isn't populated yet
  let authSignInMap = new Map();
  try {
    const { data: authList } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    (authList?.users || []).forEach((u) => {
      if (u.last_sign_in_at) authSignInMap.set(u.id, u.last_sign_in_at);
    });
  } catch {
    // Non-fatal fallback
  }

  return (data || []).map((row) => mapUserRow(row, authSignInMap.get(row.id) || null));
}

export async function getDashboardOverview(req, res, next) {
  try {
    const admin = ensureAdminClient();
    const directoryUsers = await fetchAllMappedUsers(admin);

    res.status(200).json({
      officer: req.auth.profile,
      module: 'police_it_officer',
      users: directoryUsers,
      metrics: {
        totalUsers: directoryUsers.length,
        activeCases: 0,
        totalEvidenceRecords: 0,
        blockchainTransactions: 0,
      },
      security: {
        rbacEnforced: true,
        rlsProtected: true,
        authProvider: 'Supabase Auth',
      },
      verifiedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const admin = ensureAdminClient();
    const users = await fetchAllMappedUsers(admin);
    res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const admin = ensureAdminClient();
    const {
      name,
      full_name,
      email,
      password,
      department,
      role,
      status,
      account_status,
    } = req.body || {};

    const cleanName = String(full_name || name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanDepartment = String(department || 'ForenIX Personnel').trim() || 'ForenIX Personnel';
    const cleanPassword = typeof password === 'string' ? password : '';
    const normalizedRole = normalizeRole(role);
    const rawStatus = String(account_status || status || 'active').trim().toLowerCase();

    if (!cleanName) {
      throw new HttpError(400, 'Full name is required.');
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      throw new HttpError(400, 'Please enter a valid email address.');
    }
    if (cleanPassword.length < 8) {
      throw new HttpError(400, 'Password must be at least 8 characters long.');
    }
    if (!VALID_ROLES.includes(normalizedRole)) {
      throw new HttpError(400, 'Invalid role selected.');
    }
    if (!['active', 'inactive'].includes(rawStatus)) {
      throw new HttpError(400, 'Invalid account status.');
    }

    const { data: existingProfile } = await admin
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existingProfile) {
      throw new HttpError(409, 'A user with this email address already exists.');
    }

    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        full_name: cleanName,
        department: cleanDepartment,
      },
    });

    if (authError || !authData?.user) {
      const msg = authError?.message || 'Unable to create user in Supabase Auth.';
      const statusCode = msg.toLowerCase().includes('already') ? 409 : 400;
      throw new HttpError(statusCode, msg);
    }

    let { data: insertedRow, error: insertError } = await admin
      .from('users')
      .insert({
        id: authData.user.id,
        full_name: cleanName,
        email: cleanEmail,
        department: cleanDepartment,
        role: normalizedRole,
        account_status: rawStatus,
      })
      .select(FULL_USER_SELECT)
      .single();

    if (isMissingColumnError(insertError)) {
      ({ data: insertedRow, error: insertError } = await admin
        .from('users')
        .insert({
          id: authData.user.id,
          full_name: cleanName,
          email: cleanEmail,
          role: normalizedRole,
          account_status: rawStatus,
        })
        .select(BASE_USER_SELECT)
        .single());
      if (insertedRow) insertedRow.department = cleanDepartment;
    }

    if (insertError) {
      await admin.auth.admin.deleteUser(authData.user.id);
      throw new HttpError(500, `Failed to save user profile: ${insertError.message}`);
    }

    const createdUser = mapUserRow(insertedRow);
    await createNotification({
      category: 'user_admin',
      eventType: 'user_created',
      severity: 'info',
      title: 'New User Provisioned',
      message: `${createdUser.name} (${createdUser.role}) was added by ${req.auth.profile.full_name || req.auth.profile.email}.`,
      targetEmail: createdUser.email,
      actorEmail: req.auth.profile.email,
      metadata: { role: createdUser.roleKey, status: rawStatus },
    });

    res.status(201).json({
      message: 'User account created successfully.',
      user: createdUser,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const admin = ensureAdminClient();
    const targetId = req.params.id;
    const { name, full_name, email, department, role, status, account_status } = req.body || {};

    const { data: existing, error: fetchErr } = await admin
      .from('users')
      .select('id, full_name, email, role, account_status')
      .eq('id', targetId)
      .maybeSingle();

    if (fetchErr) {
      throw new HttpError(500, `Failed to load user: ${fetchErr.message}`);
    }
    if (!existing) {
      throw new HttpError(404, 'User account not found.');
    }

    const updates = {};
    const authUpdates = {};

    const nextName = full_name !== undefined ? full_name : name;
    if (nextName !== undefined) {
      const cleanName = String(nextName).trim();
      if (!cleanName) throw new HttpError(400, 'Full name cannot be empty.');
      updates.full_name = cleanName;
    }

    if (department !== undefined) {
      const cleanDept = String(department).trim() || 'ForenIX Personnel';
      updates.department = cleanDept;
    }

    if (updates.full_name !== undefined || updates.department !== undefined) {
      authUpdates.user_metadata = {
        full_name: updates.full_name ?? existing.full_name,
        ...(updates.department ? { department: updates.department } : {}),
      };
    }

    if (email !== undefined) {
      const cleanEmail = String(email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        throw new HttpError(400, 'Please enter a valid email address.');
      }
      if (cleanEmail !== existing.email) {
        updates.email = cleanEmail;
        authUpdates.email = cleanEmail;
        authUpdates.email_confirm = true;
      }
    }

    if (role !== undefined) {
      const normalizedRole = normalizeRole(role);
      if (!VALID_ROLES.includes(normalizedRole)) {
        throw new HttpError(400, 'Invalid role selected.');
      }
      if (targetId === req.auth.profile.id && normalizedRole !== existing.role) {
        throw new HttpError(400, 'You cannot change your own active Police IT Officer role.');
      }
      updates.role = normalizedRole;
    }

    const nextStatusInput = account_status !== undefined ? account_status : status;
    if (nextStatusInput !== undefined) {
      const cleanStatus = String(nextStatusInput).trim().toLowerCase();
      if (!['active', 'inactive'].includes(cleanStatus)) {
        throw new HttpError(400, 'Invalid account status.');
      }
      if (targetId === req.auth.profile.id && cleanStatus === 'inactive') {
        throw new HttpError(400, 'You cannot deactivate your own currently signed-in account.');
      }
      updates.account_status = cleanStatus;
    }

    if (Object.keys(authUpdates).length > 0) {
      const { error: authUpdateErr } = await admin.auth.admin.updateUserById(targetId, authUpdates);
      if (authUpdateErr) {
        throw new HttpError(400, `Failed to update Auth account: ${authUpdateErr.message}`);
      }
    }

    if (Object.keys(updates).length === 0) {
      const users = await fetchAllMappedUsers(admin);
      const found = users.find((u) => u.id === targetId);
      return res.status(200).json({
        message: 'No changes detected.',
        user: found,
      });
    }

    let { data: updatedRow, error: updateErr } = await admin
      .from('users')
      .update(updates)
      .eq('id', targetId)
      .select(FULL_USER_SELECT)
      .single();

    if (isMissingColumnError(updateErr)) {
      const fallbackUpdates = { ...updates };
      delete fallbackUpdates.department;
      if (Object.keys(fallbackUpdates).length > 0) {
        ({ data: updatedRow, error: updateErr } = await admin
          .from('users')
          .update(fallbackUpdates)
          .eq('id', targetId)
          .select(BASE_USER_SELECT)
          .single());
      } else {
        ({ data: updatedRow, error: updateErr } = await admin
          .from('users')
          .select(BASE_USER_SELECT)
          .eq('id', targetId)
          .single());
      }
      if (updatedRow && updates.department) {
        updatedRow.department = updates.department;
      }
    }

    if (updateErr) {
      throw new HttpError(500, `Failed to update user profile: ${updateErr.message}`);
    }

    const updatedUser = mapUserRow(updatedRow);
    if (updates.role && updates.role !== existing.role) {
      await createNotification({
        category: 'user_admin',
        eventType: 'role_changed',
        severity: 'info',
        title: 'User Role Updated',
        message: `${updatedUser.name} role changed from ${ROLE_LABELS[existing.role] || existing.role} to ${updatedUser.role}.`,
        targetEmail: updatedUser.email,
        actorEmail: req.auth.profile.email,
        metadata: { previousRole: existing.role, newRole: updates.role },
      });
    }

    if (updates.account_status && updates.account_status !== existing.account_status) {
      const deactivated = updates.account_status === 'inactive';
      await createNotification({
        category: 'user_admin',
        eventType: 'status_toggled',
        severity: deactivated ? 'warning' : 'info',
        title: deactivated ? 'User Account Deactivated' : 'User Account Activated',
        message: `${updatedUser.name} (${updatedUser.email}) was marked ${updates.account_status} by ${req.auth.profile.full_name || req.auth.profile.email}.`,
        targetEmail: updatedUser.email,
        actorEmail: req.auth.profile.email,
        metadata: { status: updates.account_status },
      });
    }

    return res.status(200).json({
      message: 'User account updated successfully.',
      user: updatedUser,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getNotifications(req, res, next) {
  try {
    const unreadOnly = req.query.unreadOnly === 'true';
    const result = await listNotifications({ unreadOnly, limit: 35 });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function readNotification(req, res, next) {
  try {
    const updated = await markNotificationRead(req.params.id);
    if (!updated) {
      throw new HttpError(404, 'Notification not found.');
    }
    res.status(200).json({ notification: updated });
  } catch (err) {
    next(err);
  }
}

export async function readAllNotifications(_req, res, next) {
  try {
    await markAllNotificationsRead();
    res.status(200).json({ message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
}
