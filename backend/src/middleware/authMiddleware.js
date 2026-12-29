import { HttpError, verifyAccessTokenAndProfile } from '../services/authService.js';

function decodeVerifiedJwtClaims(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = Buffer.from(base64, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new HttpError(401, 'Authentication required. Missing Bearer JWT.');
    }

    const token = authHeader.slice(7).trim();
    if (!token || token.split('.').length !== 3) {
      throw new HttpError(401, 'Invalid JWT format.');
    }

    const { authUser, profile } = await verifyAccessTokenAndProfile(token);
    const jwtClaims = decodeVerifiedJwtClaims(token);

    req.auth = {
      token,
      authUser,
      profile,
      jwtClaims,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const userRole = req.auth?.profile?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      return next(
        new HttpError(
          403,
          'Access denied. Your role is not authorized to perform this action.'
        )
      );
    }
    return next();
  };
}
