import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

export function errorHandler(err, req, res, _next) {
  const statusCode = err?.statusCode || 500;
  const message =
    statusCode >= 500 && env.nodeEnv === 'production'
      ? 'An internal server error occurred.'
      : err?.message || 'An unexpected error occurred.';

  if (statusCode >= 500) {
    console.error('[ForenIX Backend Error]', err);
  }

  res.status(statusCode).json({ error: message });
}
