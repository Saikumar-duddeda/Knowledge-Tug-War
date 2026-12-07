import { isDBConnected } from '../config/db.js';

export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function requireDatabase(req, res, next) {
  if (!isDBConnected()) {
    return res.status(503).json({
      success: false,
      error: 'Database service is currently unavailable. Please try again shortly.',
    });
  }
  return next();
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate resource already exists';
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}
