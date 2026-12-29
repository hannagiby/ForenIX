import {
  HttpError,
  loginUser,
  logoutSession,
  refreshUserSession,
} from '../services/authService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(req, res, next) {
  try {
    const { email, password, requestedRole } = req.body || {};

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      throw new HttpError(400, 'Please enter a valid email address.');
    }

    if (typeof password !== 'string' || !password.trim()) {
      throw new HttpError(400, 'Please enter your password.');
    }

    const forwardedFor = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : '') ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const result = await loginUser({
      email,
      password,
      requestedRole: typeof requestedRole === 'string' ? requestedRole : '',
      ipAddress: clientIp,
    });

    res.status(200).json({
      message: 'Authentication successful.',
      session: result.session,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body || {};
    if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
      throw new HttpError(400, 'Refresh token is required.');
    }

    const result = await refreshUserSession(refreshToken.trim());
    res.status(200).json({
      message: 'Session refreshed.',
      session: result.session,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.status(200).json({
    user: req.auth.profile,
  });
}

export async function logout(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    await logoutSession(token);
    res.status(200).json({
      message: 'Signed out successfully.',
    });
  } catch (err) {
    next(err);
  }
}
